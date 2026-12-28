"use client";

import { useEffect, useRef } from "react";

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `precision highp float;
uniform vec2 res;
uniform float dpr, unit;
uniform vec4 blobs[4];
uniform sampler2D word;

float smin(float a, float b, float k){
  float h = max(k - abs(a - b), 0.) / k;
  return min(a, b) - h * h * k * .25;
}
float field(vec2 p){
  float d = length(p - blobs[0].xy) - blobs[0].z;
  for (int i = 1; i < 4; i++) d = smin(d, length(p - blobs[i].xy) - blobs[i].z, unit * .42);
  return d;
}
// Hình phía sau kính: nền xanh trùng với nền của .hero trong globals.css, và chữ DATDEV
vec3 scene(vec2 p){
  vec2 uv = p / res;
  vec3 ink = vec3(.012, .039, .149), mid = vec3(.039, .165, .690);
  float r = length((uv - vec2(.5, .58)) / vec2(.75, .60));
  vec3 c = r < .42 ? mix(vec3(.122, .361, 1.), mid, r / .42) : mix(mid, ink, min((r - .42) / .58, 1.));
  c = mix(c, ink, clamp((uv.y - .82) / .18, 0., 1.));
  vec4 t = texture2D(word, uv);
  return c * (1. - t.a) + t.rgb;
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  float shadow = .36 * smoothstep(unit * .22, -unit * .1, field(p - vec2(0., unit * .10)));
  vec4 c = vec4(0., 0., .02 * shadow, shadow);
  float d = field(p);
  if (d < 1.5 * dpr) {
    vec2 e = vec2(1.5 * dpr, 0.);
    vec2 n = vec2(field(p + e) - field(p - e), field(p + e.yx) - field(p - e.yx)) / (2. * e.x);
    float slope = 1. - clamp(-d / (unit * .17), 0., 1.);
    vec2 off = -n * slope * slope * unit * .30;
    vec3 g = vec3(scene(p + off * .92).r, scene(p + off).g, scene(p + off * 1.09).b);
    // Kính ánh xanh, đậm dần về phía dưới giọt
    g = g * mix(vec3(.62, .78, 1.), vec3(.40, .60, .98), clamp(n.y * slope * .5 + .5, 0., 1.)) + vec3(.02, .06, .12);

    vec3 N = normalize(vec3(n * slope, sqrt(max(1. - slope * slope, 0.)) + .06));
    float key = pow(max(dot(N, normalize(vec3(-.55, -.75, .42))), 0.), 22.);
    float back = pow(max(dot(N, normalize(vec3(.6, .72, .34))), 0.), 16.);
    g += vec3(.80, .90, 1.) * key * .7 + vec3(.25, .5, 1.) * back * .7 + vec3(.35, .58, 1.) * pow(slope, 7.) * .38;
    c = mix(c, vec4(min(g, 1.), 1.), smoothstep(.8 * dpr, -.8 * dpr, d));
  }
  gl_FragColor = c;
}`;

function program(gl: WebGLRenderingContext) {
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (gl.getProgramParameter(prog, gl.LINK_STATUS)) return prog;
  console.warn("glass drops disabled:", gl.getProgramInfoLog(prog));
  return null;
}

/** Vẽ lại chữ trong h1 đúng vị trí thật để giọt kính có hình mà bẻ cong. Trả về khung chữ. */
function drawWord(ctx: CanvasRenderingContext2D, host: HTMLElement, h1: HTMLElement, dpr: number) {
  const box = host.getBoundingClientRect();
  const block = h1.getBoundingClientRect();
  const range = document.createRange();
  range.selectNodeContents(h1);
  const text = range.getBoundingClientRect();
  const style = getComputedStyle(h1);
  ctx.canvas.width = Math.round(box.width * dpr);
  ctx.canvas.height = Math.round(box.height * dpr);
  ctx.scale(dpr, dpr);
  ctx.font = `900 ${style.fontSize} ${style.fontFamily}`;
  ctx.fontStretch = "expanded";
  ctx.letterSpacing = style.letterSpacing;
  const m = ctx.measureText(h1.textContent!);
  const y = block.top - box.top;
  const fill = ctx.createLinearGradient(0, y, 0, y + block.height);
  fill.addColorStop(0.15, "#ffffff");
  fill.addColorStop(0.9, "#86b0ff");
  ctx.fillStyle = fill;
  const asc = m.fontBoundingBoxAscent;
  ctx.translate(text.left - box.left, text.top - box.top + (text.height - asc - m.fontBoundingBoxDescent) / 2 + asc);
  ctx.scale(text.width / m.width, 1);
  ctx.fillText(h1.textContent!, 0, 0);
  return { x: text.left - box.left, y, w: text.width, h: block.height };
}

/** Các giọt kính lỏng trôi trên chữ DATDEV, một giọt đi theo con trỏ chuột. */
export function GlassDrops() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const host = canvas.parentElement!;
    const h1 = host.querySelector("h1")!;
    const gl = canvas.getContext("webgl", { antialias: false });
    const prog = gl && program(gl);
    const ctx = document.createElement("canvas").getContext("2d");
    // Không có WebGL thì trang vẫn đủ nội dung, chỉ thiếu giọt kính
    if (!gl || !prog || !ctx) return;

    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const u = (name: string) => gl.getUniformLocation(prog, name);
    const U = { res: u("res"), dpr: u("dpr"), unit: u("unit"), blobs: u("blobs") };

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let dpr = 1, unit = 100, raf = 0, visible = true, last = 0;
    let word = { x: 0, y: 0, w: 1, h: 1 };
    let target: { x: number; y: number } | null = null;
    const drop = { x: 0, y: 0 };

    const idle = (t: number) => ({
      x: word.x + word.w * (0.3 + 0.1 * Math.sin(t * 0.31 + 0.9)),
      y: word.y + word.h * (0.45 + 0.4 * Math.sin(t * 0.47)),
    });

    function draw(ms: number) {
      const t = still.matches ? 4 : ms / 1000;
      const ease = still.matches ? 1 : 1 - Math.exp(-Math.min((ms - last) / 1000, 0.05) * 5);
      last = ms;
      const to = (!still.matches && target) || idle(t);
      drop.x += (to.x - drop.x) * ease;
      drop.y += (to.y - drop.y) * ease;
      const at = (fx: number, fy: number, r: number) => [word.x + word.w * fx, word.y + word.h * fy, unit * r, 0];
      const blobs = [
        [drop.x, drop.y, unit * 0.24, 0],
        at(0.13 + 0.05 * Math.sin(t * 0.23), 0.8 + 0.2 * Math.sin(t * 0.37 + 2), 0.36),
        at(0.88 + 0.05 * Math.sin(t * 0.29 + 1), 0.6 + 0.25 * Math.cos(t * 0.33), 0.4),
        at(0.72 + 0.05 * Math.sin(t * 0.19 + 4), 0.2 + 0.2 * Math.sin(t * 0.41), 0.15),
      ];
      gl!.uniform4fv(U.blobs, blobs.flat().map((v) => v * dpr));
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    }
    function loop(ms: number) {
      draw(ms);
      raf = visible && !still.matches ? requestAnimationFrame(loop) : 0;
    }
    const start = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    function layout() {
      // ponytail: chặn ở 1.5x để máy yếu vẫn mượt, nâng lên nếu cần nét hơn
      dpr = Math.min(devicePixelRatio, 1.5);
      word = drawWord(ctx!, host, h1, dpr);
      unit = parseFloat(getComputedStyle(h1).fontSize);
      canvas.width = ctx!.canvas.width;
      canvas.height = ctx!.canvas.height;
      gl!.viewport(0, 0, canvas.width, canvas.height);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, ctx!.canvas);
      gl!.uniform2f(U.res, canvas.width, canvas.height);
      gl!.uniform1f(U.dpr, dpr);
      gl!.uniform1f(U.unit, unit * dpr);
      start();
    }

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = host.getBoundingClientRect();
      target = e.clientY < box.bottom ? { x: e.clientX - box.left, y: e.clientY - box.top } : null;
    };
    const release = () => (target = null);
    const ro = new ResizeObserver(layout);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    let live = true;
    document.fonts.ready.then(() => {
      if (!live) return;
      layout();
      Object.assign(drop, idle(performance.now() / 1000));
      ro.observe(host);
      io.observe(host);
      canvas.dataset.on = "";
    });
    const lost = () => delete canvas.dataset.on;
    canvas.addEventListener("webglcontextlost", lost);
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", release);
    still.addEventListener("change", start);

    return () => {
      live = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", release);
      still.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={ref} className="drops" aria-hidden="true" />;
}
