import * as THREE from 'three';

/**
 * Shared Reference-Counted LRU Texture Cache for VELA 3D Stages
 * (The Rail 3D + Lookbook 3D).
 *
 * Prevents full-canvas Suspense stalls and GPU VRAM bloat when rendering
 * 30-100+ garments by:
 * 1. Deduplicating concurrent TextureLoader requests per URL.
 * 2. Tracking active mounted refCounts so visible textures are never evicted.
 * 3. Automatically calling `texture.dispose()` on least-recently-used idle
 *    textures once total cached entries exceed `MAX_CACHED_TEXTURES`.
 */

const MAX_CACHED_TEXTURES = 24;

interface CacheEntry {
  url: string;
  texture: THREE.Texture | null;
  promise: Promise<THREE.Texture> | null;
  refCount: number;
  lastUsed: number;
  disposed: boolean;
}

const loader = new THREE.TextureLoader();
const cache = new Map<string, CacheEntry>();

function configureTexture(tex: THREE.Texture): THREE.Texture {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function evictIfNeeded(): void {
  if (cache.size <= MAX_CACHED_TEXTURES) return;

  const idleEntries: CacheEntry[] = [];
  for (const entry of cache.values()) {
    if (entry.refCount <= 0 && entry.texture && !entry.promise) {
      idleEntries.push(entry);
    }
  }

  idleEntries.sort((a, b) => a.lastUsed - b.lastUsed);

  let toRemove = cache.size - MAX_CACHED_TEXTURES;
  for (const entry of idleEntries) {
    if (toRemove <= 0) break;
    entry.disposed = true;
    entry.texture?.dispose();
    entry.texture = null;
    cache.delete(entry.url);
    toRemove -= 1;
  }
}

export function getCachedTextureSync(url: string): THREE.Texture | null {
  const entry = cache.get(url);
  if (entry?.texture && !entry.disposed) {
    entry.lastUsed = performance.now();
    return entry.texture;
  }
  return null;
}

export function acquireTexture(url: string): Promise<THREE.Texture> {
  let entry = cache.get(url);

  if (entry && !entry.disposed) {
    entry.refCount += 1;
    entry.lastUsed = performance.now();
    if (entry.texture) {
      return Promise.resolve(entry.texture);
    }
    if (entry.promise) {
      return entry.promise;
    }
  }

  const newEntry: CacheEntry = {
    url,
    texture: null,
    promise: null,
    refCount: 1,
    lastUsed: performance.now(),
    disposed: false,
  };

  newEntry.promise = new Promise<THREE.Texture>((resolve, reject) => {
    loader.load(
      url,
      (tex) => {
        if (newEntry.disposed) {
          tex.dispose();
          reject(new Error(`Texture disposed before load completed: ${url}`));
          return;
        }
        configureTexture(tex);
        newEntry.texture = tex;
        newEntry.promise = null;
        newEntry.lastUsed = performance.now();
        evictIfNeeded();
        resolve(tex);
      },
      undefined,
      (err) => {
        newEntry.promise = null;
        if (newEntry.refCount <= 0) {
          cache.delete(url);
        }
        reject(err);
      }
    );
  });

  cache.set(url, newEntry);
  return newEntry.promise;
}

export function releaseTexture(url: string): void {
  const entry = cache.get(url);
  if (!entry) return;
  entry.refCount = Math.max(0, entry.refCount - 1);
  entry.lastUsed = performance.now();
  evictIfNeeded();
}

/**
 * Low-priority prefetch for adjacent garments just outside the mounted window.
 * Keeps refCount at 0 so prefetched textures remain eligible for LRU eviction.
 */
export function prefetchTextures(urls: string[]): void {
  for (const url of urls) {
    if (cache.has(url)) continue;
    if (cache.size >= MAX_CACHED_TEXTURES) break;

    const entry: CacheEntry = {
      url,
      texture: null,
      promise: null,
      refCount: 0,
      lastUsed: performance.now(),
      disposed: false,
    };

    entry.promise = new Promise<THREE.Texture>((resolve, reject) => {
      loader.load(
        url,
        (tex) => {
          if (entry.disposed) {
            tex.dispose();
            reject(new Error('Prefetched texture disposed'));
            return;
          }
          configureTexture(tex);
          entry.texture = tex;
          entry.promise = null;
          entry.lastUsed = performance.now();
          evictIfNeeded();
          resolve(tex);
        },
        undefined,
        (err) => {
          entry.promise = null;
          if (entry.refCount <= 0) cache.delete(url);
          reject(err);
        }
      );
    });

    cache.set(url, entry);
  }
}
