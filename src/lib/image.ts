export type ImageOutputFormat = "image/png" | "image/jpeg" | "image/webp" | "image/avif";

export interface ImageDimensions {
  width: number;
  height: number;
}

/** Get the natural dimensions of an image from a File */
export async function getImageDimensions(file: File): Promise<ImageDimensions> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      reject(new Error("Failed to load image"));
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

export interface ConvertOptions {
  format: ImageOutputFormat;
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
}

/**
 * Convert and optionally resize an image using the Canvas API.
 * Returns a Blob in the target format.
 */
export async function convertImage(file: File, options: ConvertOptions): Promise<Blob> {
  const { format, quality = 0.85, maxWidth, maxHeight } = options;

  const bitmap = await createImageBitmap(file);
  let { width, height } = bitmap;

  if (maxWidth && width > maxWidth) {
    height = Math.round((height * maxWidth) / width);
    width = maxWidth;
  }
  if (maxHeight && height > maxHeight) {
    width = Math.round((width * maxHeight) / height);
    height = maxHeight;
  }

  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not get canvas context");

  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return canvas.convertToBlob({ type: format, quality });
}
