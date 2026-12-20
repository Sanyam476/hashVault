import md5 from "js-md5";

const toHex = (buffer) =>
  Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");

self.onmessage = async ({ data }) => {
  const { file, algorithms } = data;
  try {
    const buffer = await file.arrayBuffer();
    const hashes = {};

    for (let index = 0; index < algorithms.length; index += 1) {
      const algorithm = algorithms[index];
      if (algorithm === "MD5") {
        hashes[algorithm] = md5(buffer);
      } else {
        const digest = await crypto.subtle.digest(algorithm, buffer);
        hashes[algorithm] = toHex(digest);
      }
      self.postMessage({
        type: "progress",
        progress: Math.round(((index + 1) / algorithms.length) * 100),
      });
    }

    self.postMessage({ type: "complete", hashes });
  } catch (error) {
    self.postMessage({
      type: "error",
      message: error instanceof Error ? error.message : "The file could not be hashed.",
    });
  }
};
