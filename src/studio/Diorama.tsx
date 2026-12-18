import { useEffect, useRef, useState } from 'react';
import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { parking, inn } from './model';
import type { Box, Site, Sketch } from './model';
import { House } from '../engineering/House';
import { Facade } from '../engineering/Illustrations';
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
  const lodge = s.id === inn.id;
  const home = s.id === 'home',
    high = level === 0 ? 1 : 2.72;
  const wall = ['#cb8053', '#ede4cb', '#91a48d'][a.paint];
  function palm(x: number, y: number, h: number) {
    if (home || lodge) {
      const tilt = x > W / 2 ? 0.12 : -0.13;
      const crown = x + tilt * h;
      add('stem', '#916c4c', (crown + x) / 2, y, h / 2, 0.17, 0.17, Math.hypot(h, h * tilt), -Math.atan(tilt));
      for (let i = 0; i < 15; i++) {
        const t = i * 2.399,
          size = 1.25 + 0.16 * (i % 4);
        for (let j = 0; j < 9; j++) {
          const u = (j + 0.5) / 9,
            k = u * size,
            rise = 0.57 + (i % 3) * 0.25;
          const slope = rise - 1.94 * u;
          const dx = Math.cos(t),
            dy = Math.sin(t);
          const mid = h + (rise - 0.97 * u) * k;
          add('leaf', greens[i % 4], crown + k * dx, y + k * dy, mid, 0.18, 0.04, 0.025, Math.atan(slope), t);
          const length = 0.13 + Math.sin(u * Math.PI) * 0.23;
          for (const side of [-1, 1]) {
            add(
              'leaf',
              greens[(i + (j % 2)) % 4],
              crown + k * dx - side * dy * length * 0.4,
              y + k * dy + side * dx * length * 0.4,
              mid - 0.075,
              length * 0.8,
              0.086,
              0.022,
              -0.44,
              t + side * 1.02,
            );
          }
        }
      }
      return;
    }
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
  function plant(x: number, y: number, r: number, z = 0) {
    if (home || lodge) {
      for (let i = 0; i < 12; i++) {
        const t = 2.4 * i,
          pitch = 0.39 + 0.4 * (i % 3),
          length = r * (0.76 + 0.12 * (i % 4));
        add(
          'leaf',
          greens[i % 4],
          x + Math.cos(t) * Math.cos(pitch) * length * 0.56,
          y + Math.sin(t) * Math.cos(pitch) * length * 0.56,
          z + length * Math.sin(pitch) * 0.52,
          length * 0.57,
          0.14 * r,
          0.052 * r,
          pitch,
          t,
        );
      }
      return;
    }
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
  if (home) {
    const v = s.g0[0];
    palm(Math.min(W - 0.48, v.x + v.w + 0.8), v.y + 1.5, 4.18);
    palm(Math.min(W - 0.42, v.x + v.w + 1.46), v.y + 3.5, 5.1);
    palm(Math.max(0.48, v.x - 0.7), v.y + 3.8, 3.72);
    for (let j = 0; j < 12; j++) {
      const x = j % 2 ? v.x - 0.38 : v.x + v.w + 0.38;
      plant(x, v.y + j * 0.35, 0.68 + 0.29 * (j % 3));
    }
  } else if (lodge) {
    palm(11.15, 13.8, 6.25);
    palm(10.95, 16.15, 7.25);
    palm(0.72, 11, 4.75);
    for (let i = 0; i < 11; i++) {
      plant(10.96, 11 + i * 0.56, 0.85 + (i % 3) * 0.23);
      plant(0.86, 7 + i * 0.54, 0.52 + (i % 3) * 0.18);
    }
  } else palm(W - 1.05, 11.7, 5.5);
  if (!home) palm(0.92, D - 2.3, 6.8);
  palm(W - 1, D - 1.1, 4.3);
  if (!home) {
    box(1, 0, 0.03, W - 2, s.revision === '00' ? (s.width === 8 ? 10 : 5.4) : 12.4, 0.035, '#ded4bf');
    for (const r of parking(s)) {
      box(r.x + 0.03, r.y, 0.069, r.w - 0.06, r.d, 0.03, '#b5bda3');
      for (const xx of [r.x + 0.47, r.x + 1.75]) box(xx, r.y, 0.1, 0.33, r.d, 0.015, tile);
      box(r.x + 0.15, r.y + r.d - 0.4, 0.1, r.w - 0.3, 0.22, 0.13, '#8d8b7a');
    }
    const front = s.revision === '00' ? (s.width === 8 ? 10 : 5.4) : 12.5;
    if (lodge) {
      for (let k = 0; k < 55; k++) box(9.21, k * 0.2, 0.07, 1.38, 0.19, 0.08, k % 3 === 0 ? oak : '#c99560');
      for (let k = 0; k < 7; k++) box(4.5, 11.1 + k * 0.2, 0.07, 6.08, 0.19, 0.08, oak);
      for (let k = 0; k < 6; k++) box(4.52, 12.5 + k * 0.5, 0.07, 2.23, 0.48, 0.08, tile);
      for (let k = 0; k < 5; k++) box(2.9 + k * 0.47, 23.68, 0.07, 0.44, 1.12, 0.08, tile);
      if (s.carport && level === -1) {
        const { x, y, w, d } = s.carport;
        for (let i = 0; i <= s.parking; i++) {
          const xx = x + (i * w) / s.parking;
          for (const yy of [y + 0.22, y + d - 0.33]) box(xx - 0.06, yy, 0.09, 0.12, 0.12, 2.54, cedar);
          box(xx - 0.06, y, 2.62, 0.12, d, 0.13, cedar);
        }
        for (const yy of [y + 0.22, y + d - 0.33]) box(x - 0.09, yy, 2.49, w + 0.18, 0.12, 0.14, cedar);
        for (let j = 0; j < 26; j++) box(x, y + (j * d) / 26, 2.75, w, 0.115, 0.07, oak);
        // Translucent canopy over the slats, with an independently priced footprint.
        add('pane', '#adbaad', x + w / 2, y + d / 2, 2.84, w, d, 0.034);
      }
      if (level === -1) {
        const p = parking(s)[0];
        const x = p.x + 0.38,
          y = p.y + 0.32;
        box(x, y, 0.4, 1.74, 4.04, 0.64, '#f9eed6');
        box(x + 0.09, y + 0.65, 1.04, 1.56, 2.48, 0.48, '#526663');
        box(x + 0.08, y + 0.67, 1.52, 1.58, 2.44, 0.1, tile);
        for (const side of [0, 1.58]) {
          box(x + side, y + 0.67, 1.04, 0.08, 0.1, 0.5, tile);
          box(x + (side ? 1.34 : 0.07), y - 0.02, 0.77, 0.33, 0.05, 0.14, '#af4929');
          for (const dy of [0.82, 3.2])
            add('stem', '#373833', x + side + 0.08, y + dy, 0.44, 0.65, 0.65, 0.21, Math.PI / 2);
        }
      }
    } else for (let y = 0.1; y < front - 0.4; y += 0.65) box(0.7, y, 0.1, 1.13, 0.57, 0.06, tile);
    if (s.revision === '00') box(1, front, 0.04, s.width === 8 ? 0.77 : 2.08, s.depth - front - 2, 0.06, tile);
  } else {
    const v = s.g0[0];
    const entry = v.x + v.w * 0.42;
    for (let y = v.y - 1.32; y >= 0; y -= 0.7) box(entry - 0.8, y, 0.04, 1.6, 0.58, 0.045, tile);
    for (let i = 0; i < 2; i++) {
      box(entry - 1.38 + i * 0.1, v.y - 0.65 + i * 0.33, 0.04, 2.76 - i * 0.2, 0.33, 0.06 + i * 0.07, cedar);
      box(entry - 1.4 + i * 0.1, v.y - 0.68 + i * 0.33, 0.1 + i * 0.07, 2.8 - i * 0.2, 0.36, 0.035, oak);
    }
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
  // Surface details on the original wall. Keep the 2.4 m entry and the budget geometry unchanged.
  function verandaWall(x: number, y: number, w: number, z: number) {
    const left = w * 0.42 - 1.2,
      right = left + 2.4;
    if (a.paint === 0) {
      for (let row = 0; row < 12; row++) {
        for (let k = row % 2 ? 0.16 : 0.32; k < w - 0.04; k += 0.32) {
          if (k < left || k > right || row === 11) {
            box(x + k, y - 0.007, z + row * 0.235, 0.012, 0.009, 0.22, '#a35538');
            if (row < 11 && k + 0.32 < left && Math.cos(8 * k + 4 * row) > 0.22)
              box(
                x + k + 0.012,
                y - 0.005,
                z + row * 0.235,
                0.307,
                0.006,
                0.22,
                row % 2 ? '#d88b59' : '#be6e46',
              );
          }
        }
      }
    }
    // Recessed cobogó screen, with a diagonal fin in each cell.
    const screen = x + left / 2 - 0.61;
    box(screen, y - 0.04, z + 0.65, 1.22, 0.045, 1.44, '#684126');
    for (let i = 0; i <= 5; i++) box(screen + 0.235 * i, y - 0.16, z + 0.65, 0.045, 0.13, 1.45, '#e39765');
    for (let j = 0; j <= 6; j++) {
      box(screen, y - 0.16, z + 0.65 + j * 0.235, 1.22, 0.13, 0.04, '#f4b37a');
      if (j < 6)
        for (let i = 0; i < 5; i++)
          add(
            'cube',
            '#ce7943',
            screen + 0.14 + i * 0.235,
            y - 0.1,
            z + 0.79 + j * 0.235,
            0.27,
            0.1,
            0.03,
            -Math.PI / 4,
          );
    }
    // Wood louvres, with a gap above the deck.
    const start = x + right + 0.18,
      width = (w - right - 0.42) / 3;
    for (let i = 0; i < 3; i++) {
      const xx = start + i * width;
      box(xx, y - 0.07, z + 0.03, width - 0.015, 0.075, 2.34, '#593822');
      for (const dx of [0, width - 0.078]) box(xx + dx, y - 0.15, z + 0.03, 0.063, 0.09, 2.34, cedar);
      for (let k = 0; k < 23; k++)
        add(
          'cube',
          k % 3 ? '#cf8d51' : '#c17d47',
          xx + width / 2,
          y - 0.115,
          z + 0.096 + k * 0.1,
          width - 0.13,
          0.083,
          0.051,
          0,
          0,
          0.4,
        );
    }
    box(x + left - 0.08, y - 0.12, z + 2.38, w - left, 0.18, 0.14, cedar);
    for (const dx of [left - 0.09, right]) box(x + dx, y - 0.09, z, 0.09, 0.1, 2.38, oak);
  }
  function screen(x: number, y: number, z: number, cols: number, rows: number) {
    const step = 0.21;
    box(x, y - 0.04, z, cols * step, 0.045, rows * step, '#724630');
    for (let k = 0; k <= cols; k++) box(x + k * step, y - 0.12, z, 0.036, 0.1, rows * step, '#e79b65');
    for (let j = 0; j <= rows; j++) {
      box(x, y - 0.12, z + j * step, cols * step + 0.035, 0.1, 0.035, '#f3a671');
      if (j < rows)
        for (let k = 0; k < cols; k++)
          add(
            'cube',
            '#d58758',
            x + k * step + 0.12,
            y - 0.08,
            z + j * step + 0.12,
            0.255,
            0.07,
            0.035,
            Math.PI / 4,
          );
    }
  }
  function canopy(x: number, y: number, z: number, w: number) {
    box(x - 0.32, y - 0.96, z, w + 0.64, 1.02, 0.09, oak);
    box(x - 0.35, y - 1, z + 0.09, w + 0.7, 1.04, 0.045, '#80795f');
    for (let k = 0; k <= 4; k++) box(x - 0.06 + (w * k) / 4, y - 1, z - 0.14, 0.12, 1, 0.15, cedar);
    for (let k = 0; k < 8; k++) box(x - 0.32, y - 0.94 + k * 0.12, z - 0.015, w + 0.64, 0.017, 0.017, cedar);
  }
  function serviceRoom(r: Box, z: number, h: number) {
    const { x, y, w, d } = r;
    const lobby = r.id === 'recepcao';
    const margin = lobby ? 0.3 : 1;
    for (const xx of [x, x + w - 0.14]) panel(xx, y, z, 0.14, d, h);
    panel(x, y + d - 0.14, z, w, 0.14, h);
    for (const xx of [x, x + w - margin]) panel(xx, y, z, margin, 0.14, h);
    if (h > 2.2) {
      panel(x + margin, y, z + 2.2, w - 2 * margin, 0.14, h - 2.2);
      cover(x, y, z + h, w, d);
      if (lobby) {
        add('pane', glass, x + w / 2, y + 0.07, z + 1.1, 2.4, 0.045, 2.2);
        for (const dx of [0.3, 1.12, 1.92, 2.7]) box(x + dx, y, z, 0.045, 0.1, 2.2, dark);
        canopy(x, y, z + h, w);
        for (const dx of [0.06, w - 0.16]) box(x + dx, y - 0.78, z - 0.14, 0.11, 0.11, h + 0.05, cedar);
        box(x + 1.5, y + 0.67, z + 1.98, 0.015, 0.015, 0.78, dark);
        add('stem', oak, x + 1.5, y + 0.67, z + 1.94, 0.48, 0.48, 0.29);
        add('stem', '#ca7843', x - 0.24, y - 0.63, z + 0.14, 0.53, 0.53, 0.55, Math.PI);
        plant(x - 0.24, y - 0.63, 1.1, z + 0.41);
      } else {
        for (let k = 0; k < 9; k++) box(x + 1 + k / 9, y, z, 0.1, 0.085, 2.18, cedar);
        screen(x + 0.16, y, z + 0.87, 3, 5);
      }
    }
    if (lobby) {
      box(x + 0.37, y + 1.95, z, 2.2, 0.54, 0.93, cedar);
      for (let k = 0; k < 23; k++) box(x + 0.4 + k * 0.093, y + 1.91, z, 0.04, 0.045, 0.94, oak);
      box(x + 0.33, y + 1.88, z + 0.93, 2.28, 0.64, 0.074, '#f6deaf');
      box(x + 2.25, y + 0.39, z, 0.52, 1.06, 0.47, tile);
    } else {
      for (const dx of [1.29, 2.09]) {
        box(x + dx, y + 2.1, z, 0.68, 0.68, 0.87, tile);
        add('stem', glass, x + dx + 0.34, y + 2.07, z + 0.46, 0.44, 0.44, 0.07, 0, 0, Math.PI / 2);
      }
      box(x + 0.19, y + 0.45, z, 0.59, 2.2, 0.91, oak);
      box(x + 0.16, y + 0.42, z + 0.91, 0.66, 2.26, 0.065, tile);
    }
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
        add('pane', glass, x + w * 0.42, y + 0.06, z + Math.min(h, 2.38) / 2, 2.4, 0.04, Math.min(h, 2.38));
        if (h > 2.4) verandaWall(x, y, w, z);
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
    if (lodge && !studio) {
      serviceRoom(r, z, h);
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
    panel(x + 0.14, y + d - 0.13, z, w - 0.28, 0.13, h);
    if (lodge && ['A04', 'A05'].includes(r.id)) {
      const gap = (w - b) / 2;
      panel(x, y, z, gap, 0.14, h);
      panel(x + w - gap, y, z, gap, 0.14, h);
      panel(x + gap, y, z, b, 0.14, 0.86);
      if (h > 2.15) {
        panel(x + gap, y, z + 2.11, b, 0.14, h - 2.11);
        box(x + gap, y + 0.04, z + 0.86, b, 0.04, 1.25, glass);
        for (const dx of [gap, w / 2, w - gap]) box(x + dx, y - 0.025, z + 0.84, 0.045, 0.08, 1.3, dark);
        for (const dh of [0.83, 2.11]) box(x + gap, y - 0.025, z + dh, b, 0.08, 0.05, dark);
        const bank = left ? x + 0.09 : x + w - gap + 0.04;
        screen(bank, y, z + 0.51, Math.max(2, Math.floor((gap - 0.13) / 0.21)), 8);
        const shutter = left ? x + w - gap + 0.04 : x + 0.04;
        box(shutter, y - 0.08, z + 0.41, gap - 0.08, 0.08, 1.87, '#774726');
        for (let j = 0; j < 21; j++) box(shutter, y - 0.1, z + 0.44 + j * 0.087, gap - 0.08, 0.065, 0.052, oak);
        canopy(x, y, z + h + 0.14, w);
      }
    } else panel(x + 0.14, y, z, w - 0.28, 0.13, h);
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
  if (lodge && level !== 0) {
    const path = s.g1[0];
    const end = path.x + path.w;
    for (const yy of [path.y, path.y + path.d - 0.05]) {
      const start = yy === path.y ? s.g1[1].x : path.x;
      box(start, yy, 4.18, end - start, 0.08, 0.08, cedar);
      for (let xx = start; xx < end; xx += 0.14) box(xx, yy, 3.24, 0.045, 0.06, 0.95, oak);
    }
    for (const yy of [14.4, 16.4]) {
      add('stem', '#c16a39', path.x + 0.22, yy, 3.48, 0.38, 0.38, 0.43, Math.PI);
      plant(path.x + 0.22, yy, 0.7, 3.7);
    }
  }
  if (!home && s.upper.length) {
    const g = s.g1[0];
    for (let y = g.y + 0.2; y < g.y + g.d; y += 3.5) box(g.x + 0.03, y, 0.1, 0.13, 0.13, 3, cedar);
  }
  if (home) {
    const r = s.g0[0];
    if (level === -1) {
      const planterX = r.x + 0.62;
      add('stem', '#c27b4b', planterX, r.y + 0.5, 0.51, 0.49, 0.49, 0.54, Math.PI);
      add('stem', '#a95b35', planterX, r.y + 0.5, 0.78, 0.59, 0.59, 0.07, Math.PI);
      plant(planterX, r.y + 0.5, 0.84, 0.78);
      box(r.x + r.w * 0.49, r.y + r.d - 0.55, 2.32, 0.013, 0.013, 0.64, dark);
      add('stem', '#d6995b', r.x + r.w * 0.49, r.y + r.d - 0.55, 2.24, 0.39, 0.39, 0.21);
      cover(r.x, r.y, 0.24 + high, r.w, r.d + s.ground[0].d * 2);
      box(r.x - 0.18, r.y, 2.66, r.w + 0.36, 0.17, 0.17, cedar);
      const bays = Math.ceil(r.w / 1.26);
      for (let i = 0; i <= bays; i++) {
        box(r.x + (i * (r.w - 0.12)) / bays, r.y - 0.4, 2.83, 0.12, r.d + 0.4, 0.14, '#bb7c46');
      }
      for (let t = -0.28; t < r.d; t += 0.15) box(r.x - 0.32, r.y + t, 2.952, r.w + 0.64, 0.136, 0.015, oak);
      // A pair of deck chairs, scaled to the shallowest veranda.
      for (const dx of [r.w - 2.14, r.w - 1.33]) {
        const x = r.x + dx,
          y = r.y + r.d * 0.45;
        for (const leg of [0, 0.51]) {
          box(x + leg, y - 0.25, 0.24, 0.055, 0.06, 0.57, dark);
          box(x + leg, y + 0.2, 0.24, 0.055, 0.06, 0.57, dark);
          box(x + leg, y - 0.28, 0.8, 0.055, 0.57, 0.05, cedar);
        }
        box(x, y - 0.26, 0.57, 0.56, 0.49, 0.09, tile);
        add('cube', '#d7ba8e', x + 0.28, y + 0.25, 0.88, 0.55, 0.07, 0.56, 0, 0, -0.2);
      }
    }
    for (let k = 0; k < 4; k++)
      plant(r.x + 0.2 + ((r.w * 0.42 - 2.15) * k) / 3, r.y - 0.43, 0.37 + (k % 2) * 0.18);
    for (const dx of [0, r.w * 0.65, r.w - 0.16]) box(r.x + dx, r.y, 0.24, 0.16, 0.16, high, cedar);
    for (let i = 0; i < 9; i++) box(r.x + r.w - 0.18, r.y + (i * r.d) / 9, 0.24, 0.13, 0.075, high, cedar);
    for (let k = 0; k < 5; k++) plant(r.x + r.w - 0.8 - k * 0.6, r.y - 0.5, 0.51);
  }
  for (const [key, list] of batch) {
    const [shape, color] = key.split(' ');
    const g =
      shape === 'cube' || shape === 'pane'
        ? new T.BoxGeometry()
        : shape === 'leaf'
          ? new T.IcosahedronGeometry(1, 0)
          : new T.CylinderGeometry(0.42, 0.62, 1, 9);
    const mesh = new T.InstancedMesh(
      g,
      new T.MeshStandardMaterial({
        color,
        roughness: 0.88,
        flatShading: true,
        ...(shape === 'pane' && { transparent: true, opacity: 0.37, roughness: 0.22 }),
      }),
      list.length,
    );
    list.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.castShadow = shape !== 'pane';
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}
export default function Diorama({
  s,
  a,
  level,
  facade = false,
}: {
  s: Site;
  a: Sketch;
  level: number;
  facade?: boolean;
}) {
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
    world.add(m, new T.HemisphereLight(0xfff8ed, 0xffe1c1, facade ? 2.35 : 1.94));
    const sun = new T.DirectionalLight(0xfff5df, 2);
    if (facade) {
      sun.position.set(-10, 9, 26);
      world.add(new T.DirectionalLight(0xfff7e4, 0.42));
    } else sun.position.set(-14, 24, 10);
    sun.castShadow = true;
    const b = s.depth * 0.62;
    Object.assign(sun.shadow.camera, { left: -b, right: b, top: b, bottom: -b, far: 85 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.normalBias = 0.025;
    world.add(sun);
    const camera = facade
      ? new T.PerspectiveCamera(40, 1, 0.05, 180)
      : new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 180);
    const controls = new OrbitControls(camera, render.domElement);
    controls.maxPolarAngle = Math.PI * (facade ? 0.51 : 0.487);
    controls.minZoom = 0.53;
    controls.maxZoom = 4;
    const draw = () => render.render(world, camera);
    const reset = () => {
      if (facade && s.id === inn.id) {
        controls.target.set(-0.18, 2.78, 3.1);
        camera.position.set(11.3, 4.6, 20.5);
        controls.minDistance = 3;
        controls.maxDistance = 66;
      } else if (facade) {
        const front = s.depth / 2 - s.g0[0].y;
        const width = s.g0[0].w;
        controls.target.set(-width * 0.057, 1.82, front - 0.65);
        camera.position.set(-width * 0.53, 1.28, front + width * 1.13);
        controls.minDistance = 3;
        controls.maxDistance = 54;
      } else {
        controls.target.set(0, 1, 0);
        camera.position.set(-32, level === -1 ? (s.id === 'home' ? 17 : 23) : 58, s.id === 'home' ? 41 : 17);
      }
      camera.zoom = 0.96;
      controls.update();
    };
    reset();
    function size() {
      if (!div) return;
      const { clientWidth: w, clientHeight: h } = div;
      if (!h || !w) return;
      if (camera instanceof T.PerspectiveCamera) {
        camera.aspect = w / h;
        camera.fov = T.MathUtils.radToDeg(
          2 *
            Math.atan(
              s.id === inn.id ? Math.max(0.25, 0.49 / camera.aspect) : Math.max(0.248, 0.52 / camera.aspect),
            ),
        );
      } else {
        const span = Math.max(
          (s.depth * 1.02 + s.width * 0.51) * 1.05,
          ((s.width * 0.92 + s.depth * 0.47) * (level === -1 ? 0.63 : 0.91) * w) / h + (4 * w) / h,
        );
        const b = span * 0.5;
        Object.assign(camera, { left: -b, right: b, top: (b * h) / w, bottom: (-b * h) / w });
      }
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
  }, [s, a.opening, a.paint, level, facade]);
  if (bad)
    return (
      <div className="studio-missing">
        {s.id === inn.id ? <Facade lodge /> : s.id === 'home' ? <Facade /> : <House />}
        <p>WebGL indisponível. Abra a planta para ver o modelo selecionado.</p>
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
