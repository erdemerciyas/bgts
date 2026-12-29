import { makeHost } from './host.js';
import * as T from './vendor/three.module.js';
const pi = Math.PI;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
export function machine(button) {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-4.35, 4.35, 4.05, -4.05, 0.1, 50);
  cam.position.set(0, 1.95, 15);
  cam.lookAt(0, 0, 0);
  const rig = new T.Group();
  scene.add(rig);
  rig.scale.setScalar(0.78);
  rig.position.set(-1.4, -0.64, 0);
  renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio, 1.5), 2));
  button.append(renderer.domElement);
  const resize = () => {
    if (button.clientWidth) renderer.setSize(button.clientWidth, button.clientHeight, false);
  };
  new ResizeObserver(resize).observe(button);
  resize();
  const lit = (color, metalness = 0.16, roughness = 0.27) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const flat = (color) => new T.MeshBasicMaterial({ color });
  const mesh = (geo, mat, x = 0, y = 0, z = 0, parent = rig) => {
    const o = new T.Mesh(geo, mat);
    parent.add(o);
    o.position.set(x, y, z);
    return o;
  };
  const navy = lit(0x051640),
    blue = lit(0x0875d4),
    aqua = flat(0x4ceaff),
    gold = lit(0xffae20, 0.28, 0.24),
    white = flat(0xffffdf);
  scene.add(new T.HemisphereLight(0xeafaff, 0x829fff, 1.48));
  function light(c, i, x, y, z) {
    const l = new T.DirectionalLight(c, i);
    l.position.set(x, y, z);
    scene.add(l);
  }
  light(0xfff4de, 2.35, -4, 7, 4);
  light(0x29d6ff, 3.7, 4, 4, -3);
  light(0x4d9fff, 1.1, -4, -2, 2);
  const cy = 0.51,
    R = 2.33;
  function ring(r, t, material, z = 0) {
    return mesh(new T.TorusGeometry(r, t, 12, 112), material, 0, cy, z);
  }
  function base(top, bot, h, y, m) {
    return mesh(new T.CylinderGeometry(top, bot, h, 96), m, 0, y);
  }
  function lip(r, t, y, m) {
    const o = mesh(new T.TorusGeometry(r, t, 12, 96), m, 0, y);
    o.rotation.x = pi / 2;
  }
  // Foot and lacquered console
  base(1.98, 1.96, 0.19, -2.79, navy);
  lip(1.92, 0.085, -2.86, blue);
  lip(1.99, 0.027, -2.75, aqua);
  base(1.68, 2.01, 0.86, -2.28, blue);
  base(1.7, 1.965, 0.68, -2.29, navy);
  lip(1.966, 0.04, -2.62, blue);
  lip(1.72, 0.036, -1.99, aqua);
  base(1.45, 1.72, 0.24, -1.77, blue);
  lip(1.47, 0.08, -1.67, gold);
  base(1.23, 1.38, 0.37, -1.5, navy);
  lip(1.23, 0.05, -1.32, aqua);
  const logo = new T.TextureLoader().load('./logo-beyaz.png');
  logo.colorSpace = T.SRGBColorSpace;
  mesh(
    new T.CylinderGeometry(1.779, 1.957, 0.45, 40, 1, true, -0.3, 0.6),
    new T.MeshBasicMaterial({ map: logo, transparent: true }),
    0,
    -2.27,
    0,
  );
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const a = side * (0.54 + i * 0.19);
      const x = Math.sin(a) * 1.85,
        z = Math.cos(a) * 1.85;
      mesh(new T.SphereGeometry(0.077, 16, 12), gold, x, -2.27, z);
      mesh(new T.SphereGeometry(0.055, 14, 12), white, x * 1.021, -2.255, z * 1.021);
    }
  }
  const pivot = new T.Group();
  rig.add(pivot);
  pivot.position.set(2, -1.97, 0.15);
  pivot.rotation.z = -0.6;
  mesh(new T.CylinderGeometry(0.078, 0.098, 1.52, 18), gold, 0, 0.68, 0, pivot);
  mesh(new T.CylinderGeometry(0.21, 0.21, 0.35, 24), blue, 0, 0.04, 0, pivot);
  mesh(new T.SphereGeometry(0.32, 32, 22), lit(0xff354d, 0.08, 0.19), 0, 1.5, 0, pivot);
  ring(2.45, 0.16, navy, -0.18);
  ring(2.57, 0.054, blue, -0.06);
  ring(2.54, 0.026, aqua, 0.032);
  ring(2.395, 0.115, blue, 0.015);
  ring(2.3, 0.046, gold, 0.09);
  const bulb = new T.SphereGeometry(0.053, 12, 10);
  for (let i = 0; i < 52; i++) {
    const a = (i * 2 * pi) / 52;
    mesh(bulb, white, 2.42 * Math.cos(a), cy + 2.42 * Math.sin(a), 0.132);
  }
  const shell = new T.SphereGeometry(R, 80, 56);
  // A tinted back wall and Fresnel highlights leave the numbers readable.
  mesh(
    shell,
    new T.MeshPhongMaterial({ color: 0x0a66b4, side: T.BackSide, shininess: 12 }),
    0,
    cy,
    0,
  );
  const vertexShader =
    'varying vec3 N;varying vec3 P; void main(){N=normalize(normalMatrix*normal);P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
  const glass = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader,
    fragmentShader: `
 varying vec3 N;
 void main(){
 vec3 n=normalize(N);
 float rim=pow(1.-max(n.z,0.),2.5);
 float spot=smoothstep(.965,.993,dot(n,normalize(vec3(-.68,.64,.45))));
 float arc=smoothstep(.74,.8,n.y)*smoothstep(.32,.41,n.z)*(1.-smoothstep(.48,.52,n.z));
 float stripe=1.-smoothstep(.02,.045,abs(n.z-.34));
 float gleam=spot*.38+arc*.66+stripe*clamp(n.y*1.6+.02,0.,1.)*.76;
 gl_FragColor=vec4(mix(vec3(.22,.86,1.),vec3(.96,1.,1.),clamp(gleam*2.+rim*.36,0.,1.)),clamp(.02+rim*1.28+gleam,0.,1.));
 }`,
  });
  mesh(shell, glass, 0, cy, 0);
  const colors = ['#00bafa', '#ff4061', '#ffc319', '#96db25', '#925aff', '#04d4b1', '#ff8225'];
  const shape = new T.SphereGeometry(1, 38, 26);
  function ball(n, color, r, parent, tilt) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 160;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 160, 160);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#081a42';
    ctx.font = '900 ' + (n > 9 ? 96 : 116) + 'px Arial';
    ctx.fillText(n, 80, 85);
    const texture = new T.CanvasTexture(cv);
    texture.minFilter = T.LinearMipmapNearestFilter;
    const m = new T.ShaderMaterial({
      uniforms: { tone: { value: new T.Color(color) }, label: { value: texture } },
      vertexShader,
      fragmentShader: `
 uniform vec3 tone;uniform sampler2D label; varying vec3 N; varying vec3 P;
 void main(){
 vec3 n=normalize(N);float d=length(P.xy);
 vec3 c=tone;
 if(P.z>0.&&d<.61){c=d<.56?pow(texture2D(label,P.xy/1.12+.5).rgb,vec3(2.2)):d<.59?tone:vec3(1.);}
 float diffuse=clamp(dot(n,normalize(vec3(-.39,.72,.7)))*.72+.53,.09,1.08);
 vec3 rgb=c*diffuse;
 rgb+=vec3(.02,.23,.41)*pow(1.-clamp(n.z,0.,1.),3.8);
 rgb+=vec3(.82,.96,1.)*pow(max(0.,dot(n,normalize(vec3(-.42,.68,.65)))),80.);
 rgb+=vec3(.16,.28,.31)*pow(max(0.,dot(n,normalize(vec3(.35,-.95,.01)))),20.);
 gl_FragColor=vec4(rgb,1.);
 #include <colorspace_fragment>
 }`,
    });
    const o = mesh(shape, m, 0, 0, 0, parent);
    o.scale.setScalar(r);
    o.rotation.set(-0.13, 0, tilt);
    return o;
  }
  const balls = [],
    r = 0.455;
  const nums = [
    13, 26, 54, 72, 10, 39, 62, 29, 81, 37, 45, 22, 51, 88, 4, 15, 63, 9, 70, 18, 32, 75, 48, 24, 1,
    67, 58, 6, 35, 90, 11, 59, 23, 17, 2, 27,
  ];
  let seed = 18;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (const [i, n] of nums.entries()) {
    const o = ball(n, colors[(i * 5) % 7], r, rig, (rand() - 0.5) * 1.36);
    o.position.set((rand() - 0.5) * 2, (rand() - 0.5) * 2, (rand() - 0.5) * 2);
    balls.push({ n, o, p: o.position.clone(), v: new T.Vector3() });
  }
  const delta = new T.Vector3(),
    dv = new T.Vector3();
  function simulate(dt, air) {
    for (const { p, v } of balls) {
      v.y -= dt * 5;
      if (air) {
        v.x += dt * air * (p.y * 2 + 1.7);
        v.y += dt * air * (3 - 2 * p.x);
        v.z += dt * air * (p.x + 1);
      }
      v.clampLength(0, 7);
      p.addScaledVector(v, dt);
    }
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < balls.length; i++) {
        const { p, v } = balls[i];
        for (let j = 0; j < i; j++) {
          const b = balls[j];
          delta.subVectors(p, b.p);
          const dist = delta.length();
          if (dist >= r * 2 || !dist) continue;
          delta.divideScalar(dist);
          const f = (2 * r - dist) * 0.505;
          p.addScaledVector(delta, f);
          b.p.addScaledVector(delta, -f);
          const speed = dv.subVectors(v, b.v).dot(delta);
          if (speed < 0) {
            v.addScaledVector(delta, -0.79 * speed);
            b.v.addScaledVector(delta, 0.79 * speed);
          }
        }
        if (p.length() > R - r - 0.03) {
          delta.copy(p).normalize();
          p.copy(delta).multiplyScalar(R - r - 0.03);
          v.addScaledVector(delta, -1.66 * Math.max(0, v.dot(delta)));
        }
      }
    }
  }
  for (let i = 0; i < 115; i++) simulate(0.015, 0);

  const presenter = makeHost(scene, pivot, ball);
  const floaters = [
    [-3.34, -1.98, 1.83, 0.52, 8, 2, 0.26],
    [-2.97, 2.15, 0.62, 0.395, 16, 4, 0.33],
    [-1.42, 2.67, 0.64, 0.48, 7, 3, -0.21],
    [-0.45, -2.77, 2.04, 0.355, 3, 5, -0.32],
  ].map(([x, y, z, r, n, c, a]) => {
    const b = ball(n, colors[c], r, scene, a);
    b.position.set(x, y, z);
    return { b, y, n };
  });
  const pieces = [];
  for (let i = 0; i < 56; i++) {
    const a = (i * 2 * pi) / 56,
      d = 2.87 + rand() * 1.39;
    const x = Math.cos(a) * d,
      y = Math.sin(a) * d;
    if (Math.abs(y) > 3.6 || Math.abs(x) > 4.15 || (x > 0 && x < 3.43 && y > -0.3)) continue;
    const piece = mesh(
      new T.BoxGeometry(0.046 + rand() * 0.048, 0.11 + rand() * 0.11, 0.022),
      flat(colors[i % 7]),
      x,
      y,
      -0.5,
      scene,
    );
    piece.rotation.z = rand() * pi;
    pieces.push({ piece, y });
  }
  let tx = 0,
    ty = 0,
    boost = 0,
    last = 0;
  const spin = () => {
    if (reduce.matches) return;
    boost = 1;
    for (const { v } of balls) v.set(rand() * 5 - 2.5, rand() * 5 + 2, rand() * 5 - 2.5);
  };
  button.onpointermove = (e) => {
    const box = button.getBoundingClientRect();
    tx = (e.clientX - box.left) / box.width - 0.5;
    ty = (e.clientY - box.top) / box.height - 0.5;
  };
  button.onpointerleave = () => {
    tx = ty = 0;
  };
  button.onclick = () => {
    spin();
    presenter.mix();
  };
  let alive = true;
  document.addEventListener('visibilitychange', () => {
    alive = !document.hidden;
  });
  renderer.setAnimationLoop((time) => {
    if (!alive || !button.clientWidth || time - last < (reduce.matches ? 100 : boost > 0 ? 16 : 32))
      return;
    const dt = Math.min(0.045, (time - last) * 0.001);
    last = time;
    const t = reduce.matches ? 0 : time * 0.001;
    rig.rotation.y +=
      ((reduce.matches ? 0 : tx * 0.36 + Math.sin(t * 0.7) * 0.055) - rig.rotation.y) * 0.06;
    rig.rotation.x += ((reduce.matches ? 0 : ty * 0.12) - rig.rotation.x) * 0.06;
    presenter.step(time, t, reduce.matches ? 0 : tx, reduce.matches ? 0 : ty, !reduce.matches);
    if (!reduce.matches && boost > 0) {
      for (let i = 0; i < 4; i++) simulate(dt / 4, boost > 0.8 ? 4 : 0);
    }
    boost = Math.max(0, boost - dt * 0.26);
    for (const { p, o } of balls) {
      o.position.copy(p);
      o.position.y += cy;
    }
    for (const [i, { b, y }] of floaters.entries())
      b.position.y = y + 0.093 * Math.sin(t * 1.46 + i * 1.76);
    for (const [i, { piece, y }] of pieces.entries()) {
      piece.position.y = y + 0.11 * Math.sin(t + i);
      piece.rotation.y = t * 0.9 + i;
    }
    renderer.render(scene, cam);
  });
  return {
    show(n, animate = false) {
      presenter.setNumber(n, animate);
      for (const item of balls) item.o.visible = n !== item.n;
      for (const item of floaters) item.b.visible = n !== item.n;
      if (animate) spin();
    },
    cheer: presenter.cheer,
    speaking: presenter.speaking,
  };
}
