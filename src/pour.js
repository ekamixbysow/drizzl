// The chocolate pour: one full-screen fragment shader.
// `lead` (0 to 1) moves the front edge across the screen, `trail` moves the
// back edge the same way. `dir` 1 pours right to left, -1 is the mirror image.
const FRAG = `
precision highp float;
uniform vec2 R; uniform float A, B, D, T;
float hash(vec2 p){ p = fract(p*vec2(123.34, 345.45)); p += dot(p, p+34.345); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ return noise(p)*.62 + noise(p*2.1+7.)*.27 + noise(p*4.3+3.)*.11; }
float smax(float a, float b, float k){ float h=clamp(.5+.5*(a-b)/k,0.,1.); return mix(b,a,h)+k*h*(1.-h); }
// Rounded on top, true distance outside, so droplets shade like beads.
float drop(vec2 v, float r){ float l=length(v); return l<r ? (r*r-l*l)/(2.*r) : r-l; }
float asp, L, K;

float body(vec2 p){
  float y = p.y;
  float f1 = pow(.5+.5*sin(y*9.+1.2),3.)*.20 + pow(.5+.5*sin(y*17.+T*1.5),4.)*.10 + .08*sin(y*4.+T);
  float f2 = pow(.5+.5*sin(y*8.+4.),3.)*.24 + pow(.5+.5*sin(y*19.+2.-T),4.)*.09 + .07*sin(y*5.+2.+T);
  float d = -smax((L-f1)-p.x, p.x-(K+f2), .4)*.62;
  for(int i=0;i<7;i++){
    float n=float(i), s=hash(vec2(n,3.7)), q=hash(vec2(n,9.1));
    vec2 c = vec2(L-.20-.34*s, .02+.15*n+.10*q+.04*sin(T*3.+n)); float r = .014+.034*q*q;
    vec2 v = p-c; v.x*=.72;
    d = smax(d, drop(v, r), .03);
    c = vec2(K+.18+.36*q, .06+.15*n-.09*s); r = .010+.028*s*s;
    v = p-c; v.x*=.6;
    d = smax(d, drop(v, r), .03);
  }
  return d;
}
float height(vec2 p, out float d){
  d = body(p);
  float t = 1.-exp(-max(d,0.)*13.);
  vec2 q = vec2(p.x-L*.85, p.y);
  float w = fbm(q*vec2(1.3,2.2)+T*.25);
  q += vec2(.10,.30)*(w-.5);
  float folds = fbm(q*vec2(1.1,4.6)+11.) + .22*sin(q.y*21.+w*9.+q.x*2.);
  return t*(.085 + .085*folds);
}
void main(){
  vec2 p = gl_FragCoord.xy/R.y; asp = R.x/R.y;
  if(D<0.) p.x = asp-p.x;
  L = mix(asp+.62, -.12, A); K = mix(asp+.10, -.62, B);
  float d, a, b; float e=.0035;
  float h = height(p,d);
  float shade = smoothstep(-.055,0.,body(p+vec2(-.012,.03)))*.26;
  if(d<-.004){ gl_FragColor=vec4(vec3(.12,.02,.01)*shade, shade); return; }
  vec3 n = normalize(vec3(h-height(p+vec2(e,0),a), h-height(p+vec2(0,e),b), e*1.05));
  if(D<0.) n.x=-n.x;
  vec3 l = normalize(vec3(-.45,.75,.62)), v=vec3(0,0,1), r=reflect(-v,n);
  float dif = clamp(dot(n,l),0.,1.);
  float spec = pow(clamp(dot(r,l),0.,1.),46.);
  float box = smoothstep(.30,.44,r.y)*smoothstep(.86,.62,r.y)*smoothstep(-.75,-.35,r.x)*smoothstep(.55,.2,r.x);
  float rim = pow(1.-n.z,2.4);
  vec3 c = mix(vec3(.115,.036,.018), vec3(.37,.165,.085), dif*dif);
  c += vec3(.42,.21,.12)*rim*.55 + vec3(1.,.90,.80)*box*.42 + vec3(1.,.95,.9)*spec*.75;
  float al = smoothstep(-.004,.003,d);
  gl_FragColor = vec4(c*al + vec3(.12,.02,.01)*shade*(1.-al), al+shade*(1.-al));
}`

export function createPour(canvas) {
  const s = { lead: 0, trail: 0, dir: 1 }
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' })
  let u, lost = false
  const setup = () => {
    const pr = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'], [gl.FRAGMENT_SHADER, FRAG]]) {
      const sh = gl.createShader(type)
      gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(pr, sh)
    }
    gl.linkProgram(pr)
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false
    gl.useProgram(pr)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0)
    u = Object.fromEntries(['R', 'A', 'B', 'D', 'T'].map(n => [n, gl.getUniformLocation(pr, n)]))
    return true
  }
  const ok = gl && setup()
  const ctx = ok ? null : canvas.getContext('2d')
  const onLost = e => { e.preventDefault(); lost = true }
  const onBack = () => { lost = false; setup() }
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onBack)

  s.resize = () => {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight
    // Cap the pixel count: motion hides the softness and phones stay smooth.
    const k = Math.min(devicePixelRatio || 1, Math.sqrt(1.1e6 / (w * h)))
    canvas.width = Math.round(w * k); canvas.height = Math.round(h * k)
  }
  s.draw = () => {
    if (lost) return
    const { width: w, height: h } = canvas
    if (ok) {
      gl.viewport(0, 0, w, h)
      gl.uniform2f(u.R, w, h); gl.uniform1f(u.A, s.lead); gl.uniform1f(u.B, s.trail)
      gl.uniform1f(u.D, s.dir); gl.uniform1f(u.T, s.lead + s.trail)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    } else if (ctx) { // no WebGL: a flat pour with the same timing
      const edge = (k, o) => y => w * (1.3 - 1.6 * k) + Math.sin(y / h * 9 + o) * w * .06
      const a = edge(s.lead, 1), b = edge(s.trail, 3)
      ctx.setTransform(s.dir, 0, 0, 1, s.dir < 0 ? w : 0, 0)
      ctx.clearRect(0, 0, w, h); ctx.beginPath()
      for (let y = 0; y <= h; y += 12) ctx.lineTo(a(y), y)
      for (let y = h; y >= -12; y -= 12) ctx.lineTo(Math.max(b(y), a(y)), y)
      ctx.fillStyle = '#3b170c'; ctx.fill()
    }
  }
  s.destroy = () => {
    canvas.removeEventListener('webglcontextlost', onLost)
    canvas.removeEventListener('webglcontextrestored', onBack)
  }
  s.resize()
  if (ok) s.draw() // compile now, so the first swipe does not stutter
  return s
}
