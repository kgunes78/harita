import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildImageOverrideKey,
  buildSectionKey,
  buildTextOverrideKey,
  clampPopoverPosition,
  formatShortLabel,
  isSafeImageSrc,
  normalizeTextKeySource,
  parseHiddenBlocks,
  parseImageOverrides,
  parseTextOverrides,
  serializeHiddenBlocks,
  serializeImageOverrides,
  serializeTextOverrides,
} from './textOverrides';

test('normalizeTextKeySource, buildTextOverrideKey, and buildSectionKey produce deterministic keys', () => {
  assert.equal(normalizeTextKeySource('  Eşleştir,   öğren.\n '), 'Eşleştir, öğren.');
  const k1 = buildTextOverrideKey('anasayfa', 'P', '  15 Temel Atlas Modülü  ');
  const k2 = buildTextOverrideKey('anasayfa', 'p', '15 Temel Atlas Modülü');
  const k3 = buildTextOverrideKey('dunya', 'p', '15 Temel Atlas Modülü');
  assert.equal(k1, k2);
  assert.notEqual(k1, k3);
  assert.ok(k1.startsWith('anasayfa::p::'));

  const s1 = buildSectionKey('anasayfa', 'SECTION', 'Konu Testi ve Sorular');
  const s2 = buildSectionKey('anasayfa', 'section', 'Konu Testi ve Sorular');
  assert.equal(s1, s2);
  assert.ok(s1.startsWith('sec::anasayfa::section::'));
});

test('parseTextOverrides and parseHiddenBlocks validate JSON cleanly and ignore corrupt data', () => {
  assert.deepEqual(parseTextOverrides(null), {});
  assert.deepEqual(parseTextOverrides('{broken json'), {});
  assert.deepEqual(parseHiddenBlocks('["array"]'), {});

  const serialized = serializeTextOverrides({
    'home:hero-card-title': 'Eşleştir, öğren.',
    'anasayfa::h1::abc': 'Yeni Başlık',
  });
  assert.deepEqual(parseTextOverrides(serialized), {
    'home:hero-card-title': 'Eşleştir, öğren.',
    'anasayfa::h1::abc': 'Yeni Başlık',
  });

  const hiddenRaw = serializeHiddenBlocks({
    'sec::home:hero-image': 'Bölüm: Kapak Görseli',
    'home:hero-subtitle': 'Yazı: Akarsulardan…',
  });
  assert.deepEqual(parseHiddenBlocks(hiddenRaw), {
    'sec::home:hero-image': 'Bölüm: Kapak Görseli',
    'home:hero-subtitle': 'Yazı: Akarsulardan…',
  });

  assert.equal(formatShortLabel('Kısa metin', 20), 'Kısa metin');
  assert.equal(formatShortLabel('Oldukça uzun bir bölüm başlığı örneği', 16).length, 16);
  assert.ok(formatShortLabel('Oldukça uzun bir bölüm başlığı örneği', 16).endsWith('…'));
});

test('isSafeImageSrc and parseImageOverrides accept safe URLs/raster data URIs and reject dangerous schemes', () => {
  assert.equal(isSafeImageSrc('/assets/aistudio/image_1a02e57b.png'), true);
  assert.equal(isSafeImageSrc('https://example.com/photo.jpg'), true);
  assert.equal(isSafeImageSrc('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isSafeImageSrc('javascript:alert(1)'), false);
  assert.equal(isSafeImageSrc('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isSafeImageSrc('data:text/html;base64,PHNjcmlwdD4='), false);
  assert.equal(isSafeImageSrc('//evil.example/x.png'), false);
  assert.equal(isSafeImageSrc(''), false);

  const key = buildImageOverrideKey('/src/assets/images/test.jpg');
  assert.ok(key.startsWith('img::src::'));
  assert.equal(
    buildImageOverrideKey('/assets/landforms/namib-colu.jpg?v=20261212'),
    buildImageOverrideKey('/assets/landforms/namib-colu.jpg')
  );

  const raw = serializeImageOverrides({
    'img::home:hero-cover': {
      src: '/assets/aistudio/image_1a02e57b.png',
      label: 'Anasayfa Kapak Görseli',
    },
  });
  const parsed = parseImageOverrides(raw);
  assert.equal(parsed['img::home:hero-cover']?.src, '/assets/aistudio/image_1a02e57b.png');

  const withUnsafe = parseImageOverrides(
    JSON.stringify({
      good: { src: 'https://example.com/a.jpg', label: 'Good' },
      badJs: { src: 'javascript:alert(1)', label: 'Bad' },
      badSvg: { src: 'data:image/svg+xml;base64,PHN2Zz4=' },
    })
  );
  assert.deepEqual(Object.keys(withUnsafe), ['good']);
});

test('clampPopoverPosition keeps inline editor popover inside viewport bounds', () => {
  const pos1 = clampPopoverPosition(
    { left: 100, top: 200, bottom: 230, width: 200 },
    360,
    180,
    1280,
    800
  );
  assert.equal(pos1.left, 100);
  assert.equal(pos1.top, 238);

  const pos2 = clampPopoverPosition(
    { left: 1150, top: 720, bottom: 750, width: 120 },
    360,
    180,
    1280,
    800
  );
  assert.equal(pos2.left, 1280 - 360 - 12);
  assert.equal(pos2.top, 720 - 180 - 8);
});
