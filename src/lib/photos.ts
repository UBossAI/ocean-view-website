import type { ImageMetadata } from 'astro';
import { photos, type PhotoEntry } from '../config/photos';

const modules = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.jpg', {
  eager: true,
});

export interface ResolvedPhoto extends PhotoEntry {
  src: ImageMetadata;
}

/** Look up a photo from the manifest by its file name and attach the image data. */
export function getPhoto(name: string): ResolvedPhoto {
  const entry = photos.find((p) => p.name === name);
  if (!entry) throw new Error(`Photo "${name}" is not in src/config/photos.ts`);
  const mod = modules[`../assets/photos/${name}`];
  if (!mod) throw new Error(`Photo file "${name}" is missing from src/assets/photos/`);
  return { ...entry, src: mod.default };
}

/** Optional AI-generated images (G1, G2, G3). Empty unless supplied in src/assets/ai/. */
const aiModules = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/ai/*.{jpg,jpeg,png,webp}',
  {
    eager: true,
  },
);

export function getAiImage(prefix: 'g1' | 'g2' | 'g3'): ImageMetadata | undefined {
  const key = Object.keys(aiModules).find((k) =>
    k.split('/').pop()!.toLowerCase().startsWith(prefix),
  );
  return key ? aiModules[key].default : undefined;
}
