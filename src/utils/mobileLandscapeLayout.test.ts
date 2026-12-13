import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clientPointToStageLocal,
  computeOverlayButtonSlots,
  computeViewportOrientation,
  domRectToStageLocal,
  rectsIntersectWithGap,
} from './mobileLandscapeLayout';
import { RIVERS } from '../data/rivers';
import {
  DEFAULT_RIVER_GEOMETRY,
  MAP_IMAGE_HEIGHT,
  MAP_IMAGE_WIDTH,
} from '../data/riverMapGeometry';
import { ATLAS_MODULES_BY_ID } from '../data/atlasModules';

test('computeViewportOrientation auto-rotates mobile portrait phones and keeps physical landscape and desktop clean', () => {
  // Mobile portrait phone (e.g. iPhone 390x844) -> auto-rotate 90deg to 844x390 landscape
  const portrait = computeViewportOrientation(390, 844, false);
  assert.equal(portrait.isPortraitPhone, true);
  assert.equal(portrait.isAutoRotatedLandscape, true);
  assert.equal(portrait.isMobileLandscape, true);
  assert.equal(portrait.stageWidth, 844);
  assert.equal(portrait.stageHeight, 390);

  // Portrait phone when user explicitly toggles back to portrait
  const portraitOptOut = computeViewportOrientation(390, 844, true);
  assert.equal(portraitOptOut.isPortraitPhone, true);
  assert.equal(portraitOptOut.isAutoRotatedLandscape, false);
  assert.equal(portraitOptOut.isMobileLandscape, false);
  assert.equal(portraitOptOut.stageWidth, 390);
  assert.equal(portraitOptOut.stageHeight, 844);

  // Physically rotated landscape phone (844x390) -> mobile landscape active, NO CSS double rotation
  const physicalLandscape = computeViewportOrientation(844, 390, false);
  assert.equal(physicalLandscape.isPortraitPhone, false);
  assert.equal(physicalLandscape.isPhysicalLandscapePhone, true);
  assert.equal(physicalLandscape.isAutoRotatedLandscape, false);
  assert.equal(physicalLandscape.isMobileLandscape, true);
  assert.equal(physicalLandscape.stageWidth, 844);
  assert.equal(physicalLandscape.stageHeight, 390);

  // Desktop viewport (1440x900) -> unaffected
  const desktop = computeViewportOrientation(1440, 900, false);
  assert.equal(desktop.isPortraitPhone, false);
  assert.equal(desktop.isPhysicalLandscapePhone, false);
  assert.equal(desktop.isAutoRotatedLandscape, false);
  assert.equal(desktop.isMobileLandscape, false);
});

test('clientPointToStageLocal and domRectToStageLocal accurately invert 90-degree mobile rotation', () => {
  // Simulated 390x844 portrait screen where rotated stage fills (left=0, top=0, right=390, bottom=844)
  const stageRect = { left: 0, top: 0, right: 390, bottom: 844 };

  // Local origin (0, 0) maps to screen (right=390, top=0)
  assert.deepEqual(clientPointToStageLocal(390, 0, stageRect, true), { x: 0, y: 0 });
  // Local (844, 390) maps to screen (left=0, bottom=844)
  assert.deepEqual(clientPointToStageLocal(0, 844, stageRect, true), { x: 844, y: 390 });
  // Local center (422, 195) maps to screen (195, 422)
  assert.deepEqual(clientPointToStageLocal(195, 422, stageRect, true), { x: 422, y: 195 });

  // Child DOMRect conversion under 90deg rotation
  const childRect = {
    left: 170,
    top: 400,
    right: 210,
    bottom: 460,
    width: 40,
    height: 60,
  };
  const local = domRectToStageLocal(childRect, stageRect, true);
  assert.equal(local.left, 400);
  assert.equal(local.right, 460);
  assert.equal(local.top, 180);
  assert.equal(local.bottom, 220);
  assert.equal(local.width, 60);
  assert.equal(local.height, 40);
  assert.equal(local.cx, 430);
  assert.equal(local.cy, 200);
});

test('computeOverlayButtonSlots guarantees zero collisions with all 40 Turkish river pins and corner controls', () => {
  const mapW = 828;
  const mapH = 340;
  const bounds = { left: 0, top: 0, right: mapW, bottom: mapH };

  // Project all 40 Turkish river pins onto an 828x340 mobile landscape map canvas
  const pins = RIVERS.map((r) => {
    const geom = DEFAULT_RIVER_GEOMETRY[r.id];
    return {
      id: r.id,
      x: (geom.pinX / MAP_IMAGE_WIDTH) * mapW,
      y: (geom.pinY / MAP_IMAGE_HEIGHT) * mapH,
    };
  });

  const reservedRects = [
    { x: mapW - 108, y: 4, width: 104, height: 28 },
    { x: mapW - 124, y: mapH - 30, width: 120, height: 28 },
  ];

  const pinSafeRadius = 17;
  const slots = computeOverlayButtonSlots(bounds, pins, {
    reservedRects,
    pinSafeRadius,
    desiredCount: pins.length,
  });

  assert.ok(slots.length >= 12, `Expected at least 12 clean slots on 828x340 map, got ${slots.length}`);

  // Verify ZERO slot overlaps ANY pin safety box, reserved rect, or other slot
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    assert.ok(s.x >= bounds.left && s.x + s.width <= bounds.right);
    assert.ok(s.y >= bounds.top && s.y + s.height <= bounds.bottom);

    for (const pin of pins) {
      const hitsPin = rectsIntersectWithGap(
        s.x,
        s.y,
        s.width,
        s.height,
        pin.x - pinSafeRadius,
        pin.y - pinSafeRadius,
        pinSafeRadius * 2,
        pinSafeRadius * 2,
        0
      );
      assert.equal(hitsPin, false, `Overlay slot ${i} collided with pin ${pin.id}`);
    }

    for (const obs of reservedRects) {
      const hitsObs = rectsIntersectWithGap(
        s.x,
        s.y,
        s.width,
        s.height,
        obs.x,
        obs.y,
        obs.width,
        obs.height,
        0
      );
      assert.equal(hitsObs, false, `Overlay slot ${i} collided with reserved control rect`);
    }

    for (let j = i + 1; j < slots.length; j++) {
      const other = slots[j];
      const hitsOther = rectsIntersectWithGap(
        s.x,
        s.y,
        s.width,
        s.height,
        other.x,
        other.y,
        other.width,
        other.height,
        0
      );
      assert.equal(hitsOther, false, `Overlay slot ${i} collided with slot ${j}`);
    }
  }
});

test('Turkey bays and peninsulas module has all 25 entries including Kuşadası, Güllük, Mersin bays and Dilek Peninsula', () => {
  const baysModule = ATLAS_MODULES_BY_ID['turkiye-korfez-yarimada'];
  assert.equal(baysModule.entries.length, 25);

  const expectedIds = [
    'antalya-korfezi',
    'mersin-korfezi',
    'iskenderun-korfezi',
    'catalca-yarimadasi',
    'kocaeli-yarimadasi',
    'datca-yarimadasi',
    'bodrum-yarimadasi',
    'gelibolu-yarimadasi',
    'biga-yarimadasi',
    'kusadasi-korfezi',
    'gulluk-korfezi',
    'gokova-korfezi',
    'fethiye-korfezi',
    'izmir-korfezi',
    'candarli-korfezi',
    'izmit-korfezi',
    'gemlik-korfezi',
    'saros-korfezi',
    'edremit-korfezi',
    'teke-yarimadasi',
    'taseli-yarimadasi',
    'kapidag-yarimadasi',
    'sinop-yarimadasi',
    'cesme-karaburun',
    'dilek-yarimadasi',
  ];

  const actualIds = new Set(baysModule.entries.map((e) => e.id));
  for (const id of expectedIds) {
    assert.ok(actualIds.has(id), `Missing separated bay/peninsula entry: ${id}`);
  }

  assert.equal(
    ATLAS_MODULES_BY_ID['turkiye-akarsulari'].coverImage,
    '/assets/landforms/firat.jpg'
  );
  assert.equal(
    ATLAS_MODULES_BY_ID['turkiye-daglari'].coverImage,
    '/assets/landforms/kackar-daglari.jpg'
  );
  assert.equal(
    ATLAS_MODULES_BY_ID['turkiye-ovalari'].coverImage,
    '/assets/landforms/turkiye-ovalari-cover.jpg'
  );
  assert.equal(
    ATLAS_MODULES_BY_ID['turkiye-platolari'].coverImage,
    '/assets/landforms/uzunyayla-platosu.jpg'
  );
});

test('Turkey mountains module contains all 32 split and newly requested mountain ranges', () => {
  const mtModule = ATLAS_MODULES_BY_ID['turkiye-daglari'];
  assert.equal(mtModule.entries.length, 32);

  const requiredIds = [
    'bolkar-daglari',
    'aladaglar',
    'kaz-daglari',
    'madra-yunt-daglari',
    'kure-daglari',
    'ilgaz-daglari',
    'koroglu-daglari',
    'aydin-daglari',
    'bozdaglar',
    'canik-daglari',
    'samanli-daglari',
    'mentese-daglari',
    'akdaglar',
    'sogut-daglari',
    'sultan-daglari',
    'emir-daglari',
    'murat-dagi',
    'tahtali-daglari',
    'malatya-daglari',
    'palandoken-daglari',
    'allahuekber-daglari',
    'aras-guneyi-daglari',
    'van-dogusu-daglari',
    'munzur-daglari',
    'yildiz-daglari',
    'otlukbeli-daglari',
    'mescit-daglari',
    'guneydogu-toroslar',
  ];

  const ids = new Set(mtModule.entries.map((e) => e.id));
  for (const id of requiredIds) {
    assert.ok(ids.has(id), `Missing Turkey mountain entry: ${id}`);
  }
});

test('Turkey plains and plateaus are separated into two dedicated modules (20 plains and 13 plateaus)', () => {
  const plainsModule = ATLAS_MODULES_BY_ID['turkiye-ovalari'];
  const plateausModule = ATLAS_MODULES_BY_ID['turkiye-platolari'];
  assert.equal(plainsModule.entries.length, 20);
  assert.equal(plateausModule.entries.length, 13);

  const requiredPlains = [
    'cukurova-deltasi',
    'bafra-ovasi',
    'carsamba-ovasi',
    'ergene-ovasi',
    'buyuk-menderes-ovasi',
    'kucuk-menderes-ovasi',
    'sakarya-ovasi',
    'bursa-ovasi',
    'antalya-ovasi',
    'yuksekova',
    'mus-ovasi',
    'aksaray-ovasi',
  ];
  const plainIds = new Set(plainsModule.entries.map((e) => e.id));
  for (const id of requiredPlains) {
    assert.ok(plainIds.has(id), `Missing Turkey plain entry: ${id}`);
  }

  const requiredPlateaus = [
    'uzunyayla-platosu',
    'teke-platosu',
    'catalca-platosu',
    'kocaeli-platosu',
    'obruk-platosu',
    'haymana-platosu',
    'gaziantep-platosu',
    'sanliurfa-platosu',
    'taseli-platosu',
    'erzurum-kars-platosu',
  ];
  const plateauIds = new Set(plateausModule.entries.map((e) => e.id));
  assert.equal(plateauIds.has('gaziantep-sanliurfa-platolari'), false);
  for (const id of requiredPlateaus) {
    assert.ok(plateauIds.has(id), `Missing Turkey plateau entry: ${id}`);
  }
});

