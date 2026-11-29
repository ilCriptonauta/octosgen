import type { SelectedTraits, TraitCategory } from '../types/octos';

// Layer rendering order from back to front
export const LAYER_ORDER: TraitCategory[] = [
  'background',
  'back',
  'body',
  'accessories',
  'eyeglasses',
  'head',
  'front',
];

// In-memory cache for loaded images and SVG blobs
const imageCache: Map<string, HTMLImageElement> = new Map();

/**
 * Creates an HTMLImageElement from an SVG string
 */
function createSvgImage(svgContent: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const fullSvg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
        ${svgContent}
      </svg>
    `;
    const blob = new Blob([fullSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}

/**
 * Loads an image from a URL or falls back to the SVG markup
 */
async function loadLayerImage(imageUrl: string, svgData?: string): Promise<HTMLImageElement | null> {
  const cacheKey = imageUrl || (svgData ? `svg_${svgData.slice(0, 32)}` : '');
  if (!cacheKey) return null;

  if (imageCache.has(cacheKey)) {
    return imageCache.get(cacheKey)!;
  }

  // 1. If an image path is specified, try loading it first
  if (imageUrl) {
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.onload = () => resolve(image);
        image.onerror = (err) => reject(err);
        image.src = encodeURI(imageUrl);
      });
      imageCache.set(cacheKey, img);
      return img;
    } catch {
      // If image not found (user hasn't uploaded it yet), fall back to SVG
    }
  }

  // 2. If SVG fallback is available, render SVG to Image
  if (svgData && svgData.trim().length > 0) {
    try {
      const svgImg = await createSvgImage(svgData);
      imageCache.set(cacheKey, svgImg);
      return svgImg;
    } catch (err) {
      console.warn('Could not render SVG layer', err);
      return null;
    }
  }

  return null;
}

/**
 * Renders all selected traits into a canvas context
 */
export async function renderOctosCanvas(
  canvas: HTMLCanvasElement,
  selectedTraits: SelectedTraits,
  targetSize: number = 600
): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = targetSize;
  canvas.height = targetSize;

  // Clear canvas
  ctx.clearRect(0, 0, targetSize, targetSize);

  // Draw layers in exact order
  for (const category of LAYER_ORDER) {
    const trait = selectedTraits[category];
    if (!trait || trait.isNone) continue;

    const layerImg = await loadLayerImage(trait.image, trait.svgData);
    if (layerImg) {
      ctx.drawImage(layerImg, 0, 0, targetSize, targetSize);
    }
  }
}

/**
 * Generates high-res PNG download URL
 */
export async function generateHighResBlob(
  selectedTraits: SelectedTraits,
  size: number = 1200
): Promise<Blob | null> {
  const offscreen = document.createElement('canvas');
  await renderOctosCanvas(offscreen, selectedTraits, size);
  return new Promise((resolve) => {
    offscreen.toBlob((blob) => {
      if (blob) {
        resolve(blob);
        return;
      }
      // Fallback for mobile WebViews where toBlob may return null
      try {
        const dataUrl = offscreen.toDataURL('image/png');
        const byteString = atob(dataUrl.split(',')[1]);
        const bytes = new Uint8Array(byteString.length);
        for (let i = 0; i < byteString.length; i++) {
          bytes[i] = byteString.charCodeAt(i);
        }
        resolve(new Blob([bytes], { type: 'image/png' }));
      } catch {
        resolve(null);
      }
    }, 'image/png');
  });
}

/**
 * Builds MultiversX ESDT-NFT metadata JSON
 */
export function buildNftMetadata(
  name: string,
  selectedTraits: SelectedTraits
) {
  const attributes = LAYER_ORDER.map((category) => {
    const trait = selectedTraits[category];
    return {
      trait_type: category.charAt(0).toUpperCase() + category.slice(1),
      value: trait && !trait.isNone ? trait.name : 'None',
      rarity: trait ? trait.rarity : 'None'
    };
  });

  return {
    name: name || 'Octos Custom Holder Edition',
    description: 'Generated with Octos Generator - Exclusive collection for MultiversX holders.',
    dna: Object.values(selectedTraits).map((t) => t?.id || 'none').join('-'),
    compiler: 'Octos Generator v1.0 (MultiversX)',
    attributes
  };
}
