/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * HOCKEY (SPORTS ▸ HOCKEY): an ice rink in its barn. The rink goes across the screen inside the boards, and the stands
 * rise all around. The listener is at centre ice and faces the far boards.
 *
 *   where a position stands   Panned as in the ARENA, around the listener. The distance is how LATE (36 × 20 m to the
 *                             stands at 343 m/s, at most about 0.1 s; shown while it moves) and how much of the barn (a
 *                             long reverb, more at the boards and the stands) it is heard.
 *   how tall it stands        How loud (flat = OFF … +10 decibels).
 *
 * Home positions: the faceoff, the wingers and the defence, the goalies in their creases, the benches, then the crowd.
 * The TAP mixes (SUB MODULE - ENGINE.PLACE.WBSps.ca/rust/venues, /api/hockey) to wbs-hockey-mix. The rack, the faces and the hand are
 * the venue kit (src/modules/venue, with sport.ts, the common part of the sports). This file is the place.
 *
 * Why: the user asked for it (user, 2026-12-08: "a gaggle of sports venues").
 *
 * Why a separate file: each place is its own module repository. Used by: src/app.ts (HockeyView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { Draw, V3 } from '../../../../src/modules/venue/set';
import { sport, line, circle, listener, stands, type Size } from '../../../../src/modules/venue/sport';

/** The size of the place: drawing half sizes, centre and real metres. */
const SIZE: Size = { halfAcross: 12, halfAhead: 6.7, centreAhead: 10, real: [36, 20] };
/** The scale: real metres → drawing metres. */
const SCALE = SIZE.halfAcross / 36;
/** The home positions, in pan coordinates. */
const HOME: [number, number][] = [
  [0, 0], [-0.3, 0.3], [0.3, 0.3], [-0.3, -0.3], [0.3, -0.3], [-0.78, 0], [0.78, 0], [-0.2, 0.62],
  [0.2, 0.62], [0, -0.62], [-0.55, 0.78], [0, 0.92], [0.55, 0.78], [-0.55, -0.78], [0, -0.92], [0.55, -0.78],
];
/** The rink: 61 × 26 m, with corners of 8.5 m radius. */
const HALF_LENGTH = 30.5 * SCALE, HALF_WIDTH = 13 * SCALE, CORNER_RADIUS = 8.5 * SCALE;
/** Gives the outline of the rink at height `height`, made larger by `grow`. */
const rink = (height = 0, grow = 0): V3[] => {
  const points: V3[] = [], halfLength = HALF_LENGTH + grow, halfWidth = HALF_WIDTH + grow, cornerRadius = CORNER_RADIUS + grow;
  for (const [cornerAcross, cornerDepth, startAngle] of [[halfLength - cornerRadius, halfWidth - cornerRadius, 0], [halfLength - cornerRadius, -(halfWidth - cornerRadius), 90], [-(halfLength - cornerRadius), -(halfWidth - cornerRadius), 180], [-(halfLength - cornerRadius), halfWidth - cornerRadius, 270]] as const) {
    for (let step = 0; step <= 8; step++) { const angle = ((startAngle + (90 * step) / 8) * Math.PI) / 180; points.push([cornerAcross + Math.sin(angle) * cornerRadius, height, SIZE.centreAhead + cornerDepth + Math.cos(angle) * cornerRadius]); }
  }
  return points;
};

/** The logos painted on the ice (user, 2026-12-25: "on the ice should be the logos of Ward beck leitch mccurdy"): each its
 *  picture, where its middle is from centre ice (across, ahead) and its half sizes, in drawing metres. Each is narrower
 *  than a circle of the ice, 1.5 in radius (user, 2026-12-25: "logos on ice should be small er than the cicles"). */
const ICE_LOGOS = ([['wbs-ca-badge.svg', 0, 2.3, 0.6, 0.24], ['favicon-leitch.svg', -6.2, 0, 0.35, 0.35], ['mccurdy-badge.svg', 6.2, 0, 0.6, 0.24]] as const)
  .map(([file, across, ahead, halfWide, halfDeep]) => {
    const picture = new Image();
    picture.onload = () => window.dispatchEvent(new Event('resize')); // the rink is drawn again, with it
    picture.src = file;
    return { picture, across, ahead, halfWide, halfDeep };
  });
/** Paints the logos flat on the ice, as the camera sees it. */
function paintLogos(draw: Draw): void {
  const { context, project } = draw;
  for (const { picture, across, ahead, halfWide, halfDeep } of ICE_LOGOS) {
    if (!picture.complete || !picture.naturalWidth) continue;
    const depth = SIZE.centreAhead + ahead;
    const [left, top] = project([across - halfWide, 0, depth + halfDeep]), [right, rightTop] = project([across + halfWide, 0, depth + halfDeep]);
    const [nearLeft, bottom] = project([across - halfWide, 0, depth - halfDeep]);
    context.save();
    // the picture is drawn one by one and stretched to its place: an SVG (Scalable Vector Graphics) without a size of
    // its own draws larger than the size it names
    context.transform(right - left, rightTop - top, nearLeft - left, bottom - top, left, top);
    context.globalAlpha = 0.85;
    context.drawImage(picture, 0, 0, 1, 1);
    context.restore();
  }
}

/** The HOCKEY place. Why: the venue kit draws and pans from it. */
export const HOCKEY = sport(SIZE, {
  key: 'hockey', name: 'HOCKEY', cameraHeight: 12, cameraDepth: 9, hmax: 3, radius: 0.4,
  fit: [[-SIZE.halfAcross * 1.3, 0, SIZE.centreAhead], [SIZE.halfAcross * 1.3, 0, SIZE.centreAhead], [0, 5, SIZE.centreAhead + SIZE.halfAhead * 1.45], [0, 0, SIZE.centreAhead - SIZE.halfAhead * 1.3]],
  home: (positionIndex) => HOME[positionIndex % 16],
  drawFloor: (draw: Draw) => {
    const { polygon: polygon, colours: colours } = draw;
    // The stands, the concourse, the boards (far side first), the ice.
    stands(draw, SIZE, 1.15, 1.55, 6, 0.7);
    polygon(rink(0, 1.2), colours.floor);
    const boardTop = rink(0.5, 0), base = rink(0, 0);
    for (let pointIndex = 0; pointIndex < boardTop.length; pointIndex++) {
      const nextIndex = (pointIndex + 1) % boardTop.length;
      if (base[pointIndex][2] + base[nextIndex][2] > 2 * SIZE.centreAhead) polygon([base[pointIndex], base[nextIndex], boardTop[nextIndex], boardTop[pointIndex]], '#f2f2f2', colours.edge);
    }
    polygon(base, '#e6eff5');
    paintLogos(draw); // under the lines, as paint under the ice
    // The lines: the centre red line, the blue lines, the goal lines, the circles, the creases.
    const red = 'rgba(200,16,46,0.85)', blue = 'rgba(0,70,160,0.85)', centreDepth = SIZE.centreAhead;
    line(draw, [[0, 0, centreDepth - HALF_WIDTH], [0, 0, centreDepth + HALF_WIDTH]], red, 2.4);
    for (const lineAcross of [-9.75 * SCALE, 9.75 * SCALE]) line(draw, [[lineAcross, 0, centreDepth - HALF_WIDTH], [lineAcross, 0, centreDepth + HALF_WIDTH]], blue, 2.6);
    const goalLine = (30.5 - 3.35) * SCALE;
    for (const lineAcross of [-goalLine, goalLine]) line(draw, [[lineAcross, 0, centreDepth - HALF_WIDTH + 0.25], [lineAcross, 0, centreDepth + HALF_WIDTH - 0.25]], red, 1);
    line(draw, circle(0, centreDepth, 4.57 * SCALE), blue, 1.2, true);
    for (const circleAcross of [-(goalLine - 6.1 * SCALE), goalLine - 6.1 * SCALE]) for (const circleDepth of [-6.7 * SCALE, 6.7 * SCALE]) line(draw, circle(circleAcross, centreDepth + circleDepth, 4.57 * SCALE), red, 1, true);
    for (const goalAcross of [-goalLine, goalLine]) {
      const inward = -Math.sign(goalAcross);
      polygon(Array.from({ length: 13 }, (_, step) => { const angle = (step / 12) * Math.PI; return [goalAcross + inward * Math.sin(angle) * 1.83 * SCALE, 0.002, centreDepth + Math.cos(angle) * 1.83 * SCALE] as V3; }), 'rgba(80,150,220,0.45)');
      // The net, with red pipes.
      const netAcross = goalAcross - inward * 0.5 * SCALE;
      line(draw, [[netAcross, 0, centreDepth - 0.9 * SCALE], [netAcross, 1.22 * SCALE * 1.6, centreDepth - 0.9 * SCALE], [netAcross, 1.22 * SCALE * 1.6, centreDepth + 0.9 * SCALE], [netAcross, 0, centreDepth + 0.9 * SCALE]], '#c8102e', 2);
    }
    // The near boards, low so that you can see over them.
    for (let pointIndex = 0; pointIndex < boardTop.length; pointIndex++) {
      const nextIndex = (pointIndex + 1) % boardTop.length;
      if (base[pointIndex][2] + base[nextIndex][2] <= 2 * SIZE.centreAhead) polygon([base[pointIndex], base[nextIndex], [base[nextIndex][0], 0.25, base[nextIndex][2]], [base[pointIndex][0], 0.25, base[pointIndex][2]]], 'rgba(242,242,242,0.6)', colours.edge);
    }
    listener(draw, 0, SIZE.centreAhead, SIZE.centreAhead + SIZE.halfAhead * 1.08);
  },
}, 1.18, 4.5);

/** The HOCKEY view: the venue kit with this place. Why: src/app.ts builds it. */
export class HockeyView extends PlaceView {
  constructor(element: HTMLElement) {
    super(element, HOCKEY, 'M456 HOCKEY: the rink in its barn, the listener at centre ice. The angle round the listener is where it is heard from, how far away how late and how much of the barn, how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level');
  }
}
