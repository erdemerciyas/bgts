import * as T from './vendor/three.module.js';

const V = (...a) => new T.Vector3(...a);
const up = V(0, 1, 0),
  pi = Math.PI;

const ease = (a, b, t) => T.MathUtils.smootherstep(t, a, b);
const marble = new T.SphereGeometry(1, 32, 22);

function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
function mesh(parent, geometry, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geometry, m);
  parent.add(o);
  o.position.set(x, y, z);
  return o;
}
function oval(p, m, x, y, z, w, h, d) {
  const o = mesh(p, marble, m, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
function curve(p, m, r, ...coords) {
  const line = new T.CatmullRomCurve3(coords.map((a) => V(...a)));
  const g = new T.TubeGeometry(line, 16, r, 8, false);
  return mesh(p, g, m);
}
// Rotational profiles give the cap, jaw and shirt their own silhouettes.
function profile(p, m, points, depth = 1) {
  const path = new T.SplineCurve(points.map(([x, y]) => new T.Vector2(x, y)));
  const obj = mesh(p, new T.LatheGeometry(path.getPoints(32), 48), m);
  obj.scale.z = depth;
  return obj;
}
function finish(color, shine = 0.08) {
  return new T.ShaderMaterial({
    uniforms: { tint: { value: new T.Color(color) }, shine: { value: shine } },
    vertexShader: `varying vec3 norm;
 void main(){norm=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform vec3 tint;uniform float shine; varying vec3 norm;
 void main(){
 vec3 n=normalize(norm), light=normalize(vec3(-.52,.75,.78));
 float k=smoothstep(-.77,.94,dot(n,light));
 vec3 base=tint*mix(vec3(.42,.29,.36),vec3(1.13,1.08,1.08),k);
 float rim=pow(max(0.,1.-max(n.z,0.)),3.);
 base+=vec3(.16,.57,.85)*rim*smoothstep(-.55,.85,n.x+n.y*.4);
 base+=vec3(.98,.93,.88)*shine*pow(max(dot(n,normalize(vec3(-.4,.57,1.))),0.),22.);
 gl_FragColor=vec4(base,1.);
 #include <colorspace_fragment>
 }`,
  });
}
function badge(p, x, y, z, s, mat) {
  const pin = group(p, x, y, z);
  pin.scale.setScalar(s);
  const path = new T.Shape();
  path.moveTo(-1, 1);
  path.lineTo(-0.46, 1);
  path.lineTo(-0.46, 0);
  path.lineTo(0, 0);
  path.lineTo(0, -1);
  path.lineTo(-1, -1);
  path.closePath();
  const shape = new T.ExtrudeGeometry(path, { depth: 0.08, bevelEnabled: false });
  mesh(pin, shape, mat);
  mesh(pin, shape, mat).rotation.z = pi;
  return pin;
}

export function makeHost(scene, lever, ball) {
  const skin = finish(0xffb279, 0.038),
    ear = finish(0xe67954),
    rose = finish(0xff926e, 0.01);
  const hair = finish(0x291b32, 0.035),
    brow = finish(0x301a23, 0),
    shirt = finish(0x1255ba),
    trim = finish(0x0b317d);
  const hat = finish(0x008cdb),
    cyan = finish(0x4be0ff),
    pants = finish(0x142757, 0.022);
  const white = finish(0xfffffa),
    milk = new T.MeshBasicMaterial({ color: 0xffffff }),
    black = finish(0x100b1c, 0.02);
  const iris = finish(0x593226, 0.04),
    mouth = finish(0x54172c, 0),
    tongue = finish(0xfb6878),
    shoe = finish(0x1b78dc);
  const root = group(scene, 1.86, 0, -0.18);
  const body = group(root),
    head = group(body, 0, 1.57, 0);
  // Trainers, soles and laces.
  for (const side of [-1, 1]) {
    const leg = group(root, side * 0.415, -2.03, 0);
    leg.rotation.z = side * 0.09;
    oval(leg, pants, 0, 0.02, 0, 0.385, 0.91, 0.41);
    const foot = group(root, side * 0.51, -2.78, 0.13);
    foot.rotation.y = side * 0.24;
    oval(foot, white, 0, -0.08, 0.12, 0.49, 0.185, 0.77);
    oval(foot, shoe, 0, 0.035, 0.11, 0.48, 0.266, 0.72);
    oval(foot, white, 0, 0.01, 0.52, 0.44, 0.2, 0.36);
    for (const z of [0.22, 0.37])
      curve(foot, white, 0.034, [-0.2, 0.23, z], [0, 0.295, z], [0.2, 0.23, z]);
  }
  oval(root, pants, 0, -1.39, -0.02, 0.826, 0.46, 0.615);
  profile(
    body,
    shirt,
    [
      [0, -1.48],
      [0.77, -1.46],
      [0.854, -1.3],
      [0.79, -0.67],
      [0.873, 0.03],
      [0.74, 0.275],
      [0.3, 0.42],
      [0, 0.4],
    ],
    0.76,
  );
  oval(body, trim, 0, -1.405, 0, 0.855, 0.094, 0.658);
  oval(body, skin, 0, 0.453, 0, 0.39, 0.455, 0.397);
  for (const side of [-1, 1]) {
    const collar = oval(body, trim, side * 0.27, 0.273, 0.406, 0.18, 0.39, 0.188);
    collar.rotation.z = side * -0.88;
    curve(
      body,
      cyan,
      0.018,
      [side * 0.055, 0.097, 0.586],
      [side * 0.275, 0.296, 0.613],
      [side * 0.505, 0.424, 0.36],
    );
  }
  for (const y of [-0.1, -0.3]) oval(body, white, 0, y, 0.661, 0.038, 0.038, 0.028);
  badge(body, 0.395, -0.2, 0.584, 0.137, cyan).rotation.y = 0.35;
  // Rounded cheeks and a navy undercut beneath the baseball cap.
  profile(
    head,
    skin,
    [
      [0, -1.065],
      [0.38, -1.023],
      [0.77, -0.87],
      [1.013, -0.615],
      [1.125, -0.26],
      [1.13, 0.33],
      [1.02, 0.68],
      [0.69, 0.98],
      [0, 1.09],
    ],
    0.867,
  );
  oval(head, hair, 0, 0.266, -0.31, 1.18, 1.04, 0.895);
  const eyes = [];
  for (const s of [-1, 1]) {
    oval(head, skin, 1.112 * s, -0.087, 0.008, 0.262, 0.316, 0.244);
    oval(head, ear, 1.185 * s, -0.103, 0.21, 0.111, 0.166, 0.042);
    oval(head, hair, s * 1.035, 0.265, 0.36, 0.133, 0.416, 0.159).rotation.z = s * -0.072;
    const eye = group(head, s * 0.451, -0.044, 0.898);
    eye.rotation.y = s * 0.29;
    oval(eye, white, 0, 0, 0, 0.223, 0.278, 0.114);
    oval(eye, iris, -s * 0.015, -0.016, 0.067, 0.169, 0.219, 0.105);
    oval(eye, black, -s * 0.013, 0.018, 0.111, 0.133, 0.17, 0.078);
    oval(eye, milk, -0.05, 0.103, 0.18, 0.046, 0.052, 0.023);
    oval(eye, milk, 0.058, -0.057, 0.187, 0.02, 0.02, 0.012);
    eyes.push(eye);
    const arch = curve(
      head,
      brow,
      0.056,
      [s * 0.23, 0.349, 0.965],
      [s * 0.405, 0.418, 0.913],
      [s * 0.57, 0.402, 0.853],
      [s * 0.693, 0.335, 0.783],
    );
    arch.rotation.z = s * 0.018;
    oval(head, rose, s * 0.74, -0.363, 0.716, 0.162, 0.088, 0.033).rotation.y = s * 0.69;
  }
  oval(head, skin, 0, -0.279, 0.972, 0.154, 0.124, 0.147);
  const smile = group(head, 0, -0.563, 0.88);
  smile.rotation.x = 0.36;

  function smileLayer(mat, width, top, depth, inset) {
    const path = new T.Shape();
    path.moveTo(-width, top);
    path.quadraticCurveTo(0, top - 0.069, width, top);
    path.bezierCurveTo(width * 0.54, depth, -width * 0.54, depth, -width, top);
    const geo = new T.ShapeGeometry(path, 24);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, inset - pos.getX(i) ** 2 * 0.28);
    mesh(smile, geo, mat);
  }
  smileLayer(mouth, 0.427, 0.138, -0.301, 0.056);
  smileLayer(milk, 0.368, 0.114, -0.059, 0.069);
  oval(smile, tongue, 0, -0.123, 0.063, 0.155, 0.048, 0.018);
  // Sculpted locks and a stitched two-tone peak.
  for (let i = -2; i <= 2; i++) {
    const lock = oval(
      head,
      hair,
      i * 0.377,
      0.641 + Math.abs(i) * 0.034,
      0.87 - 0.081 * i * i,
      0.341,
      0.204,
      0.19,
    );
    lock.rotation.z = 0.34 - i * 0.16;
  }
  const cap = group(head, 0, 0.641, -0.018);
  cap.rotation.z = 0.044;
  profile(
    cap,
    hat,
    [
      [0, -0.01],
      [1.233, -0.015],
      [1.25, 0.19],
      [1.08, 0.613],
      [0.687, 0.911],
      [0.18, 1.04],
      [0, 1.052],
    ],
    0.91,
  );
  oval(cap, trim, 0, 0.01, 0, 1.287, 0.098, 1.187);
  oval(cap, hat, 0, 0.075, 0.78, 1.276, 0.095, 1.026).rotation.x = -0.04;
  oval(cap, trim, 0, 1.057, 0, 0.135, 0.069, 0.125);
  for (const s of [-1, 1])
    curve(
      cap,
      shirt,
      0.016,
      [s * 0.685, 0.118, 0.96],
      [s * 0.594, 0.546, 0.849],
      [s * 0.394, 0.868, 0.591],
      [s * 0.055, 1.055, 0.087],
    );
  badge(cap, 0, 0.473, 1.033, 0.235, milk).rotation.x = -0.355;

  // Each wrist has a target. Solve a two-bone arm and keep the elbow outside the torso.
  function arm(s) {
    const upper = group(scene),
      lower = group(scene),
      hand = group(scene);
    oval(upper, shirt, 0, 0.352, 0, 0.336, 0.62, 0.357);
    oval(upper, trim, 0, 0.686, 0, 0.32, 0.119, 0.34);
    oval(upper, cyan, 0, 0.666, 0, 0.326, 0.043, 0.35);
    oval(upper, skin, 0, 0.888, 0, 0.222, 0.328, 0.23);
    oval(lower, skin, 0, 0.463, 0, 0.226, 0.669, 0.227);
    oval(lower, trim, 0, 0.845, 0, 0.226, 0.16, 0.231);
    oval(lower, cyan, 0, 0.85, 0, 0.235, 0.078, 0.237);
    oval(hand, skin, 0, 0, 0, 0.31, 0.196, 0.254);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.131;
      oval(hand, skin, x, 0.06, 0.163, 0.084, 0.128 + 0.026 * Math.cos(x * 10), 0.132);
    }
    oval(hand, skin, -s * 0.225, 0.116, -0.065, 0.13, 0.204, 0.135).rotation.z = 0.39 * s;
    const shoulder = V(),
      axis = V(),
      pole = V(),
      joint = V(),
      dir = V();
    function link(part, start, end) {
      dir.subVectors(end, start);
      part.position.copy(start);
      part.scale.y = dir.length();
      part.quaternion.setFromUnitVectors(up, dir.normalize());
    }
    return (target, tilt) => {
      shoulder.set(s * 0.704, 0.082, 0.005);
      body.localToWorld(shoulder);
      axis.subVectors(target, shoulder);
      const distance = axis.length();
      axis.normalize();
      pole.set(s * 0.78, -1, -0.36);
      pole.addScaledVector(axis, -axis.dot(pole)).normalize();
      joint
        .lerpVectors(shoulder, target, 0.5)
        .addScaledVector(pole, Math.sqrt(Math.max(0.008, 0.835 ** 2 - distance ** 2 / 4)));
      link(upper, shoulder, joint);
      link(lower, joint, target);
      hand.position.copy(target);
      hand.rotation.z = tilt;
    };
  }
  const pull = arm(-1),
    wave = arm(1),
    knob = V(),
    gift = V(),
    wrist = V(),
    other = V();
  const screenBall = ball(1, '#ffcc15', 0.62, scene, 0);
  screenBall.visible = false;
  const label = screenBall.material.uniforms.label.value;
  let number = 0,
    started = -10000,
    won = -10000;
  function setNumber(n, animate) {
    number = n || 0;
    started = animate ? performance.now() : -10000;
    if (!number) return;
    const ctx = label.image.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 160, 160);
    ctx.fillStyle = '#081a42';
    ctx.font = '900 ' + (number > 9 ? 104 : 116) + 'px Arial';
    ctx.fillText(number, 80, 85);
    label.needsUpdate = true;
  }
  let talking = false;
  function step(now, t, lookX, lookY, motion) {
    const elapsed = motion ? (now - started) / 1000 : 100;
    const press = ease(0, 0.32, elapsed) - ease(0.34, 0.73, elapsed);
    const lift = number ? ease(0.43, 1.11, elapsed) : 0;
    const upBeat = motion ? Math.max(0, 1 - (now - won) / 2600) : 0;
    const cheering = Math.min(1, upBeat * 5);
    const tilt = Math.sin(t * 1.7),
      breath = tilt * 0.031;
    const glance = press + 0.35 * Math.sin(pi * lift);
    root.position.y = Math.abs(Math.sin(t * 8)) * 0.21 * cheering;
    body.position.y = breath - press * 0.095;
    body.rotation.z = 0.057 + 0.029 * Math.sin(t * 1.4) + press * 0.091;
    head.rotation.y = -0.22 + lookX * 0.37 - 0.32 * glance + 0.08 * Math.sin(t * 0.92);
    head.rotation.x = -0.115 + lookY * 0.18 + 0.325 * glance + 0.042 * Math.cos(t * 1.92);
    head.rotation.z = -0.08 + 0.034 * Math.cos(t * 1.18) - cheering * 0.12;
    const blink = motion ? Math.pow(Math.max(0, Math.cos(t * 1.64 - 1.83)), 125) : 0;
    eyes.forEach((eye) => (eye.scale.y = 1 - 0.957 * blink));
    // Konuşma motorunun başlangıç ve bitiş olayları arasında çene ve baş hareketi.
    const talk = motion && talking;
    const jaw = 0.48 + 0.32 * Math.sin(t * 26) + 0.18 * Math.sin(t * 41);
    smile.scale.y = talk ? 0.46 + jaw : 0.94 + 0.16 * lift + 0.04 * tilt + 0.22 * cheering;
    smile.scale.x = talk ? 0.98 - jaw * 0.17 : 1;
    if (talk) head.rotation.x += 0.045 * Math.sin(t * 10);
    lever.rotation.z = -0.61 - 0.55 * press;
    knob.set(0, 1.5, 0);
    lever.localToWorld(knob);
    knob.y += 0.17;
    knob.z += 0.155;
    gift.set(0.068, 1.044 + breath + root.position.y, 1.24);
    wrist.lerpVectors(knob, gift, lift);
    wrist.y += 0.106 * Math.sin(pi * lift);
    wrist.x -= 0.609 * Math.sin(pi * lift);
    pull(wrist, 0.17 * (1 - lift));
    const hello = motion ? Math.pow(Math.max(0, Math.sin(t * 0.71 + 0.66)), 6) : 0;
    const raised = Math.max(hello, cheering);
    other.set(
      2.77 + 0.63 * raised + Math.sin(t * 10) * 0.203 * raised,
      -0.937 + 2.085 * raised + root.position.y,
      0.43 + raised * 0.36,
    );
    wave(other, -0.28 + raised * (0.36 + 0.44 * Math.sin(t * 10)));
    screenBall.visible = !!number && lift > 0.025;
    if (screenBall.visible) {
      const size = 0.649 * ease(0.01, 0.62, lift);
      screenBall.position.copy(wrist);
      screenBall.position.y += 0.14 + size + 0.54 * Math.sin(pi * lift);
      screenBall.position.z += 0.08;
      screenBall.rotation.z = (1 - lift) * pi * 2;
      screenBall.scale.setScalar(size);
    }
  }
  return {
    setNumber,
    speaking(value) {
      talking = value;
    },
    step,
    cheer() {
      won = performance.now();
    },
    mix() {
      started = performance.now();
    },
  };
}
