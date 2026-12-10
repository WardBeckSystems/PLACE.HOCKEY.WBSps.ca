/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (1@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * HOCKEY (SPORTS ▸ HOCKEY; user, 2026-12-08: "a gaggle of sports venues"): an ice rink in its barn, the rink across
 * the screen inside the boards, the stands rising all round; the listener at centre ice facing the far boards.
 *
 *   where a position stands   panned as the ARENA round the listener; how far away it stands is how LATE (36 × 20 m to
 *                             the stands at 343 m/s, up to about 0.1 s; shown while it is moved) and how much of the
 *                             barn (a long reverb, more out at the boards and the stands)
 *   how tall it stands        how loud (flat = OFF … +10 dB)
 *
 * Home: the faceoff, the wingers and the defence, the goalies in their creases, the benches, then the crowd.
 * The TAP mixes (PLACE.STAGE.WBSps.ca/rust/venues, /api/hockey) to wbs-hockey-mix. The rack, the faces and the hand are
 * the venue kit (src/modules/venue, the sports' common part sport.ts): this is the place.
 */

import { PlaceView } from '../../src/modules/venue/view';
import type { Draw, V3 } from '../../src/modules/venue/set';
import { sport, line, circle, listener, stands, type Size } from '../../src/modules/venue/sport';

const S: Size = { A: 12, B: 6.7, ZC: 10, real: [36, 20] };
/** real metres → drawing metres */
const K = S.A / 36;
const HOME: [number, number][] = [
  [0, 0], [-0.3, 0.3], [0.3, 0.3], [-0.3, -0.3], [0.3, -0.3], [-0.78, 0], [0.78, 0], [-0.2, 0.62],
  [0.2, 0.62], [0, -0.62], [-0.55, 0.78], [0, 0.92], [0.55, 0.78], [-0.55, -0.78], [0, -0.92], [0.55, -0.78],
];
/** the rink: 61 × 26 m, its corners 8.5 m round */
const HX = 30.5 * K, HZ = 13 * K, CR = 8.5 * K;
const rink = (y = 0, grow = 0): V3[] => {
  const pts: V3[] = [], hx = HX + grow, hz = HZ + grow, cr = CR + grow;
  for (const [cx, cz, a0] of [[hx - cr, hz - cr, 0], [hx - cr, -(hz - cr), 90], [-(hx - cr), -(hz - cr), 180], [-(hx - cr), hz - cr, 270]] as const) {
    for (let i = 0; i <= 8; i++) { const a = ((a0 + (90 * i) / 8) * Math.PI) / 180; pts.push([cx + Math.sin(a) * cr, y, S.ZC + cz + Math.cos(a) * cr]); }
  }
  return pts;
};

export const HOCKEY = sport(S, {
  key: 'hockey', name: 'HOCKEY', camY: 12, z0: 9, hmax: 3, r: 0.4,
  fit: [[-S.A * 1.3, 0, S.ZC], [S.A * 1.3, 0, S.ZC], [0, 5, S.ZC + S.B * 1.45], [0, 0, S.ZC - S.B * 1.3]],
  home: (k) => HOME[k % 16],
  drawFloor: (d: Draw) => {
    const { poly, c } = d;
    // the stands, the concourse, the boards (far side first), the ice
    stands(d, S, 1.15, 1.55, 6, 0.7);
    poly(rink(0, 1.2), c.floor);
    const out = rink(0.5, 0), base = rink(0, 0);
    for (let i = 0; i < out.length; i++) {
      const j = (i + 1) % out.length;
      if (base[i][2] + base[j][2] > 2 * S.ZC) poly([base[i], base[j], out[j], out[i]], '#f2f2f2', c.edge);
    }
    poly(base, '#e6eff5');
    // the lines: centre red, the blue lines, the goal lines, the circles, the creases
    const red = 'rgba(200,16,46,0.85)', blue = 'rgba(0,70,160,0.85)', Z = S.ZC;
    line(d, [[0, 0, Z - HZ], [0, 0, Z + HZ]], red, 2.4);
    for (const x of [-9.75 * K, 9.75 * K]) line(d, [[x, 0, Z - HZ], [x, 0, Z + HZ]], blue, 2.6);
    const gl = (30.5 - 3.35) * K;
    for (const x of [-gl, gl]) line(d, [[x, 0, Z - HZ + 0.25], [x, 0, Z + HZ - 0.25]], red, 1);
    line(d, circle(0, Z, 4.57 * K), blue, 1.2, true);
    for (const x of [-(gl - 6.1 * K), gl - 6.1 * K]) for (const z of [-6.7 * K, 6.7 * K]) line(d, circle(x, Z + z, 4.57 * K), red, 1, true);
    for (const x of [-gl, gl]) {
      const s = -Math.sign(x);
      poly(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [x + s * Math.sin(a) * 1.83 * K, 0.002, Z + Math.cos(a) * 1.83 * K] as V3; }), 'rgba(80,150,220,0.45)');
      // the net, red pipes
      const nx = x - s * 0.5 * K;
      line(d, [[nx, 0, Z - 0.9 * K], [nx, 1.22 * K * 1.6, Z - 0.9 * K], [nx, 1.22 * K * 1.6, Z + 0.9 * K], [nx, 0, Z + 0.9 * K]], '#c8102e', 2);
    }
    // the near boards, low enough to see over
    for (let i = 0; i < out.length; i++) {
      const j = (i + 1) % out.length;
      if (base[i][2] + base[j][2] <= 2 * S.ZC) poly([base[i], base[j], [base[j][0], 0.25, base[j][2]], [base[i][0], 0.25, base[i][2]]], 'rgba(242,242,242,0.6)', c.edge);
    }
    listener(d, 0, S.ZC, S.ZC + S.B * 1.08);
  },
}, 1.18, 4.5);

export class HockeyView extends PlaceView {
  constructor(el: HTMLElement) {
    super(el, HOCKEY, 'M456 HOCKEY: the rink in its barn, the listener at centre ice. The angle round the listener is where it is heard from, how far away how late and how much of the barn, how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level');
  }
}
