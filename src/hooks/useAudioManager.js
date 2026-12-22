import { useCallback, useEffect, useState } from 'react';

const base = import.meta.env.BASE_URL || '/';

export const AUDIO_SOURCES = {
  birthday: `${base}audio/happy-birthday.mp3`,
  background: `${base}audio/romantic-background.mp3`,
  candle: `${base}audio/candle-blow.mp3`,
  celebration: `${base}audio/celebration.mp3`,
};

const VOLUMES = {
  birthday: 0.48,
  background: 0.2,
  candle: 0.65,
  celebration: 0.6,
};

const STORAGE = {
  birthday: 'bws:birthdayEnabled',
  background: 'bws:musicEnabled',
};

const readPref = (key) => {
  try {
    const v = localStorage.getItem(key);
    return v === null ? true : v === 'true';
  } catch {
    return true;
  }
};

const writePref = (key, value) => {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    /* private browsing — preferences simply won't persist */
  }
};

/**
 * Single reusable audio manager shared by every stage.
 * Uses two birthday channels for smooth fade-out/fade-in on page changes,
 * one looping background channel that persists across stages, and
 * on-demand one-shot effect channels.
 */
class AudioManager {
  constructor() {
    this.elements = null;
    this.listeners = new Set();
    this.fadeTimers = new Map();
    this.activeBirthday = null;
    this.currentStage = null;
    this.state = {
      birthdayEnabled: readPref(STORAGE.birthday),
      musicEnabled: readPref(STORAGE.background),
      unlocked: false,
      blocked: false,
      birthdayPlaying: false,
      musicPlaying: false,
      missingFiles: [],
    };
  }

  init() {
    if (this.elements || typeof window === 'undefined') return;
    const make = (src, loop = false) => {
      const el = new Audio(src);
      el.preload = 'auto';
      el.loop = loop;
      el.volume = 0;
      return el;
    };
    this.elements = {
      birthdayA: make(AUDIO_SOURCES.birthday),
      birthdayB: make(AUDIO_SOURCES.birthday),
      background: make(AUDIO_SOURCES.background, true),
    };
    Object.entries(this.elements).forEach(([key, el]) => {
      el.addEventListener('error', () => this.markMissing(key));
      el.addEventListener('play', () => this.syncPlaybackState());
      el.addEventListener('pause', () => this.syncPlaybackState());
      el.addEventListener('ended', () => this.syncPlaybackState());
    });
  }

  markMissing(channel) {
    const file = channel === 'background' ? 'romantic-background.mp3' : 'happy-birthday.mp3';
    if (!this.state.missingFiles.includes(file)) {
      this.emit({ ...this.state, missingFiles: [...this.state.missingFiles, file] });
    }
    this.syncPlaybackState();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(next) {
    this.state = next;
    this.listeners.forEach((fn) => fn(this.state));
  }

  syncPlaybackState() {
    if (!this.elements) return;
    const { birthdayA, birthdayB, background } = this.elements;
    const birthdayPlaying = [birthdayA, birthdayB].some((e) => !e.paused && e.volume > 0.01);
    const musicPlaying = !background.paused && background.volume > 0.01;
    if (
      birthdayPlaying !== this.state.birthdayPlaying ||
      musicPlaying !== this.state.musicPlaying
    ) {
      this.emit({ ...this.state, birthdayPlaying, musicPlaying });
    }
  }

  fade(el, target, durationMs, onDone) {
    if (!el) return;
    if (this.fadeTimers.has(el)) clearInterval(this.fadeTimers.get(el));
    const from = el.volume;
    const steps = Math.max(1, Math.round(durationMs / 40));
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const ratio = Math.min(1, step / steps);
      // smooth ease
      const eased = ratio * ratio * (3 - 2 * ratio);
      el.volume = Math.max(0, Math.min(1, from + (target - from) * eased));
      if (ratio >= 1) {
        clearInterval(timer);
        this.fadeTimers.delete(el);
        if (target === 0) el.pause();
        this.syncPlaybackState();
        onDone?.();
      }
    }, 40);
    this.fadeTimers.set(el, timer);
    return timer;
  }

  async attempt(el, volume, durationMs = 450) {
    if (!el) return false;
    try {
      el.currentTime = 0;
      el.volume = 0;
      await el.play();
      if (el.paused) throw new Error('playback paused');
      this.emit({ ...this.state, blocked: false });
      this.fade(el, volume, durationMs);
      return true;
    } catch {
      this.emit({ ...this.state, blocked: true, birthdayPlaying: false, musicPlaying: false });
      return false;
    }
  }

  /** Called from a user gesture on the unlock screen or the "Tap to enable sound" control. */
  async unlock() {
    this.init();
    this.emit({ ...this.state, unlocked: true });
    if (this.state.birthdayEnabled && this.currentStage) {
      await this.playBirthday(this.currentStage, true);
    }
    if (this.state.musicEnabled) {
      await this.startBackground();
    }
    this.syncPlaybackState();
  }

  /** Plays/restarts Happy Birthday exactly once per stage entry. */
  async playBirthday(stage, force = false) {
    this.init();
    this.currentStage = stage;
    if (!this.state.unlocked) {
      this.emit({ ...this.state, blocked: true });
      return false;
    }
    if (!this.state.birthdayEnabled) return false;
    if (!force && this.lastStage === stage) return false;
    this.lastStage = stage;

    const { birthdayA, birthdayB } = this.elements;
    const previous = this.activeBirthday === birthdayA ? birthdayB : birthdayA;
    const next = this.activeBirthday === birthdayA ? birthdayA : birthdayB;

    this.birthdayToken = (this.birthdayToken || 0) + 1;
    const token = this.birthdayToken;
    this.activeBirthday = next;

    // Fade out the previous instance completely before starting the next (never overlap).
    if (previous && !previous.paused) {
      this.fade(previous, 0, 280, () => {
        if (token === this.birthdayToken) this.attempt(next, VOLUMES.birthday, 550);
      });
      return true;
    }
    return this.attempt(next, VOLUMES.birthday, 550);
  }

  async startBackground() {
    this.init();
    if (!this.state.unlocked || !this.state.musicEnabled) return false;
    const bg = this.elements.background;
    if (!bg.paused && bg.volume > 0.01) return true;
    if (bg.paused) return this.attempt(bg, VOLUMES.background, 900);
    this.fade(bg, VOLUMES.background, 900);
    return true;
  }

  async setBirthdayEnabled(enabled) {
    writePref(STORAGE.birthday, enabled);
    this.emit({ ...this.state, birthdayEnabled: enabled });
    if (enabled) {
      this.lastStage = null;
      await this.playBirthday(this.currentStage, true);
    } else {
      this.birthdayToken = (this.birthdayToken || 0) + 1;
      if (this.activeBirthday) this.fade(this.activeBirthday, 0, 350);
    }
  }

  async setMusicEnabled(enabled) {
    writePref(STORAGE.background, enabled);
    this.emit({ ...this.state, musicEnabled: enabled });
    if (enabled) {
      await this.startBackground();
    } else if (this.elements) {
      this.fade(this.elements.background, 0, 450);
    }
  }

  playEffect(name) {
    this.init();
    if (!this.state.unlocked) return;
    const src = AUDIO_SOURCES[name];
    if (!src) return;
    const el = new Audio(src);
    el.volume = VOLUMES[name] ?? 0.6;
    el.addEventListener('error', () => {
      const file = `${name}.mp3`;
      if (!this.state.missingFiles.includes(file)) {
        this.emit({ ...this.state, missingFiles: [...this.state.missingFiles, file] });
      }
    });
    el.play().catch(() => {
      this.emit({ ...this.state, blocked: true });
    });
  }

  destroy() {
    this.fadeTimers.forEach((t) => clearInterval(t));
    this.fadeTimers.clear();
    if (this.elements) {
      Object.values(this.elements).forEach((el) => {
        el.pause();
        el.src = '';
      });
    }
  }
}

const manager = new AudioManager();

export function useAudioManager() {
  const [state, setState] = useState(manager.state);

  useEffect(() => {
    manager.init();
    const unsubscribe = manager.subscribe(setState);
    return () => {
      unsubscribe();
      // Keep manager alive across stage changes; only dispose on page unload.
    };
  }, []);

  useEffect(() => {
    const onUnload = () => manager.destroy();
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, []);

  const unlock = useCallback(() => manager.unlock(), []);
  const playBirthday = useCallback((stage) => manager.playBirthday(stage), []);
  const setBirthdayEnabled = useCallback((v) => manager.setBirthdayEnabled(v), []);
  const setMusicEnabled = useCallback((v) => manager.setMusicEnabled(v), []);
  const playEffect = useCallback((name) => manager.playEffect(name), []);

  return {
    ...state,
    unlock,
    playBirthday,
    setBirthdayEnabled,
    setMusicEnabled,
    playEffect,
  };
}
