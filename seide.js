/* Fließendes blaues Licht als WebGL-Shader (ohne Bibliothek) für jede .seide-flaeche:
   Hero, Zahlen-Abschnitt, Abschluss. Halbe Auflösung, pausiert außerhalb des Bildes.
   data-seide-hell="1" auf der Fläche hebt das Licht an (für kleinere Flächen). Ohne WebGL: CSS-Verlauf. */
(function () {
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
  const FS = `precision highp float;
    uniform vec2 r; uniform float t; uniform float s;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(h(i), h(i + vec2(1,0)), u.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), u.x), u.y); }
    float fbm(vec2 p){ float a = 0.5, v = 0.0; for (int i = 0; i < 5; i++){ v += a * n(p); p = p * 2.03 + 11.7; a *= 0.5; } return v; }
    void main(){
      vec2 uv = gl_FragCoord.xy / r; vec2 p = uv * vec2(r.x / r.y, 1.0) * 1.6 + s;
      float z = t * 0.045;
      vec2 q = vec2(fbm(p + z), fbm(p + vec2(5.2, 1.3) - z));
      vec2 w = vec2(fbm(p + 3.0 * q + vec2(1.7, 9.2) + z * 1.3), fbm(p + 3.0 * q + vec2(8.3, 2.8) - z));
      float f = fbm(p + 2.6 * w);
      vec3 nacht = vec3(0.012, 0.025, 0.06), tief = vec3(0.04, 0.14, 0.36), lila = vec3(0.12, 0.44, 0.85), hell = vec3(0.68, 0.85, 1.0), blau = vec3(0.14, 0.62, 0.95);
      vec3 c = mix(nacht, tief, smoothstep(0.15, 0.6, f));
      c = mix(c, lila, smoothstep(0.45, 0.8, f) * 0.9);
      c = mix(c, blau, smoothstep(0.5, 0.9, w.x) * 0.35);
      c += hell * pow(smoothstep(0.62, 0.95, f * (0.7 + w.y * 0.6)), 2.0) * 0.55;
      c *= 0.55 + 0.6 * smoothstep(1.05, 0.15, uv.y);
      gl_FragColor = vec4(c, 1.0); }`;

  document.querySelectorAll('.seide-flaeche').forEach((flaeche, nr) => {
    const cv = flaeche.querySelector('canvas.seide');
    const gl = cv && cv.getContext('webgl', { antialias: false });
    if (!gl) { flaeche.classList.add('ohne-webgl'); return; }
    const sh = (typ, src) => { const o = gl.createShader(typ); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uS = gl.getUniformLocation(pr, 's');
    gl.uniform1f(uS, nr * 3.7);
    const groesse = () => { const f = 0.5 * Math.min(2, devicePixelRatio || 1); cv.width = Math.max(2, Math.round(cv.clientWidth * f)); cv.height = Math.max(2, Math.round(cv.clientHeight * f)); gl.viewport(0, 0, cv.width, cv.height); };
    addEventListener('resize', groesse); groesse();
    let sichtbar = false; new IntersectionObserver((e) => { sichtbar = e[0].isIntersecting; }).observe(flaeche);
    const start = performance.now();
    const male = (jetzt) => { gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, ruhig ? 20 : (jetzt - start) / 1000 + 20); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    (function bild(jetzt) { if (sichtbar) male(jetzt); if (!ruhig) requestAnimationFrame(bild); })(performance.now());
    male(performance.now());
    cv.classList.add('an');
  });
})();
