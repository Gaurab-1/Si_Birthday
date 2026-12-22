export const memoryFilenames = [
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (1).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (2).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (3).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (4).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (5).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (6).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (7).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (8).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (9).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (10).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (11).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (12).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (13).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (14).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (15).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (16).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (17).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (18).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM (19).jpeg',
  'WhatsApp Image 2026-12-22 at 8.40.29 PM.jpeg',
];

export const getLocalMemories = () =>
  memoryFilenames.map((filename) => ({
    id: `local-${filename}`,
    src: `/memories/${filename}`,
    name: filename,
    source: 'local',
  }));

export const isSupportedImage = (file) => {
  if (file instanceof File || file instanceof Blob) {
    const ext = (file.name.slice(-4) || '').toLowerCase();
    return ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
  }
  return true;
};