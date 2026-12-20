export const HASH_ALGORITHMS = [
  { id: "MD5", label: "MD5", legacy: true },
  { id: "SHA-1", label: "SHA-1", legacy: true },
  { id: "SHA-256", label: "SHA-256", legacy: false },
  { id: "SHA-384", label: "SHA-384", legacy: false },
  { id: "SHA-512", label: "SHA-512", legacy: false },
];

export const MAX_HASH_SIZE = 256 * 1024 * 1024;

export function calculateHashes(file, algorithms, onProgress) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("../workers/hash.worker.js", import.meta.url), {
      type: "module",
    });

    worker.onmessage = ({ data }) => {
      if (data.type === "progress") {
        onProgress?.(data.progress);
      } else if (data.type === "complete") {
        worker.terminate();
        resolve(data.hashes);
      } else {
        worker.terminate();
        reject(new Error(data.message || "Hash calculation failed."));
      }
    };

    worker.onerror = () => {
      worker.terminate();
      reject(new Error("Hash calculation failed. Please try again in this browser."));
    };

    worker.postMessage({ file, algorithms });
  });
}

export function formatFileSize(bytes) {
  if (bytes === 0) return "0 Bytes";
  const units = ["Bytes", "KB", "MB", "GB", "TB"];
  const unitIndex = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / 1024 ** unitIndex).toFixed(unitIndex === 0 ? 0 : 2)} ${units[unitIndex]}`;
}

export function getFileExtension(filename) {
  const lastDot = filename.lastIndexOf(".");
  return lastDot > 0 ? filename.slice(lastDot + 1).toUpperCase() : "No extension";
}

export function normalizeHash(value) {
  return value.replace(/\s+/g, "").toLowerCase();
}
