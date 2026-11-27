let supported: boolean | undefined;

/** three.js r163+ needs WebGL 2; without it scenes fall back to a CSS glow. */
export function hasWebGL(): boolean {
  if (supported !== undefined) return supported;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    supported = gl !== null;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    supported = false;
  }
  return supported;
}
