import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CALLOUT_PALETTE,
  buildCalloutColorMap,
  buildStrokeColorMap,
  computeCalloutCurvePath,
  computeNearPinLabelPositions,
  getCalloutColor,
  splitItemsLeftRight,
} from './calloutPalette';

test('getCalloutColor wraps safely for negative and large indices', () => {
  assert.deepEqual(getCalloutColor(0), CALLOUT_PALETTE[0]);
  assert.deepEqual(
    getCalloutColor(CALLOUT_PALETTE.length),
    CALLOUT_PALETTE[0]
  );
  assert.deepEqual(
    getCalloutColor(-1),
    CALLOUT_PALETTE[CALLOUT_PALETTE.length - 1]
  );
});

test('buildCalloutColorMap and buildStrokeColorMap produce unique distinct colors up to palette size', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
  const colorMap = buildCalloutColorMap(ids);
  const strokeMap = buildStrokeColorMap(colorMap);

  assert.equal(Object.keys(colorMap).length, 6);
  const uniqueBgs = new Set(Object.values(colorMap).map((c) => c.bg));
  assert.equal(uniqueBgs.size, 6);
  for (const id of ids) {
    assert.equal(strokeMap[id], colorMap[id].stroke);
  }
});

test('splitItemsLeftRight splits evenly with left taking extra on odd length', () => {
  const even = splitItemsLeftRight([1, 2, 3, 4, 5, 6]);
  assert.deepEqual(even.left, [1, 2, 3]);
  assert.deepEqual(even.right, [4, 5, 6]);

  const odd = splitItemsLeftRight([1, 2, 3, 4, 5]);
  assert.deepEqual(odd.left, [1, 2, 3]);
  assert.deepEqual(odd.right, [4, 5]);

  const empty = splitItemsLeftRight([]);
  assert.deepEqual(empty.left, []);
  assert.deepEqual(empty.right, []);
});

test('computeCalloutCurvePath generates valid cubic Bezier SVG path exiting toward map', () => {
  const leftPath = computeCalloutCurvePath(100, 200, 400, 250, 'left');
  assert.match(leftPath, /^M 100\.0 200\.0 C [0-9.]+ 200\.0, [0-9.]+ 250\.0, 400\.0 250\.0$/);

  const rightPath = computeCalloutCurvePath(800, 200, 500, 250, 'right');
  assert.match(rightPath, /^M 800\.0 200\.0 C [0-9.]+ 200\.0, [0-9.]+ 250\.0, 500\.0 250\.0$/);

  // Left handle exits rightward (cx1 > x1)
  const leftCx1 = parseFloat(leftPath.split(' ')[4]);
  assert.ok(leftCx1 > 100);

  // Right handle exits leftward (cx1 < x1)
  const rightCx1 = parseFloat(rightPath.split(' ')[4]);
  assert.ok(rightCx1 < 800);
});

test('computeNearPinLabelPositions places matched boxes near their pins inside bounds without overlaps', () => {
  const bounds = { left: 100, top: 40, right: 900, bottom: 560 };
  const pins = [
    { id: 'panama', x: 320, y: 280 },
    { id: 'suveys', x: 350, y: 285 },
    { id: 'edge-right', x: 882, y: 60 },
  ];

  const placed = computeNearPinLabelPositions(
    pins.map((p) => ({ id: p.id, pinX: p.x, pinY: p.y, width: 118, height: 26 })),
    bounds,
    pins
  );

  assert.equal(placed.length, 3);

  for (const label of placed) {
    // Stays cleanly inside map bounds
    assert.ok(label.boxX >= bounds.left + 8, `boxX ${label.boxX} left of bounds`);
    assert.ok(label.boxY >= bounds.top + 8, `boxY ${label.boxY} above bounds`);
    assert.ok(label.boxX + label.width <= bounds.right - 8, `box right exceeds bounds`);
    assert.ok(label.boxY + label.height <= bounds.bottom - 8, `box bottom exceeds bounds`);

    // Stays close to its own pin
    const dist = Math.hypot(
      label.anchorX - label.pinX,
      label.anchorY - label.pinY
    );
    assert.ok(dist <= 90, `Label ${label.id} anchor too far from pin (${Math.round(dist)}px)`);
  }

  // Adjacent labels do not overlap one another
  const [a, b] = placed;
  const overlaps = !(
    a.boxX + a.width <= b.boxX ||
    b.boxX + b.width <= a.boxX ||
    a.boxY + a.height <= b.boxY ||
    b.boxY + b.height <= a.boxY
  );
  assert.equal(overlaps, false, 'Adjacent placed matched labels should not overlap');
});

test('distributeChoicesAroundMap sends matched items to the end and spills overflow into top/bottom strips', async () => {
  const { sortUnmatchedFirst, distributeChoicesAroundMap } = await import('./calloutPalette');
  const items = Array.from({ length: 24 }, (_, idx) => ({
    id: `item-${idx + 1}`,
  }));
  const matched = new Set(['item-1', 'item-3', 'item-5']);

  const ordered = sortUnmatchedFirst(items, matched, (x) => x.id);
  assert.equal(ordered[0].id, 'item-2');
  assert.deepEqual(
    ordered.slice(-3).map((x) => x.id),
    ['item-1', 'item-3', 'item-5']
  );

  const dist = distributeChoicesAroundMap(items, matched, (x) => x.id, 9);
  assert.equal(dist.left.length, 9);
  assert.equal(dist.right.length, 9);
  assert.equal(dist.top.length, 3);
  assert.equal(dist.bottom.length, 3);
  // All 3 matched items landed at the very end (bottom strip)
  assert.deepEqual(
    dist.bottom.map((x) => x.id),
    ['item-1', 'item-3', 'item-5']
  );

  // 21 items with 2 matched: top gets only the 1 unmatched overflow item; bottom gets both matched items
  const twentyOne = items.slice(0, 21);
  const twoMatched = new Set(['item-1', 'item-2']);
  const dist21 = distributeChoicesAroundMap(twentyOne, twoMatched, (x) => x.id, 9);
  assert.equal(dist21.top.length, 1);
  assert.equal(dist21.top[0].id, 'item-21');
  assert.deepEqual(
    dist21.bottom.map((x) => x.id),
    ['item-1', 'item-2']
  );

  // Small list stays on left + right with matched items at end of right
  const smallItems = items.slice(0, 10);
  const smallDist = distributeChoicesAroundMap(smallItems, matched, (x) => x.id, 9);
  assert.equal(smallDist.top.length, 0);
  assert.equal(smallDist.bottom.length, 0);
  assert.equal(smallDist.left.length, 5);
  assert.equal(smallDist.right.length, 5);
  assert.deepEqual(
    smallDist.right.slice(-3).map((x) => x.id),
    ['item-1', 'item-3', 'item-5']
  );

  // Top & bottom callout curve paths exit vertically toward the map
  const topPath = computeCalloutCurvePath(300, 50, 340, 260, 'top');
  const bottomPath = computeCalloutCurvePath(300, 620, 340, 380, 'bottom');
  assert.ok(topPath.startsWith('M 300.0 50.0 C 300.0 '));
  assert.ok(bottomPath.startsWith('M 300.0 620.0 C 300.0 '));
});

test('computeMaxPerSideForMapHeight keeps all standard modules on sides and shrinks only on very short heights', async () => {
  const { computeMaxPerSideForMapHeight, distributeChoicesAroundMap } = await import('./calloutPalette');
  const empty = new Set<string>();

  // 22 lakes on a 520px tall map -> all 22 fit on Left (11) & Right (11) with zero top/bottom overflow
  const lakes22 = Array.from({ length: 22 }, (_, i) => ({
    id: `lake-${i + 1}`,
    name: i % 3 === 0 ? `Uzun Göller Bölgesi ${i + 1}` : `Göl ${i + 1}`,
  }));
  const capLakes = computeMaxPerSideForMapHeight(520, lakes22, empty, (x) => x.id, (x) => x.name);
  const distLakes = distributeChoicesAroundMap(lakes22, empty, (x) => x.id, capLakes);
  assert.equal(distLakes.top.length, 0);
  assert.equal(distLakes.bottom.length, 0);
  assert.equal(distLakes.left.length, 11);
  assert.equal(distLakes.right.length, 11);

  // 40 rivers on a 510px desktop map (1280px laptop) -> all 40 fit on Left (20) & Right (20) with zero top/bottom spill
  const rivers40 = Array.from({ length: 40 }, (_, i) => ({
    id: `river-${i + 1}`,
    name: `Akarsu ${i + 1}`,
  }));
  const capRiversLaptop = computeMaxPerSideForMapHeight(510, rivers40, empty, (x) => x.id, (x) => x.name);
  assert.equal(capRiversLaptop, 20);
  const distRiversLaptop = distributeChoicesAroundMap(rivers40, empty, (x) => x.id, capRiversLaptop);
  assert.equal(distRiversLaptop.top.length, 0);
  assert.equal(distRiversLaptop.bottom.length, 0);
  assert.equal(distRiversLaptop.left.length, 20);
  assert.equal(distRiversLaptop.right.length, 20);

  // Very short map (300px) caps side capacity so side rails stay inside height
  const capShort = computeMaxPerSideForMapHeight(300, rivers40, empty, (x) => x.id, (x) => x.name);
  assert.ok(capShort < 20, `expected fewer than 20 per side on 300px map, got ${capShort}`);
});

test('splitBalancedSideRails and computeBalancedSideRailMetrics keep all chips strictly inside map height', async () => {
  const { splitBalancedSideRails, computeBalancedSideRailMetrics } = await import('./calloutPalette');

  // 32 mountains with 2 matched -> 16 left, 16 right, matched pushed to end of right
  const mountains32 = Array.from({ length: 32 }, (_, i) => ({ id: `m-${i + 1}` }));
  const matched = new Set(['m-1', 'm-2']);
  const split = splitBalancedSideRails(mountains32, matched, (x) => x.id);
  assert.equal(split.left.length, 16);
  assert.equal(split.right.length, 16);
  assert.deepEqual(
    split.right.slice(-2).map((x) => x.id),
    ['m-1', 'm-2']
  );

  // Verify strict height fit: count * maxChipHeightPx + (count - 1) * gapPx + 36 <= mapHeightPx
  const scenarios = [
    { count: 6, mapH: 560, expectSingleLine: false, expectScroll: false },
    { count: 16, mapH: 515, expectSingleLine: true, expectScroll: false },
    { count: 20, mapH: 515, expectSingleLine: true, expectScroll: false },
    { count: 20, mapH: 640, expectSingleLine: true, expectScroll: false },
    { count: 13, mapH: 540, expectSingleLine: true, expectScroll: false },
  ];

  for (const s of scenarios) {
    const m = computeBalancedSideRailMetrics(s.count, s.mapH);
    assert.equal(m.singleLine, s.expectSingleLine, `singleLine mismatch for ${s.count} @ ${s.mapH}px`);
    assert.equal(m.needsScroll, s.expectScroll, `needsScroll mismatch for ${s.count} @ ${s.mapH}px`);
    const totalOccupied = 36 + s.count * m.maxChipHeightPx + (s.count - 1) * m.gapPx;
    assert.ok(
      totalOccupied <= s.mapH,
      `Rail (${totalOccupied}px) must not exceed map height (${s.mapH}px) for ${s.count} items`
    );
  }

  // Huge custom map (32 items per side on 500px map) activates internal rail scroll so it never protrudes below map
  const huge = computeBalancedSideRailMetrics(32, 500);
  assert.equal(huge.needsScroll, true);
  assert.equal(huge.singleLine, true);
});



