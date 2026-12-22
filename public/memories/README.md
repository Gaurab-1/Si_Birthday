# Our Memories Folder

Put your personal photographs here (JPG, JPEG, PNG, or WEBP).

1. Copy your photos from your Downloads folder into this folder.
2. Open `src/data/memories.js` and add each filename inside `memoryFilenames`, in the order you want them to appear:

```js
export const memoryFilenames = [
  'our-first-photo.jpg',
  'birthday-2024.png',
  'us-at-the-beach.webp',
];
```

3. Save the file. The website will show your photos in the photo rain and memory gallery.

**Private by design:** photos placed in this folder are ignored by Git (`.gitignore`), so they will never be uploaded to GitHub by accident.

**Prefer not to edit code?** On the Memories page, tap **ADD OUR MEMORIES ❤️** to select photos directly from Downloads (or anywhere on your device). They stay only in your browser — nothing is uploaded to a server.
