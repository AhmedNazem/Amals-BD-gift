const vertex = `attribute vec2 position;varying vec2 uv;void main(){uv=vec2(position.x*.5+.5,.5-position.y*.5);gl_Position=vec4(position,0,1);}`;
export function createRenderer(canvas, fragment, artwork, deckle, preset, focus) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) {
    const fallback = artwork.cloneNode(); fallback.alt = 'Finished painting, motion preview unavailable';
    canvas.replaceWith(fallback);
    return { render() {}, setArtwork(image) { fallback.src = image.src; }, dispose() {}, fallback: true };
  }
  const shaders = [];
  function compile(type, source) {
    const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    shaders.push(shader); return shader;
  }
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment)); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
  const attribute = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(attribute); gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
  const uniforms = Object.fromEntries(['progress','aspect','focus','preset','painting','paper'].map(name => [name, gl.getUniformLocation(program, name)]));
  const textures = [];
  function texture(unit, image) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    const tex = textures[unit] || gl.createTexture(); textures[unit] = tex;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  }
  texture(0, artwork); texture(1, deckle);
  gl.uniform1i(uniforms.painting, 0); gl.uniform1i(uniforms.paper, 1); gl.uniform1i(uniforms.preset, preset);
  let ratio = artwork.naturalWidth / artwork.naturalHeight, last = 0, visible = true, lost = false;
  function render(value, force = false) {
    last = value;
    if (lost || (!visible && !force)) return;
    const box = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, innerWidth < 600 ? 1.5 : 2);
    const width = Math.max(1, Math.round(box.width * dpr)), height = Math.max(1, Math.round(box.height * dpr));
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    gl.viewport(0, 0, width, height); gl.useProgram(program);
    gl.uniform1f(uniforms.progress, value); gl.uniform1f(uniforms.aspect, ratio);
    gl.uniform2f(uniforms.focus, focus[0], focus[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
  const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; if (visible) render(last); });
  const resize = new ResizeObserver(() => render(last));
  observer.observe(canvas); resize.observe(canvas);
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); lost = true; canvas.setAttribute('aria-label', 'Motion preview interrupted. Reload this study.'); });
  return {
    render,
    setArtwork(image, point) { texture(0, image); ratio = image.naturalWidth / image.naturalHeight; focus = point; },
    dispose() { observer.disconnect(); resize.disconnect(); textures.forEach(tex => gl.deleteTexture(tex)); shaders.forEach(shader => gl.deleteShader(shader)); gl.deleteProgram(program); gl.deleteBuffer(buffer); },
  };
}
