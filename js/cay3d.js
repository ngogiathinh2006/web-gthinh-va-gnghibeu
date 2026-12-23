/* ============ Cây 3D ============
   Vẽ bằng WebGL2, không dùng thư viện ngoài. Cùng một độ lớn L với cây phẳng trong index.html (growthLevel).
   Cành: mỗi cành là một ống, dài và to dần theo L. Tán: vài nghìn bông nhỏ, chỉ hiện quanh đầu cành.
   Cách dùng: const cay = Cay3D(canvas, { onPick, onTap }); cay.set({...}); cay.start(); */
const Cay3D = (() => {
  /* ---- Toán nhỏ ---- */
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => mul(a, 1 / (Math.hypot(...a) || 1)), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const basis = (d) => { const a = norm(cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])); return [a, cross(d, a)]; };
  const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map((v) => (v / 255) ** 2.2); };
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

  /* ---- Khung xương: luôn giống nhau trên mọi máy ---- */
  let SK = null;
  function skeleton() {
    if (SK) return SK;
    const r = rng(160525), out = [];
    (function grow(b, d, len, depth, az) {
      const [u, v] = basis(d), k = r() * 6.28, n = add(mul(u, Math.cos(k) * len * .22), mul(v, Math.sin(k) * len * .22));
      out.push({ b, d: mul(d, len), n, depth, ph: r() });
      if (depth >= 7) return;
      const end = add(b, d, len), kids = depth === 0 ? 3 : depth < 5 && r() < .36 ? 3 : 2; az += 2.4 + r();
      for (let i = 0; i < kids; i++) { // nhánh đầu đi thẳng hơn, các nhánh sau toả ra
        const a = az + i * 6.283 / kids + (r() - .5) * .5, tilt = depth === 0 ? .5 + r() * .22 : i ? .52 + r() * .3 : .2 + r() * .18;
        const s = add(mul(u, Math.cos(a)), mul(v, Math.sin(a))), nd = norm(add(add(mul(d, Math.cos(tilt)), s, Math.sin(tilt)), [0, 1, 0], depth < 2 ? .1 : .02));
        grow(end, nd, len * (.75 + r() * .1) * (i ? .94 : 1), depth + 1, a);
      }
    })([0, 0, 0], norm([.06, 1, .03]), 1.28, 0, .4);
    out.sort((a, b) => a.depth - b.depth);
    const at = (c, t) => add(add(c.b, c.d, t), c.n, t * t - t), q = rng(516), leaves = [], N = [10, 34, 58, 48, 34, 22, 12, 8];
    for (const c of out) for (let i = 0; i < N[c.depth]; i++) {
      const t = .25 + .75 * ((i + q()) / N[c.depth]), z = q() * 2 - 1, f = q() * 6.283, h = Math.sqrt(1 - z * z), rad = (.16 + .3 * Math.cbrt(q())) * [.5, .7, .95, 1, .9, .76, .64, .56][c.depth];
      leaves.push({ p: at(c, t), s: c.depth + t, o: [h * Math.cos(f) * rad, z * rad * .82 + .03, h * Math.sin(f) * rad], seed: q() });
    }
    const box = []; // kích thước cây theo L, để máy quay lùi ra vừa đủ
    for (let L = 0; L <= 8.01; L += .25) { let y = .3, w = .2; for (const c of out) { if (c.depth >= L) break; const e = at(c, Math.min(1, L - c.depth)); y = Math.max(y, e[1]); w = Math.max(w, Math.hypot(e[0], e[2])); } const pad = Math.min(.42, .1 + L * .12); box.push([y + pad, w + pad]); }
    return (SK = { branches: out, leaves, box, at });
  }
  const sizeAt = (L) => { const b = skeleton().box, x = clamp(L, 0, 8) * 4, i = Math.min(b.length - 2, Math.floor(x)); return mix(b[i], b[i + 1], x - i); };

  /* ---- Bầu trời theo giờ thật ---- */
  const SKY = {
    dawn: { top: "#f6b9a6", low: "#fff0e2", h1: "#ecd3c3", h2: "#dcbfae", g: "#e3cfb6", sun: [1, .8, .62], amb: [.86, .74, .76], orb: "#fff6dc", at: [-.5, .13, -.85], from: [-.56, .66, .5] },
    day: { top: "#8fc7ee", low: "#ecf7fd", h1: "#cfe3d3", h2: "#b7d3b6", g: "#c5dcae", sun: [1, .96, .86], amb: [.74, .83, .94], orb: "#fffdf0", at: [-.15, .22, -.96], from: [.42, .8, .44] },
    dusk: { top: "#8877bd", low: "#fbc3b4", h1: "#c394ac", h2: "#9c7799", g: "#a693b4", sun: [1, .68, .54], amb: [.66, .58, .8], orb: "#ffe6bd", at: [-.14, .085, -.99], from: [.62, .6, .5] },
    night: { top: "#0f1027", low: "#3d3462", h1: "#352d59", h2: "#2a2449", g: "#4c4870", sun: [.74, .78, 1], amb: [.42, .4, .68], orb: "#f6f0dc", at: [-.16, .22, -.96], from: [.5, .74, .46] },
  };

  /* ---- Chương trình đồ hoạ ---- */
  const HEAD = `#version 300 es
  precision highp float; precision highp int;
  uniform mat4 uVP; uniform vec3 uEye, uSun, uAmb, uDir, uMid; uniform float uL, uT, uWind, uShake, uDry, uRad;
  vec3 sway(vec3 p){ float k=p.y*p.y*.011; float w=sin(uT*.8+p.x*.5)*.6+sin(uT*1.9+p.z*.8)*.25;
    p.x+=k*(w*uWind+uShake*sin(uT*15.)); p.z+=k*(.6*cos(uT*1.05+p.y*.4)*uWind+uShake*.6*cos(uT*12.)); p.y-=k*uDry*.5; return p; }
  `;
  const LIT = `
  vec3 tone(vec3 c){ c=c/(c*.18+.92); return pow(clamp(c,0.,1.),vec3(1./2.2)); }`;
  const SRC = {
    /* Cành */
    wood: [`in vec3 aP; in vec3 iB,iD,iN; in vec2 iS; uniform mat4 uSh; uniform float uFlat; out vec3 vN,vP; out float vS;
    void main(){ float f=clamp(uL-iS.x,0.,1.),u=aP.y*f,g=max(uL-iS.x-u,0.);
      vec3 ax=normalize(iD),t=normalize(iD+iN*(2.*u-1.)),a=normalize(cross(t,abs(ax.y)>.9?vec3(1,0,0):vec3(0,1,0))),b=cross(t,a);
      float r=.235*pow(g/8.,1.22)+.009*smoothstep(0.,.12,g); if(iS.x<.5) r*=1.+.75*exp(-u*11.);
      vN=a*aP.x+b*aP.z; vec3 p=sway(iB+iD*u+iN*(u*u-u)+vN*r); vP=p; vS=g; if(f<=0.) p=vec3(0); gl_Position=uFlat>.5?uSh*vec4(p,1.):uVP*vec4(p,1.); }`,
    `in vec3 vN,vP; in float vS; uniform float uFlat; uniform vec3 uBark; out vec4 o; ${LIT}
    void main(){ if(uFlat>.5){o=vec4(1);return;} vec3 n=normalize(vN),v=normalize(uEye-vP);
      float d=clamp(dot(n,uDir)*.6+.4,0.,1.),rim=pow(1.-max(dot(n,v),0.),3.),ao=mix(.5,1.,smoothstep(0.,2.4,distance(vP,uMid)/uRad*1.6))*mix(.72,1.,smoothstep(0.,.35,vP.y));
      float grain=.93+.07*sin(vP.y*46.+sin(atan(n.z,n.x)*3.)*3.);
      vec3 c=uBark*grain*(uAmb*.62*(.75+.25*n.y)+uSun*d*1.05)*ao+uSun*rim*.05; o=vec4(tone(c),1.); }`],
    /* Tán: từng bông nhỏ, pháp tuyến hướng ra ngoài để cả tán trông tròn và mềm */
    leaf: [`in vec2 aQ; in vec4 iP,iO; uniform mat4 uSh; uniform float uFlat,uBig; out vec2 vU; out vec3 vN; out vec4 vC; flat out float vK;
    void main(){ float g=uL-iP.w,v=smoothstep(-.02,.2,g)*(1.-smoothstep(1.75,2.5,g)),k=iO.w; vec3 n=normalize(iO.xyz+vec3(0,.06,0));
      vec3 c=sway(iP.xyz+iO.xyz*(.55+.45*v)*mix(.55,1.,smoothstep(.8,3.2,uL))), e=normalize(uEye-c), m=normalize(n*.75+e*.55+vec3(sin(k*91.),cos(k*57.),sin(k*33.))*.42);
      float a=k*6.283+sin(uT*1.6+k*40.)*.12*uWind,sz=mix(.066,.118,fract(k*7.31))*v*uBig*(1.-uDry*.22);
      vec3 x=normalize(cross(m,abs(m.y)>.95?vec3(1,0,0):vec3(0,1,0))),y=cross(m,x); vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*aQ*sz;
      vec3 p=c+x*q.x+y*q.y; if(v<=.01) p=vec3(0,-9,0); vec3 far=(c-uMid)/uRad; vU=aQ*.5+.5; vK=step(.42,fract(k*13.7)); vN=normalize(n*.55+normalize(far+1e-4)*.9);
      vC=vec4(clamp(length(far*vec3(1.,1.15,1.)),0.,1.3),fract(k*5.17),c.y,pow(max(dot(-e,uDir),0.),3.)); gl_Position=uFlat>.5?uSh*vec4(p,1.):uVP*vec4(p,1.); }`,
    `in vec2 vU; in vec3 vN; in vec4 vC; flat in float vK; uniform sampler2D uTex; uniform float uFlat; uniform vec3 uTint,uDeep,uPale; out vec4 o; ${LIT}
    void main(){ vec4 t=texture(uTex,vec2((vU.x*.96+.02+vK)*.25,vU.y*.96+.02)); if(uFlat>.5){ if(t.a<.5) discard; o=vec4(1); return; }
      float a=clamp((t.a-.5)/max(fwidth(t.a),.001)+.5,0.,1.); if(a<.02) discard;
      float d=dot(normalize(vN),uDir)*.5+.5,ao=mix(.58,1.,smoothstep(.2,1.,vC.x)); d=smoothstep(.12,.95,d);
      vec3 base=mix(uDeep,uTint,smoothstep(.0,.62,d*ao+vC.y*.2)); base=mix(base,uPale,smoothstep(.62,1.05,d*ao+vC.y*.18)*.85);
      base=mix(base,vec3(dot(base,vec3(.4,.4,.2)))*vec3(1.02,.96,.84),uDry*.6);
      vec3 c=base*(uAmb*.6*ao+uSun*(.24+.62*d*ao)+uSun*vC.w*.28)*mix(.8,1.06,t.g); c=mix(c,uDeep*.9*(uAmb+uSun*.4),(t.r-t.g)*.8); o=vec4(tone(c),a); }`],
    /* Các mảnh rời: hoa nhật ký, quả, thẻ lời nhắn, sợi dây, cánh rơi, giọt mưa */
    bit: [`in vec2 aQ; in vec3 iC,iR,iU; in vec4 iK; in vec2 iT; uniform vec3 uRt,uUp; out vec2 vU; out vec4 vK; out vec3 vN,vP; flat out vec2 vT;
    void main(){ vec3 c=iT.y>.5?iC:sway(iC),r=iR,u=iU; if(iU==vec3(0)){r=uRt*iR.x;u=uUp*iR.x;} if(iT.x<.5){ float z=length(r); vec3 m=normalize(normalize(cross(r,u))+normalize(uEye-c)*1.1); u=normalize(cross(m,r))*z; r=normalize(cross(u,m))*z; } vP=c+r*aQ.x+u*aQ.y; vU=aQ; vK=iK; vT=iT; vN=normalize(cross(r,u)+1e-6); gl_Position=uVP*vec4(vP,1.); }`,
    `in vec2 vU; in vec4 vK; in vec3 vN,vP; flat in vec2 vT; uniform sampler2D uTex; uniform vec3 uRt,uUp; out vec4 o; ${LIT}
    void main(){ vec3 c=vK.rgb; float a=1.; int k=int(vT.x+.5);
      if(k==9){ float r=dot(vU,vU); a=clamp((1.-r)/max(fwidth(r),.001),0.,1.); vec3 f=cross(uRt,uUp),n=normalize(uRt*vU.x+uUp*vU.y+f*sqrt(max(1.-r,0.))); float d=clamp(dot(n,uDir)*.6+.4,0.,1.); c=c*(uAmb*.5+uSun*d*1.05)+vec3(.55)*pow(max(dot(n,normalize(uDir+f)),0.),42.)*uSun; }
      else if(k==8){ a=vK.a*(1.-vU.y*vU.y)*smoothstep(1.,.2,abs(vU.x)); }
      else if(k==7){ float r=length(vU); a=smoothstep(.8,.86,r)*smoothstep(1.,.94,r); }
      else { vec4 t=texture(uTex,vec2((vU.x*.48+.5+float(k))*.25,.5-vU.y*.48)); a=clamp((t.a-.5)/max(fwidth(t.a),.001)+.5,0.,1.)*vK.a; float d=abs(dot(normalize(vN),uDir))*.35+.65; if(k==0) c=mix(c*.62,mix(c,vec3(1.),.34),smoothstep(.6,1.,t.g)); c=c*(uAmb*.6+uSun*.72*d)*mix(.78,1.08,t.g); c=mix(c,vec3(1.,.78,.36)*(uAmb*.6+uSun*.7),k==0?smoothstep(.1,.5,t.r-t.g):0.); if(k==2) c*=mix(.72,1.,t.g); }
      if(a<.02) discard; o=vec4(tone(c),a); }`],
    /* Mặt đất: bóng cây thật, chỉ tính lại khi cây đổi */
    land: [`in vec2 aQ; out vec2 vP; void main(){ vP=aQ*26.; gl_Position=uVP*vec4(vP.x,0.,vP.y,1.); }`,
    `in vec2 vP; uniform sampler2D uShade; uniform vec3 uGrass,uFar; uniform float uSpan; out vec4 o; ${LIT}
    void main(){ float r=length(vP); vec2 s=vP/uSpan*.5+.5; float w=0.; for(int i=0;i<8;i++){ float a=float(i)*.785; w+=textureLod(uShade,s+vec2(cos(a),sin(a))*(i%2==0?.012:.026),2.2).r; } w/=8.; if(s.x<0.||s.y<0.||s.x>1.||s.y>1.) w=0.;
      float n=sin(vP.x*3.1+sin(vP.y*2.3))*sin(vP.y*2.7+sin(vP.x*1.9)); vec3 c=uGrass*(1.+.035*n)*(uAmb*.62+uSun*.62*(1.-w*.72)); c*=1.-.28*exp(-r*r*7.);
      vec3 f=pow(uFar,vec3(1.)); o=vec4(mix(tone(c),pow(f,vec3(1./2.2)),smoothstep(3.6,17.,r)),1.); }`],
    grass: [`in vec2 aQ; in vec4 iG; out float vH; out float vK; void main(){ float h=(.05+.085*iG.w)*smoothstep(0.,1.2,uL+.7); vec3 p=vec3(iG.x,0.,iG.y); vec3 x=normalize(vec3(cos(iG.z),0.,sin(iG.z))); float b=sin(uT*1.4+iG.x*2.+iG.y)*.012*uWind;
      p+=x*aQ.x*.011*(1.-aQ.y)+vec3(iG.w-.5+b*9.,0.,cos(iG.z)*.5)*.06*aQ.y*aQ.y; p.y+=aQ.y*h; vH=aQ.y; vK=iG.w; gl_Position=uVP*vec4(p,1.); }`,
    `in float vH,vK; uniform vec3 uGrass; out vec4 o; ${LIT} void main(){ vec3 c=uGrass*mix(.84,1.02,vH)*mix(.94,1.04,vK)*(uAmb*.62+uSun*.62); o=vec4(tone(c),1.); }`],
    /* Trời, mặt trời hoặc trăng, sao, đồi xa */
    sky: [`in vec2 aQ; uniform mat4 uInv; out vec3 vD; void main(){ vec4 a=uInv*vec4(aQ,1.,1.); vD=a.xyz/a.w-uEye; gl_Position=vec4(aQ,.9999,1.); }`,
    `in vec3 vD; uniform vec3 uTop,uLow,uH1,uH2,uOrb,uAt; uniform float uStar; out vec4 o;
    float h(vec3 p){ return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55); }
    void main(){ vec3 d=normalize(vD); float e=d.y,az=atan(d.x,-d.z); vec3 c=mix(uLow,uTop,pow(clamp(e*1.35+.05,0.,1.),.72));
      float m=dot(d,uAt),aw=fwidth(m)+1e-5; c+=uOrb*(.2*pow(max(m,0.),90.)+.07*pow(max(m,0.),8.))*(uStar>.5?.3:1.);
      if(uStar>.5){ vec3 q=d*46.,i=floor(q); float r=h(i); vec3 s=fract(q)-.5; c+=vec3(.95,.93,1.)*smoothstep(.17,.03,length(s))*step(.965,r)*smoothstep(.08,.3,e)*(.45+.55*sin(uT*.9+r*90.)*sin(uT*.9+r*90.)); }
      c=mix(c,uOrb,smoothstep(.9988-aw,.9988+aw,m));
      float a1=.062+.03*sin(az*2.+.6)+.016*sin(az*5.+2.),a2=.022+.02*sin(az*3.+3.4)+.009*sin(az*7.+.5),w=fwidth(e)+1e-5;
      c=mix(c,mix(uH1,uLow,.25*smoothstep(0.,a1,e)),smoothstep(a1+w,a1-w,e)); c=mix(c,uH2,smoothstep(a2+w,a2-w,e)); o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.); }`],
  };

  /* Bốn hình trong một tấm: bông hoa, chùm hoa, tấm thẻ, cánh hoa. Đỏ hơn xanh = nhụy. */
  function atlas() {
    const c = document.createElement("canvas"); c.width = 512; c.height = 128; const x = c.getContext("2d");
    const flower = (cx, cy, r, turn, val) => {
      x.save(); x.translate(cx, cy); x.rotate(turn);
      for (let i = 0; i < 5; i++) {
        x.rotate(6.2832 / 5); const g = x.createLinearGradient(0, 0, 0, -r); g.addColorStop(0, `rgb(${val - 74},${val - 74},${val - 74})`); g.addColorStop(.55, `rgb(${val},${val},${val})`); g.addColorStop(1, "#fff"); x.fillStyle = g;
        x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-r * .62, -r * .28, -r * .56, -r * .98, -r * .12, -r * .97); x.lineTo(0, -r * .84); x.lineTo(r * .12, -r * .97); x.bezierCurveTo(r * .56, -r * .98, r * .62, -r * .28, 0, 0); x.fill();
      }
      x.fillStyle = "rgb(235,80,80)"; x.beginPath(); x.arc(0, 0, r * .13, 0, 7); x.fill();
      for (let i = 0; i < 9; i++) { x.rotate(.698); x.beginPath(); x.arc(0, -r * .29, r * .045, 0, 7); x.fill(); }
      x.restore();
    };
    flower(64, 64, 59, .3, 236);
    for (const [a, b, r, t, v] of [[168, 38, 32, .2, 205], [216, 44, 34, 1, 222], [176, 88, 35, 2, 230], [222, 92, 31, .6, 214], [196, 64, 35, .1, 245]]) flower(a, b, r, t, v);
    x.fillStyle = "#fff"; x.beginPath(); x.roundRect(288, 8, 64, 112, 13); x.fill(); x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(320, 26, 5.5, 0, 7); x.fill(); x.globalCompositeOperation = "source-over";
    x.fillStyle = "rgb(176,176,176)"; for (const [y, w] of [[56, 38], [70, 38], [84, 24]]) x.fillRect(301, y, w, 4.5);
    const g = x.createLinearGradient(0, 118, 0, 10); g.addColorStop(0, "#c4c4c4"); g.addColorStop(1, "#fff"); x.fillStyle = g; x.beginPath(); x.moveTo(448, 118); x.bezierCurveTo(400, 84, 410, 14, 440, 12); x.lineTo(448, 24); x.lineTo(456, 12); x.bezierCurveTo(486, 14, 496, 84, 448, 118); x.fill();
    return c;
  }

  return function make(canvas, { onPick, onTap, onMove, still = false } = {}) {
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: still });
    if (!gl) return null;
    const F = [], P = {}, S = skeleton(), smp = gl.getParameter(gl.SAMPLES) > 1;
    /* Dựng lại được toàn bộ khi trình duyệt lấy lại bộ nhớ đồ hoạ */
    let buf, tex, shade, fbo, nLeaf, nGrass;
    function build() {
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, HEAD + s); gl.compileShader(o); return o; };
      const made = Object.entries(SRC).map(([k, [v, f]]) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); return [k, p]; });
      for (const [k, p] of made) {
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(k + ": " + gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join(" "));
        const u = {}, a = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
        for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const n = gl.getActiveAttrib(p, i).name; a[n] = gl.getAttribLocation(p, n); }
        P[k] = { p, u, a };
      }
      const B = (d, dyn) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); return b; };
      const tube = [], RN = 5, SD = 8; for (let i = 0; i < RN; i++) for (let j = 0; j <= SD; j++) for (const k of [0, 1]) { const a = j / SD * 6.28318; if (!j && !k && i) tube.push(Math.cos(a), i / RN, Math.sin(a)); tube.push(Math.cos(a), (i + k) / RN, Math.sin(a)); if (j === SD && k && i < RN - 1) tube.push(Math.cos(a), (i + k) / RN, Math.sin(a)); }
      const lv = S.leaves, g = rng(27), gr = []; for (let i = 0; i < 620; i++) { const r = .16 + 2.9 * Math.sqrt(g()) * g() ** .35, a = g() * 6.283; gr.push(Math.cos(a) * r, Math.sin(a) * r, g() * 6.283, g()); }
      nLeaf = lv.length; nGrass = gr.length / 4;
      buf = { quad: B(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), tri: B(new Float32Array([-1, -1, 3, -1, -1, 3])), blade: B(new Float32Array([-1, 0, 1, 0, -.6, .55, .6, .55, 0, 1])), tube: B(new Float32Array(tube)), tubeN: tube.length / 3,
        wood: B(new Float32Array(S.branches.flatMap((c) => [...c.b, ...c.d, ...c.n, c.depth, c.ph]))), leaf: B(new Float32Array(lv.flatMap((l) => [...l.p, l.s, ...l.o, l.seed]))), grass: B(new Float32Array(gr)), fix: B(new Float32Array(1), 1), move: B(new Float32Array(1), 1) };
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
      shade = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shade); gl.texStorage2D(gl.TEXTURE_2D, 9, gl.RGBA8, 256, 256); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
      fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, shade, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      st.shadeAt = -9; st.dirty = true;
    }
    const attr = (pr, name, n, stride, off, div = 1) => { const l = pr.a[name]; if (l == null) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride * 4, off * 4); gl.vertexAttribDivisor(l, div); F.push(l); };
    const off = () => { while (F.length) { const l = F.pop(); gl.vertexAttribDivisor(l, 0); gl.disableVertexAttribArray(l); } };

    /* ---- Trạng thái ---- */
    const st = { L: .4, goal: .4, yaw: .35, pitch: -.05, spin: 0, shake: 0, dry: 0, t: 0, dirty: true, items: [], fall: [], rain: [], grow: 0, zoom: 1, focus: null, shadeAt: -9, scale: 1, pop: 1 };
    let cfg = null, col = null, fixN = 0, vp = null, cam = null;
    function colours() {
      const s = SKY[cfg.sky], k = cfg.dark ? (cfg.sky === "night" ? .8 : .42) : 1, C = (c) => mul(rgb(c), k), tint = rgb(cfg.tint), bloom = rgb(cfg.bloom), night = cfg.sky === "night";
      return { top: C(s.top), low: C(s.low), h1: C(s.h1), h2: C(s.h2), g: C(s.g), orb: rgb(s.orb), at: norm(s.at), dir: norm(s.from), sun: mul(s.sun, cfg.dark && !night ? .8 : 1), amb: mul(s.amb, cfg.dark && !night ? .72 : 1), star: night ? 1 : 0,
        tint, pale: mix(tint, [1, 1, 1], .62), deep: mix(tint, bloom, .5), bloom: mix(bloom, [.86, .1, .3], .12), bark: night ? [.13, .1, .115] : [.105, .066, .064] };
    }
    /* Chỗ treo hoa, quả, thẻ: lấy từ các bông nhỏ đang hiện ở vòng ngoài, thứ tự cố định */
    let slots = null; const order = (() => { const r = rng(2706), a = S.leaves.map((_, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
    function place() {
      const L = st.goal, mid = middle(L), ok = [], hang = [];
      for (const i of order) { const l = S.leaves[i], g = L - l.s; if (g < (L < 1.9 ? .02 : .3) || g > (L < 1.9 ? .5 : 1.7) || (L > 1.35 && l.s < 1)) continue; const p = add(l.p, l.o, 1.12), out = Math.hypot(...add(p, mid[0], -1)) / mid[1]; if (out > .62 && ok.length < 300) ok.push([p, norm(add(add(l.o, [0, .1, 0]), add(p, mid[0], -1), .35))]); else if (l.o[1] < 0 && out > .4 && l.p[1] < mid[0][1] + mid[1] * .05 && hang.length < 90) hang.push(l.p); }
      if (!ok.length) ok.push([add(S.at(S.branches[0], Math.min(1, L)), [0, .05, 0]), norm([.3, .5, 1])]); // mầm: chỉ có một ngọn
      slots = { ok, hang }; const items = [], out = [], { entries, fruits, notes } = cfg, n = Math.min(entries.length, ok.length), size = clamp(.115 - n / 14000, .078, .115) * Math.min(1, .45 + L * .16);
      const put9 = (c, r, u, k, t, still = 0) => out.push(...c, ...r, ...u, ...k, t, still);
      const ring = (c, r) => put9(c, [r, 0, 0], [0, 0, 0], [1, 1, 1, 1], 7);
      entries.slice(entries.length - n).forEach((e, i) => { // trang mới nhất chắc chắn có hoa
        const [p, d] = ok[i], on = cfg.focus === e.id, s = size * (on ? 1.7 : .85 + (hashStr(e.id) % 40) / 100), [a, b] = basis(d), t = hashStr(e.id) % 63 / 10, x = add(mul(a, Math.cos(t)), mul(b, Math.sin(t))), y = cross(d, x);
        items.push({ type: "entry", id: e.id, p, d }); put9(p, mul(x, s), mul(y, s), [...(on ? mix(col.bloom, [1, 1, 1], .25) : col.bloom), 1], 0); if (on) ring(p, s * 1.45);
      });
      fruits.slice(-60).forEach((f, i) => { const h = hang[(i * 7) % (hang.length || 1)] || [0, .5, 0], r = .07 * Math.min(1, .4 + L * .15), p = [h[0], h[1] - .3 - (i % 3) * .05, h[2]], on = cfg.focus === f.id; items.push({ type: "plan", id: f.id, p }); put9(add(p, [0, r + .11, 0]), [.005, 0, 0], [0, .12, 0], [...col.bark, 1], 8); put9(p, [r * (on ? 1.35 : 1), 0, 0], [0, 0, 0], [.72, .045, .1, 1], 9); if (on) ring(p, r * 2.1); });
      notes.forEach((m, i) => { // thẻ treo rải đều quanh cây
        const a = 1.1 + i * 2.4, w = mid[1] * .74, want = [Math.cos(a) * w, mid[0][1] - mid[1] * .18, Math.sin(a) * w]; let best = hang[0] || [0, .6, 0], bd = 1e9; for (const h of hang) { const d = Math.hypot(...add(h, want, -1)); if (d < bd) { bd = d; best = h; } }
        items.push({ type: "note", id: m.id, p: [best[0], best[1] - .44, best[2]], top: best, em: m.author === "em", ph: i, on: cfg.focus === m.id });
      });
      st.items = items; fixN = out.length / 15; gl.bindBuffer(gl.ARRAY_BUFFER, buf.fix); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.DYNAMIC_DRAW);
    }
    const middle = (L) => { const [h, w] = sizeAt(L); return [[0, h * (L < 1.5 ? .6 : .64), 0], Math.max(.25, Math.max(w, h * .42))]; };

    /* ---- Máy quay ---- */
    function view() {
      const w = canvas.width, hh = canvas.height, asp = w / hh, fov = .56, [h, r] = sizeAt(st.L), top = cfg.shot ? 1.42 : 1.12, y = h * (cfg.shot ? .3 : .47);
      const dist = Math.max(h * top / 2 / Math.tan(fov / 2), r * 1.1 / (Math.tan(fov / 2) * asp)) * 1.02 * st.zoom + r * .5;
      const cy = Math.cos(st.pitch), eye = [Math.sin(st.yaw) * cy * dist, y + Math.sin(st.pitch) * dist, Math.cos(st.yaw) * cy * dist], f = norm(add([0, y, 0], eye, -1)), s = norm(cross(f, [0, 1, 0])), u = cross(s, f);
      const n = .1, fa = 80, q = 1 / Math.tan(fov / 2), V = [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, eye), -dot(u, eye), dot(f, eye), 1], a = (fa + n) / (n - fa), b = 2 * fa * n / (n - fa);
      const m = new Float32Array(16); for (let c = 0; c < 4; c++) { m[c * 4] = V[c * 4] * q / asp; m[c * 4 + 1] = V[c * 4 + 1] * q; m[c * 4 + 2] = V[c * 4 + 2] * a + V[c * 4 + 3] * b; m[c * 4 + 3] = -V[c * 4 + 2]; }
      // nghịch đảo viết tay cho riêng phép chiếu này: từ điểm trên màn hình ra tia nhìn
      const iv = new Float32Array(16), R = [s, u, mul(f, -1)]; for (let c = 0; c < 3; c++) { iv[c] = R[0][c] * asp / q; iv[4 + c] = R[1][c] / q; iv[8 + c] = eye[c] / b; iv[12 + c] = -R[2][c] + eye[c] * a / b; } iv[11] = 1 / b; iv[15] = a / b;
      return { m, iv, eye, s, u };
    }
    const toScreen = (p) => { const m = vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w, w]; };

    /* ---- Vẽ một khung hình ---- */
    function use(k) {
      const pr = P[k]; gl.useProgram(pr.p); const u = pr.u, mid = middle(st.L), f1 = (n, v) => u[n] && gl.uniform1f(u[n], v), f3 = (n, v) => u[n] && gl.uniform3fv(u[n], v);
      if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, vp); f3("uEye", cam.eye); f3("uSun", col.sun); f3("uAmb", col.amb); f3("uDir", col.dir); f3("uMid", mid[0]); f1("uRad", mid[1]); f1("uL", st.L); f1("uT", st.t); f1("uWind", cfg.calm ? 0 : 1); f1("uShake", st.shake); f1("uDry", st.dry); f1("uFlat", 0);
      f3("uTint", col.tint); f3("uDeep", col.deep); f3("uPale", col.pale); f3("uBark", col.bark); f3("uGrass", col.g); f3("uFar", col.h2); f3("uRt", cam.s); f3("uUp", cam.u); return { pr, u, f1, f3 };
    }
    function wood(flat) { const { pr, u, f1 } = use("wood"); if (flat) { f1("uFlat", 1); f1("uWind", 0); gl.uniformMatrix4fv(u.uSh, false, flat); } let n = 0; while (n < S.branches.length && S.branches[n].depth < st.L) n++; gl.bindBuffer(gl.ARRAY_BUFFER, buf.tube); attr(pr, "aP", 3, 3, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, buf.wood); attr(pr, "iB", 3, 11, 0); attr(pr, "iD", 3, 11, 3); attr(pr, "iN", 3, 11, 6); attr(pr, "iS", 2, 11, 9); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, buf.tubeN, n); off(); }
    function leaf(flat) { const { pr, u, f1 } = use("leaf"); gl.bindTexture(gl.TEXTURE_2D, tex); f1("uBig", (cfg.lite ? 1.12 : 1) * Math.min(1, .5 + st.L * .13) * st.pop); if (flat) { f1("uFlat", 1); f1("uWind", 0); gl.uniformMatrix4fv(u.uSh, false, flat); } gl.bindBuffer(gl.ARRAY_BUFFER, buf.quad); attr(pr, "aQ", 2, 2, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, buf.leaf); const step = cfg.lite ? 2 : 1; attr(pr, "iP", 4, 8 * step, 0); attr(pr, "iO", 4, 8 * step, 4); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.floor(nLeaf / step)); off(); }
    function bits(b, n) { if (!n) return; const { pr } = use("bit"); gl.bindTexture(gl.TEXTURE_2D, tex); gl.bindBuffer(gl.ARRAY_BUFFER, buf.quad); attr(pr, "aQ", 2, 2, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); attr(pr, "iC", 3, 15, 0); attr(pr, "iR", 3, 15, 3); attr(pr, "iU", 3, 15, 6); attr(pr, "iK", 4, 15, 9); attr(pr, "iT", 2, 15, 13); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); off(); }
    const span = () => Math.max(1.6, middle(st.L)[1] * 2.3 + sizeAt(st.L)[0] * .5);
    function shadow() { // chiếu cả cây xuống đất theo hướng nắng
      const d = col.dir, k = 1 / span(), m = new Float32Array([k, 0, 0, 0, -d[0] / d[1] * k, -d[2] / d[1] * k, 0, 0, 0, k, 0, 0, 0, 0, 0, 1]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, 256, 256); gl.disable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); wood(m); leaf(m); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, shade); gl.generateMipmap(gl.TEXTURE_2D); st.shadeAt = st.L;
    }
    function draw() {
      cam = view(); vp = cam.m; if (Math.abs(st.shadeAt - st.L) > .04 || st.shadeFor !== cfg.sky) { shadow(); st.shadeFor = cfg.sky; }
      gl.viewport(0, 0, canvas.width, canvas.height); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT);
      wood(); if (smp) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); leaf(); bits(buf.fix, fixN); if (smp) gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      { const { pr, f1 } = use("land"); gl.bindTexture(gl.TEXTURE_2D, shade); f1("uSpan", span()); gl.bindBuffer(gl.ARRAY_BUFFER, buf.quad); attr(pr, "aQ", 2, 2, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); off(); }
      { const { pr } = use("grass"); gl.bindBuffer(gl.ARRAY_BUFFER, buf.blade); attr(pr, "aQ", 2, 2, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, buf.grass); attr(pr, "iG", 4, 4, 0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 5, nGrass); off(); }
      { const { pr, u, f1, f3 } = use("sky"); gl.depthFunc(gl.LEQUAL); gl.uniformMatrix4fv(u.uInv, false, cam.iv); f3("uTop", col.top); f3("uLow", col.low); f3("uH1", col.h1); f3("uH2", col.h2); f3("uOrb", col.orb); f3("uAt", col.at); f1("uStar", col.star); gl.bindBuffer(gl.ARRAY_BUFFER, buf.tri); attr(pr, "aQ", 2, 2, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); off(); gl.depthFunc(gl.LESS); }
      // những thứ động: thẻ đung đưa, cánh rơi khi chạm, mưa khi tưới, hai lá mầm
      const o = [], put9 = (c, r, u, k, t, s = 0) => o.push(...c, ...r, ...u, ...k, t, s);
      for (const it of st.items) if (it.type === "note") {
        const a = st.yaw + Math.sin(st.t * .7 + it.ph * 2) * (cfg.calm ? .2 : .5) + (it.ph % 2 ? .3 : -.3), sw = cfg.calm ? 0 : Math.sin(st.t * 1.3 + it.ph) * .05 + st.shake * .3 * Math.sin(st.t * 14), x = [Math.cos(a), 0, -Math.sin(a)], y = norm([x[0] * sw, 1, x[2] * sw]), k = (it.on ? 1.25 : 1) * Math.min(1, .5 + st.L * .13), c = add(it.top, y, -.42 * k);
        it.p = c; put9(add(it.top, y, -.13 * k), mul(x, .004), mul(y, .13 * k), [.32, .27, .28, .9], 8); put9(c, mul(x, .16 * k), mul(y, .17 * k), [...(it.em ? mix(col.tint, col.bloom, .12) : [.94, .92, .92]), 1], 2);
      }
      if (st.L < 1.6) { const k = 1 - smooth(1.15, 1.6, st.L), c = S.branches[0], p = S.at(c, Math.min(1, st.L)), z = (.05 + .1 * Math.min(1, st.L)) * k; for (const s of [-1, 1]) { const x = norm([Math.cos(st.yaw + .5) * s, .55, -Math.sin(st.yaw + .5) * s]); put9(add(p, x, z * .9), mul(norm(cross(x, [0, 0, 1])), z * .62), mul(x, z), [...mix(col.tint, col.bloom, .25), 1], 3); } }
      for (const f of st.fall) { const a = clamp((st.t - f.t) / f.d); if (a <= 0 || a >= 1) continue; const y = f.p[1] * (1 - a * a * .35 - a * .65), w = Math.sin(a * 7 + f.k) * .22; const p = [f.p[0] + f.x * a + w, Math.max(.02, y), f.p[2] + f.z * a + w * .5], r = f.k + a * 9, x = norm([Math.cos(r), Math.sin(r * .7), Math.sin(r)]), q = norm(cross(x, [.2, 1, .3])); put9(p, mul(x, .034), mul(q, .042), [...mix(col.tint, col.bloom, .12), 1 - smooth(.85, 1, a)], 3, 1); }
      for (const d of st.rain) { const a = (st.t - d.t) / .62; if (a <= 0 || a >= 1) continue; put9([d.x, d.y * (1 - a), d.z], mul(cam.s, .0055), [0, .085, 0], [.5, .74, .95, .85 * smooth(0, .15, a)], 8, 1); }
      if (o.length) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindBuffer(gl.ARRAY_BUFFER, buf.move); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o), gl.DYNAMIC_DRAW); bits(buf.move, o.length / 15); gl.depthMask(true); gl.disable(gl.BLEND); }
      st.dirty = false;
    }

    /* ---- Nhịp vẽ: đứng yên thì 30 hình mỗi giây, đang chạm thì hết mức, khuất màn hình thì dừng ---- */
    let raf = 0, on = false, last = 0, slow = 0, seen = 0, hold = false;
    function step(dt) {
      st.t += dt; st.shake *= Math.exp(-dt * 3.2); if (st.shake < .004) st.shake = 0;
      const d = st.goal - st.L; st.L += Math.abs(d) < .002 ? d : d * (1 - Math.exp(-dt * (st.grow ? 1.9 : 9))); if (Math.abs(st.goal - st.L) < .01) st.grow = 0;
      st.pop = 1; if (!hold && st.spin) { st.yaw += st.spin * dt; st.spin *= Math.exp(-dt * 2.6); if (Math.abs(st.spin) < .01) st.spin = 0; }
      if (!hold && !st.spin && !cfg.calm) st.yaw += Math.cos(st.t * .16) * .022 * dt; // cây khẽ xoay
      st.dry += ((cfg.thirsty ? 1 : 0) - st.dry) * (1 - Math.exp(-dt * 2));
      if (st.fall.length && st.t - st.fall[0].t > 6) st.fall.length = 0; if (st.rain.length && st.t - st.rain.at(-1).t > 1) st.rain.length = 0;
    }
    const busy = () => hold || st.spin || st.shake || st.fall.length || st.rain.length || Math.abs(st.goal - st.L) > .002;
    function tick(now) {
      raf = requestAnimationFrame(tick); const gap = now - last, want = busy() ? 0 : cfg.lite ? 45 : 30; if (gap < want - 3) return;
      if (cfg.calm && !busy() && !st.dirty) return;
      if (gap < 200 && busy()) { slow += gap > 27 ? 1 : 0; if (++seen >= 40) { if (slow > 16 && st.scale > .5) { st.scale -= .17; size(); } seen = slow = 0; } } // máy yếu: giảm độ nét dần cho tới khi mượt
      last = now; step(Math.min(.05, gap / 1000)); draw();
    }
    function size() { const r = canvas.getBoundingClientRect(), k = Math.min(cfg?.lite ? 1.25 : 2, devicePixelRatio || 1) * st.scale, w = Math.max(2, Math.round(r.width * k)), h = Math.max(2, Math.round(r.height * k)); if (!r.width || (w === canvas.width && h === canvas.height)) return; canvas.width = w; canvas.height = h; if (col) { st.dirty = true; if (!still) draw(); } }

    /* ---- Chạm ---- */
    if (!still) {
      let x0 = 0, y0 = 0, xl = 0, yl = 0, tl = 0, moved = 0, id = null;
      canvas.addEventListener("pointerdown", (e) => { if (id != null) return; id = e.pointerId; x0 = xl = e.clientX; y0 = yl = e.clientY; tl = e.timeStamp; moved = 0; st.spin = 0; hold = true; });
      canvas.addEventListener("pointermove", (e) => {
        if (e.pointerId !== id) return; const dx = e.clientX - xl, dy = e.clientY - yl, dt = Math.max(1, e.timeStamp - tl); moved = Math.max(moved, Math.hypot(e.clientX - x0, e.clientY - y0)); if (moved < 6) return;
        if (!canvas.hasPointerCapture(id)) { try { canvas.setPointerCapture(id); } catch {} }
        const w = canvas.clientWidth || 1; st.yaw -= dx / w * 3.4; st.pitch = clamp(st.pitch + dy / w * 1.1, -.09, .62); st.spin = .7 * st.spin + .3 * (-dx / w * 3.4 / dt * 1000); xl = e.clientX; yl = e.clientY; tl = e.timeStamp; st.dirty = true; onMove?.();
      });
      const end = (e) => {
        if (e.pointerId !== id) return; id = null; hold = false; st.spin = clamp(e.timeStamp - tl > 90 ? 0 : st.spin, -5, 5); if (e.type !== "pointerup" || moved >= 6) return;
        const r = canvas.getBoundingClientRect(), hit = pick(e.clientX - r.left, e.clientY - r.top, r); hit ? onPick?.(hit) : onTap?.();
      };
      canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);
      canvas.addEventListener("keydown", (e) => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); st.spin = k * 1.6; st.dirty = true; } });
      canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); cancelAnimationFrame(raf); on = false; });
      canvas.addEventListener("webglcontextrestored", () => { build(); place(); api.start(); });
    }
    function pick(x, y, r) {
      if (!vp) return null; let best = null, score = 34;
      for (const it of st.items) { const s = toScreen(it.p), d = Math.hypot((s[0] * .5 + .5) * r.width - x, (.5 - s[1] * .5) * r.height - y); if (d > 30) continue; const back = it.d && dot(it.d, norm(add(cam.eye, it.p, -1))) < 0 ? 16 : 0, v = d + back + (s[2] - Math.hypot(...cam.eye)) * 5 - (it.type === "entry" ? 0 : 7); if (v < score) { score = v; best = it; } }
      return best;
    }

    build();
    const api = {
      /* { L, sky, dark, tint, bloom, entries, fruits, notes, focus, thirsty, calm, lite, grow } */
      set(next) {
        const first = !cfg, key = [next.L, next.focus, next.tint, next.bloom, next.sky, next.dark, next.entries.length, next.entries.at(-1)?.id, next.fruits.length, next.notes.map((n) => n.id)].join(); cfg = next; col = colours(); st.goal = next.L;
        if (first || next.grow) { st.L = next.grow && !next.calm ? Math.max(.2, next.L - 1.5) : next.L; st.grow = next.grow ? 1 : 0; st.dry = next.thirsty ? 1 : 0; st.pop = 1; }
        if (next.calm) st.L = next.L; if (key !== st.key) { st.key = key; place(); } st.dirty = true;
      },
      start() { if (on || !cfg) return; on = true; last = performance.now() - 30; size(); raf = requestAnimationFrame(tick); },
      stop() { on = false; cancelAnimationFrame(raf); },
      size, draw: () => { step(0); draw(); },
      shake() { if (cfg.calm) return; st.shake = 1; const r = Math.random, a = slots.ok; for (let i = 0; i < 7 && a.length; i++) { const p = a[Math.floor(r() * a.length)][0]; st.fall.push({ p, t: st.t + r() * .5, d: 2.4 + r() * 1.6, x: r() - .5, z: r() - .5, k: r() * 6 }); } st.fall.sort((x, y) => x.t - y.t); },
      rain() { if (cfg.calm) return; const r = Math.random, [m, w] = middle(st.L), top = sizeAt(st.L)[0] + .9; for (let i = 0; i < 90; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * w * 1.05; st.rain.push({ x: Math.cos(a) * q, z: Math.sin(a) * q, y: top + r() * .4, t: st.t + r() * 1.3 }); } st.rain.sort((x, y) => x.t - y.t); setTimeout(() => { st.shake = Math.max(st.shake, .16); }, 700); },
      free() { api.stop(); gl.getExtension("WEBGL_lose_context")?.loseContext(); },
      state: st,
    };
    return api;
  };
})();
/* Ảnh tĩnh của cây, dùng cho "Tạo ảnh" */
function treeShot(cfg, w, h) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const t = Cay3D(c, { still: true }); if (!t) return null;
  t.set({ ...cfg, calm: true, shot: true, focus: null }); t.state.yaw = .5; t.draw(); return { canvas: c, free: t.free };
}
