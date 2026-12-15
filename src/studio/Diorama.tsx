import { useEffect, useRef, useState } from 'react';
import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { parking } from './model';
import type { Box, Site, Sketch } from './model';
import { House } from '../engineering/House';
import { Minus, Plus, RotateCcw } from 'lucide-react';

const cedar = '#ab6941',
  dark = '#394338',
  oak = '#daac75',
  tile = '#fff2d8',
  glass = '#74938e',
  greens = ['#4c6d48', '#7b9959', '#8eaa6a', '#567747'];
function build(s: Site, a: Sketch, level: number) {
  const group = new T.Group();
  const batch = new Map<string, T.Matrix4[]>();
  const unit = new T.Object3D();
  function add(
    shape: string,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    h: number,
    rz = 0,
    ry = 0,
    rx = 0,
  ) {
    unit.position.set(x - s.width / 2, z, s.depth / 2 - y);
    unit.rotation.set(rx, ry, rz, 'YXZ');
    unit.scale.set(w, h, d);
    unit.updateMatrix();
    const key = shape + ' ' + color;
    if (!batch.has(key)) batch.set(key, []);
    batch.get(key)!.push(unit.matrix.clone());
  }
  function box(x: number, y: number, z: number, w: number, d: number, h: number, c: string) {
    add('cube', c, x + w / 2, y + d / 2, z + h / 2, w, d, h);
  }
  const W = s.width,
    D = s.depth;
  box(0, 0, -0.47, W, D, 0.43, '#cbab84');
  box(0, 0, -0.04, W, D, 0.07, '#bcc98e');
  box(-0.08, -0.87, -0.32, W + 0.16, 0.87, 0.32, '#ddcfbd');
  const home = s.id === 'home',
    high = level === 0 ? 1 : 2.72;
  const wall = ['#cb8053', '#ede4cb', '#91a48d'][a.paint];
  function palm(x: number, y: number, h: number) {
    add('stem', '#946e4a', x, y, h / 2, 0.21, 0.21, h);
    for (let i = 0; i < 13; i++) {
      const t = i * 2.399,
        sz = h * (0.29 + (i % 3) * 0.04);
      for (let j = 0; j < 3; j++) {
        const k = ((j + 0.5) * sz) / 3;
        add(
          'leaf',
          greens[(i + (j % 2)) % 4],
          x + Math.cos(t) * k,
          y + Math.sin(t) * k,
          h + (0.28 - j * 0.19 + (i % 3) * 0.1) * k,
          sz * 0.35,
          0.16 * sz,
          0.07,
          0.32 - j * 0.36 + (i % 3) * 0.1,
          t,
        );
      }
    }
  }
  function plant(x: number, y: number, r: number) {
    for (let i = 0; i < 5; i++) {
      const t = i * 2.4;
      add(
        'leaf',
        greens[i % 4],
        x + r * 0.45 * Math.cos(t),
        y + r * 0.45 * Math.sin(t),
        r * 0.56,
        r * 0.83,
        r * 0.4,
        r * 0.38,
        0.63,
        t,
      );
    }
  }
  for (const x of [0.58, W - 0.55]) {
    for (let y = 0.7; y < D - 1; y += 1.22) plant(x, y, 0.44 + Math.sin(x + y) * 0.11);
  }
  palm(W - 1.05, home ? 3.1 : 11.7, home ? 4 : 5.5);
  palm(0.92, D - 2.3, home ? 5 : 6.8);
  palm(W - 1, D - 1.1, 4.3);
  if (!home) {
    box(1, 0, 0.03, W - 2, s.revision === '00' ? (s.width === 8 ? 10 : 5.4) : 12.4, 0.035, '#ded4bf');
    for (const r of parking(s)) {
      box(r.x + 0.03, r.y, 0.069, r.w - 0.06, r.d, 0.03, '#b5bda3');
      for (const xx of [r.x + 0.47, r.x + 1.75]) box(xx, r.y, 0.1, 0.33, r.d, 0.015, tile);
      box(r.x + 0.15, r.y + r.d - 0.4, 0.1, r.w - 0.3, 0.22, 0.13, '#8d8b7a');
    }
    const front = s.revision === '00' ? (s.width === 8 ? 10 : 5.4) : 12.5;
    for (let y = 0.1; y < front - 0.4; y += 0.65) box(0.7, y, 0.1, 1.13, 0.57, 0.06, tile);
    if (s.revision === '00') box(1, front, 0.04, s.width === 8 ? 0.77 : 2.08, s.depth - front - 2, 0.06, tile);
  } else {
    for (let y = 0.1; y < s.ground[0].y - a.deck - 0.2; y += 0.7)
      box(W * 0.35, y, 0.04, 1.55, 0.58, 0.08, tile);
  }
  function panel(x: number, y: number, z: number, w: number, d: number, h: number) {
    box(x, y, z, w, d, h, wall);
    if (a.paint === 0)
      for (let t = 0.22; t < h - 0.02; t += 0.235)
        box(x - 0.003, y - 0.003, z + t, w + 0.006, d + 0.006, 0.009, '#ab6648');
  }
  function rail(x: number, y: number, z: number, d: number) {
    box(x, y, z + 0.94, 0.075, d, 0.075, cedar);
    for (let t = 0; t < d; t += 0.28) box(x, y + t, z, 0.035, 0.038, 0.95, dark);
  }
  function cover(x: number, y: number, z: number, w: number, d: number) {
    box(x - 0.32, y - 0.32, z, w + 0.64, d + 0.64, 0.105, cedar);
    box(x - 0.38, y - 0.38, z + 0.105, w + 0.76, d + 0.76, 0.12, '#646d60');
    for (let k = 0; k < w + 0.72; k += 0.34)
      box(x + k - 0.36, y - 0.36, z + 0.22, 0.03, d + 0.72, 0.026, '#869080');
  }
  function bed(x: number, y: number, z: number) {
    box(x, y, z, 1.5, 2, 0.34, cedar);
    box(x, y, z + 0.34, 1.5, 2, 0.21, tile);
    box(x, y, z + 0.55, 1.5, 1.26, 0.06, '#82917a');
    for (const t of [0.08, 0.8]) box(x + t, y + 1.54, z + 0.56, 0.62, 0.36, 0.11, '#fffdfa');
  }
  function room(r: Box, floor: number) {
    const { x, y, w, d } = r,
      z = 0.24 + 3 * floor,
      h = level === floor ? 1 : 2.72;
    const studio = r.id.startsWith('A');
    box(x, y, z - 0.2, w, d, 0.2, '#e0ceb4');
    box(x + 0.04, y + 0.04, z, w - 0.08, d - 0.08, 0.025, '#f5dfbd');
    if (home) {
      if (r.kind === 'living') {
        panel(x, y, z, w * 0.42 - 1.2, 0.14, h);
        panel(x + w * 0.42 + 1.2, y, z, w * 0.58 - 1.2, 0.14, h);
        box(x + w * 0.42 - 1.2, y + 0.04, z, 2.4, 0.04, Math.min(h, 2.38), glass);
        for (let t = -1.2; t <= 1.21; t += 0.8)
          box(x + w * 0.42 + t, y, z, 0.055, 0.12, Math.min(h, 2.38), dark);
        if (h > 2.4) panel(x + w * 0.42 - 1.2, y, z + 2.38, 2.4, 0.14, h - 2.38);
        for (const xx of [x, x + w - 0.14]) panel(xx, y, z, 0.14, d, h);
        box(x + 0.45, y + 0.55, z, 1.1, 2, 0.52, '#bd865b');
        box(x + 0.26, y + 0.55, z, 0.28, 2, 0.86, '#ad7551');
        box(x + w - 1, y + 0.5, z, 0.7, d - 1, 0.86, oak);
        box(x + w - 1, y + 0.5, z + 0.86, 0.7, d - 1, 0.06, dark);
        box(x + w - 3, y + 1.05, z, 1.25, 1.45, 0.78, oak);
      } else {
        panel(x, y, z, 0.13, d, h);
        if (x + w > W / 2 + 1.3) panel(x + w - 0.13, y, z, 0.13, d, h);
        panel(x, y, z, (w - 0.8) / 2, 0.12, h);
        panel(x + (w + 0.8) / 2, y, z, (w - 0.8) / 2, 0.12, h);
        const b = r.kind === 'bath' ? 0.75 : Math.min(w - 0.32, a.opening);
        panel(x, y + d - 0.14, z, (w - b) / 2, 0.14, h);
        panel(x + (w + b) / 2, y + d - 0.14, z, (w - b) / 2, 0.14, h);
        panel(x + (w - b) / 2, y + d - 0.14, z, b, 0.14, 0.88);
        if (h > 2.15) {
          box(x + (w - b) / 2, y + d - 0.09, z + 0.88, b, 0.06, 1.27, glass);
          panel(x + (w - b) / 2, y + d - 0.14, z + 2.15, b, 0.14, h - 2.15);
        }
        if (r.kind === 'bed') bed(x + (w - 1.5) / 2, y + d - 2.28, z);
        else box(x + 0.25, y + d - 1.1, z, w - 0.5, 0.73, 0.8, r.kind === 'bath' ? tile : oak);
      }
      return;
    }
    const left = W === 12 && x < 6 && studio;
    const outer = left ? x : x + w - 0.14,
      inner = left ? x + w - 0.14 : x;
    const b = studio ? a.opening : Math.min(d * 0.52, 1.3);
    const t = (d - b) * 0.57;
    panel(outer, y, z, 0.14, t, h);
    panel(outer, y + t + b, z, 0.14, d - t - b, h);
    panel(outer, y + t, z, 0.14, b, 0.86);
    if (h > 2.15) {
      box(outer + 0.045, y + t, z + 0.86, 0.045, b, 1.29, glass);
      box(outer - 0.025, y + t - 0.07, z + 0.8, 0.19, b + 0.14, 0.075, tile);
      for (const i of [0, 0.5, 1]) box(outer, y + t + b * i, z + 0.86, 0.14, 0.045, 1.29, dark);
      panel(outer, y + t, z + 2.15, 0.14, b, h - 2.15);
      box(outer - (left ? 0.34 : 0), y + t - 0.1, z + 2.2, 0.51, b + 0.2, 0.08, oak);
    }
    for (const yy of [y, y + d - 0.13]) panel(x + 0.14, yy, z, w - 0.28, 0.13, h);
    const door = (d - 1) * 0.55;
    panel(inner, y, z, 0.14, door, h);
    panel(inner, y + door + 1, z, 0.14, d - door - 1, h);
    if (h > 2.2) {
      panel(inner, y + door, z + 2.2, 0.14, 1, h - 2.2);
      box(inner + 0.026, y + door, z, 0.074, 1, 2.2, dark);
      for (let t = 0; t < 9; t++)
        box(inner + 0.016, y + door + 0.02 + 0.108 * t, z + 0.04, 0.109, 0.091, 2.1, cedar);
      box(inner, y + door + 0.14, z + 0.92, 0.14, 0.055, 0.13, dark);
    }
    if (studio) {
      bed(x + w / 2 - 0.75, y + d - 2.25, z);
      box(x + 0.31, y + 0.3, z, w * 0.44, 0.68, 0.83, oak);
      box(x + 0.31, y + 0.3, z + 0.83, w * 0.44, 0.68, 0.07, tile);
      box(x + w - 1.49, y + 0.15, z, 0.1, 1.43, Math.min(1.72, h), '#d8c9ad');
      box(x + w - 1.39, y + 1.52, z, 0.72, 0.12, Math.min(1.72, h), '#d8c9ad');
      box(x + w - 0.9, y + 0.4, z, 0.49, 0.7, 0.46, tile);
    }
    if (h > 2) box(x, y, z + h, w, d, 0.14, tile);
    if (
      level === -1 &&
      (floor === 1 ||
        !s.upper.some((u) => u.x < x + w && u.x + u.w > x && u.y < y + d - 0.01 && u.y + u.d > y + 0.01))
    )
      cover(x, y, z + h + 0.14, w, d);
  }
  for (const r of s.ground) room(r, 0);
  if (level !== 0) for (const r of s.upper) room(r, 1);
  for (const [i, rows] of [s.g0, s.g1].entries()) {
    if (i === 1 && level === 0) continue;
    for (const { x, y, w, d } of rows) {
      box(x, y, 0.09 + i * 3, w, d, 0.15, oak);
      for (let k = 0.14; k < d; k += 0.18) box(x, y + k, 0.239 + i * 3, w, 0.014, 0.003, cedar);
      if (i === 1) {
        if (W === 10) rail(x, y, 3.24, d);
        else if (d > 2) {
          rail(x, y + 1.5, 3.24, Math.min(2.95, d - 1.5));
          rail(x + w - 0.07, y, 3.24, Math.min(4.45, d));
          if (s.n === 6) rail(x, y + d - 4.9, 3.24, 4.9);
        }
      }
    }
  }
  if (s.stair) {
    const flip = W === 12;
    const { x, y, w, d } = s.stair;
    for (let i = 0; i < 16; i++)
      box(x, y + (d * (flip ? 15 - i : i)) / 16, 0.13 + i * 0.1875, w, d / 16, 0.13, cedar);
    for (const xx of [x, x + w - 0.06]) {
      for (let i = 0; i < 16; i += 2)
        box(xx, y + (d * (flip ? 16 - i : i)) / 16, 0.24 + i * 0.1875, 0.052, 0.058, 0.96, dark);
      add(
        'cube',
        cedar,
        xx,
        y + d / 2,
        2.69,
        0.08,
        Math.hypot(d, 3),
        0.09,
        0,
        0,
        (flip ? -1 : 1) * Math.atan2(3, d),
      );
    }
  }
  if (!home && s.upper.length) {
    const g = s.g1[0];
    for (let y = g.y + 0.2; y < g.y + g.d; y += 3.5) box(g.x + 0.03, y, 0.1, 0.13, 0.13, 3, cedar);
  }
  if (home) {
    const r = s.g0[0];
    if (level === -1) cover(r.x, r.y, 0.24 + high, r.w, r.d + s.ground[0].d * 2);
    for (const dx of [0, r.w * 0.65, r.w - 0.16]) box(r.x + dx, r.y, 0.24, 0.16, 0.16, high, cedar);
    for (let i = 0; i < 9; i++) box(r.x + r.w - 0.18, r.y + (i * r.d) / 9, 0.24, 0.13, 0.075, high, cedar);
    for (let k = 0; k < 5; k++) plant(r.x + r.w - 0.8 - k * 0.6, r.y - 0.5, 0.51);
  }
  for (const [key, list] of batch) {
    const [shape, color] = key.split(' ');
    const g =
      shape === 'cube'
        ? new T.BoxGeometry()
        : shape === 'leaf'
          ? new T.IcosahedronGeometry(1, 0)
          : new T.CylinderGeometry(0.42, 0.62, 1, 9);
    const mesh = new T.InstancedMesh(
      g,
      new T.MeshStandardMaterial({ color, roughness: 0.88, flatShading: true }),
      list.length,
    );
    list.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}
export default function Diorama({ s, a, level }: { s: Site; a: Sketch; level: number }) {
  const root = useRef<HTMLDivElement>(null),
    tool = useRef<(v: number) => void>(() => {});
  const [bad, error] = useState(false);
  useEffect(() => {
    const div = root.current;
    if (!div) return;
    let render: T.WebGLRenderer;
    try {
      render = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    } catch {
      error(true);
      return;
    }
    render.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    render.shadowMap.enabled = true;
    render.shadowMap.type = T.PCFShadowMap;
    render.shadowMap.autoUpdate = false;
    render.shadowMap.needsUpdate = true;
    div.append(render.domElement);
    const world = new T.Scene();
    const m = build(s, a, level);
    world.add(m, new T.HemisphereLight(0xfff8ed, 0xffe1c1, 1.94));
    const sun = new T.DirectionalLight(0xfff5df, 2);
    sun.position.set(-14, 24, 10);
    sun.castShadow = true;
    const b = s.depth * 0.62;
    Object.assign(sun.shadow.camera, { left: -b, right: b, top: b, bottom: -b, far: 85 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.normalBias = 0.025;
    world.add(sun);
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 180);
    const controls = new OrbitControls(camera, render.domElement);
    controls.maxPolarAngle = Math.PI * 0.487;
    controls.minZoom = 0.53;
    controls.maxZoom = 4;
    const draw = () => render.render(world, camera);
    const reset = () => {
      controls.target.set(0, 1, 0);
      camera.position.set(-32, level === -1 ? (s.id === 'home' ? 17 : 23) : 58, s.id === 'home' ? 41 : 17);
      camera.zoom = 0.96;
      controls.update();
    };
    reset();
    function size() {
      if (!div) return;
      const { clientWidth: w, clientHeight: h } = div;
      if (!h || !w) return;
      const span = Math.max(
        (s.depth * 1.02 + s.width * 0.51) * 1.05,
        ((s.width * 0.92 + s.depth * 0.47) * (level === -1 ? 0.63 : 0.91) * w) / h + (4 * w) / h,
      );
      const b = span * 0.5;
      Object.assign(camera, { left: -b, right: b, top: (b * h) / w, bottom: (-b * h) / w });
      camera.updateProjectionMatrix();
      render.setSize(w, h);
      draw();
    }
    tool.current = (v) => {
      if (v === 0) reset();
      else camera.zoom = T.MathUtils.clamp(camera.zoom * v, 0.53, 4);
      camera.updateProjectionMatrix();
      draw();
    };
    controls.addEventListener('change', draw);
    const observer = new ResizeObserver(size);
    observer.observe(div);
    size();
    return () => {
      observer.disconnect();
      controls.dispose();
      m.children.forEach((o) => {
        if (o instanceof T.InstancedMesh) {
          o.geometry.dispose();
          o.material.dispose();
          o.dispose();
        }
      });
      sun.shadow.dispose();
      render.dispose();
      render.domElement.remove();
    };
  }, [s, a.opening, a.paint, level]);
  if (bad)
    return (
      <div className="studio-missing">
        <House />
        <p>WebGL indisponível. Use a planta para ver o modelo selecionado.</p>
      </div>
    );
  return (
    <>
      <div ref={root} className="studio-canvas" aria-label="Maquete interativa em 3D" />
      <div className="studio-zoom">
        <button aria-label="Ampliar" onClick={() => tool.current(1.2)}>
          <Plus />
        </button>
        <button aria-label="Reduzir" onClick={() => tool.current(0.8)}>
          <Minus />
        </button>
        <button aria-label="Restaurar vista" onClick={() => tool.current(0)}>
          <RotateCcw />
        </button>
      </div>
    </>
  );
}
