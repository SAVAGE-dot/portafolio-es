let cached: boolean | undefined;

/**
 * True when the browser can create a WebGL 2 context. The probe context is
 * released right away and the answer is cached, so checking is cheap and does
 * not use up one of the browser's limited contexts. Used to skip loading
 * three.js chunks (and the console error three logs on failure) when WebGL is
 * not available.
 */
export function hasWebGL2(): boolean {
  if (cached !== undefined) {
    return cached;
  }
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2");
    cached = Boolean(context);
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}

/** The visitor asked the browser to save data, so heavy extras stay off. */
export function prefersSavedData(): boolean {
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;
  return Boolean(connection?.saveData);
}
