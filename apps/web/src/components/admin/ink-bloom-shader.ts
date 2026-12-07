/** A full-screen triangle; the fragment shader paints the whole page. */
export const inkVertex = `
attribute vec2 corner;
varying vec2 uv;
void main() {
  uv = corner * 0.5 + 0.5;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

/**
 * Rose and charcoal watercolour washes on the gallery's paper. Domain-warped noise gives the slow,
 * branching blooms; the visitor's pointer turns the ink around itself and draws it in. `grow` opens
 * the washes from bare paper when the page arrives.
 */
export const inkFragment = `
precision highp float;
varying vec2 uv;
uniform float aspect;
uniform float time;
uniform float grow;
uniform float stir;
uniform vec2 pointer;
uniform vec2 center;
uniform sampler2D mark;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = turn * p * 2.02 + 0.13; a *= 0.5; }
  return v;
}

void main() {
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec2 m = vec2(pointer.x * aspect, pointer.y);
  vec2 d = p - m;
  float near = exp(-dot(d, d) * 6.0);
  float turn = stir * near * 2.4;
  p = m + mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * d + d * near * stir * 0.16;

  float t = time * 0.035;
  vec2 s = p * 1.55;
  vec2 q = vec2(fbm(s + vec2(0.0, t)), fbm(s + vec2(5.2, 1.3 - t)));
  vec2 r = vec2(fbm(s + 3.4 * q + vec2(1.7, 9.2) + t * 1.3), fbm(s + 3.4 * q + vec2(8.3, 2.8) - t));
  float rose = fbm(s + 3.0 * r);
  float coal = fbm(s * 0.72 + 2.2 * q + vec2(7.0 - t * 0.6, 3.0));

  float edge = mix(0.98, 0.5, grow);
  float wash = smoothstep(edge, edge + 0.2, rose);
  float rim = smoothstep(edge - 0.012, edge + 0.018, rose) - smoothstep(edge + 0.02, edge + 0.1, rose);
  float edgeCoal = edge + 0.07;
  float smoke = smoothstep(edgeCoal, edgeCoal + 0.26, coal);
  float smokeRim = smoothstep(edgeCoal - 0.01, edgeCoal + 0.02, coal) - smoothstep(edgeCoal + 0.02, edgeCoal + 0.09, coal);

  float width = min(aspect * 0.85, 1.35);
  vec2 shift = (r - 0.5) * (0.009 + 0.52 * stir);
  vec2 sampleAt = (p - center * vec2(aspect, 1.0) + shift) / (width * vec2(1.0, 102.0 / 184.0)) + 0.5;
  float pigment = texture2D(mark, sampleAt).a * grow;
  float spread = min(1.0, stir * 0.84);
  vec3 col = vec3(0.937, 0.933, 0.945);
  col = mix(col, vec3(0.73, 0.6, 0.64), wash * 0.55);
  col = mix(col, vec3(0.56, 0.38, 0.45), rim * 0.32);
  col = mix(col, vec3(0.24, 0.22, 0.26), smoke * 0.26 + smokeRim * 0.16);
  col = mix(vec3(0.937, 0.933, 0.945), col, 0.1 + 0.9 * max(spread, pigment));
  col = mix(col, vec3(0.60, 0.41, 0.47), pigment * (0.25 + rose * 0.38));
  col *= 1.0 - (hash(gl_FragCoord.xy) - 0.5) * 0.03;
  col *= 1.0 - 0.06 * smoothstep(0.55, 1.25, length((uv - 0.5) * vec2(1.2, 1.0)) * 1.5);
  gl_FragColor = vec4(col, 1.0);
}`;
