export interface ZipEntry {
  name: string;
  data: Blob | ArrayBuffer | string;
}

/**
 * Bundle multiple files into a ZIP Blob using fflate (lazy-loaded).
 * Install fflate: npm install fflate
 */
export async function createZip(entries: ZipEntry[]): Promise<Blob> {
  const { zip } = await import("fflate");

  const files: Record<string, Uint8Array> = {};

  for (const entry of entries) {
    let bytes: Uint8Array;
    if (entry.data instanceof ArrayBuffer) {
      bytes = new Uint8Array(entry.data);
    } else if (entry.data instanceof Blob) {
      const buffer = await entry.data.arrayBuffer();
      bytes = new Uint8Array(buffer);
    } else {
      bytes = new TextEncoder().encode(entry.data);
    }
    files[entry.name] = bytes;
  }

  return new Promise((resolve, reject) => {
    zip(files, (err: Error | null, data: Uint8Array) => {
      if (err) return reject(err);
      resolve(new Blob([data.buffer as ArrayBuffer], { type: "application/zip" }));
    });
  });
}
