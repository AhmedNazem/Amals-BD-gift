/** Transparent brush silhouette taken from the Open Door identity. */
export function loadInkMark(gl: WebGLRenderingContext, ready: () => void, fail: () => void) {
  const image = new Image();
  const texture = gl.createTexture();
  image.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    ready();
  };
  image.onerror = fail;
  image.src = '/identity/ink-mark.svg';
  return () => {
    image.onload = image.onerror = null;
    gl.deleteTexture(texture);
  };
}
