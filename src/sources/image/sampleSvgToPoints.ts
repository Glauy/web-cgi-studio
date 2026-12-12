import * as THREE from 'three';

export interface SampledImagePoints {
  positions: Float32Array;
  colors: Float32Array;
  count: number;
}

export async function sampleImageToPoints(
  src: string,
  options: { width?: number; height?: number; step?: number; threshold?: number; scale?: number } = {},
): Promise<SampledImagePoints> {
  const width = options.width ?? 420;
  const height = options.height ?? 420;
  const step = options.step ?? 2;
  const threshold = options.threshold ?? 24;
  const scale = options.scale ?? 7.4;

  const image = new Image();
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error(`Could not load image-driven source: ${src}`));
    image.src = src;
  });

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Canvas 2D context is unavailable.');
  context.clearRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);
  const pixels = context.getImageData(0, 0, width, height).data;
  const positions: number[] = [];
  const colors: number[] = [];

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const index = (y * width + x) * 4;
      const alpha = pixels[index + 3] / 255;
      const red = pixels[index] / 255;
      const green = pixels[index + 1] / 255;
      const blue = pixels[index + 2] / 255;
      const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;
      if (alpha < 0.08 || luminance * alpha * 255 < threshold) continue;

      positions.push(((x / width) - 0.5) * scale, (0.5 - y / height) * scale, (luminance - 0.5) * 0.18);
      const tint = new THREE.Color().setRGB(
        0.48 + luminance * 0.38,
        0.64 + luminance * 0.28,
        0.7 + luminance * 0.28,
      );
      colors.push(tint.r, tint.g, tint.b);
    }
  }

  return {
    positions: new Float32Array(positions),
    colors: new Float32Array(colors),
    count: positions.length / 3,
  };
}
