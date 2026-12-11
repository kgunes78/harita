import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendPinDigit,
  buildAdminBackupJson,
  countEditsForModule,
  formatOverrideScopeLabel,
  isValidPinInput,
  parseAdminBackupJson,
  removeLastPinDigit,
  sanitizePinInput,
} from './adminPanel';

test('PIN input helpers sanitize, append, backspace, and validate 4-8 digits', () => {
  assert.equal(sanitizePinInput('12a3-4b5'), '12345');
  assert.equal(sanitizePinInput('1234567899'), '12345678');
  assert.equal(appendPinDigit('12', '3'), '123');
  assert.equal(appendPinDigit('12345678', '9'), '12345678');
  assert.equal(appendPinDigit('12', 'x'), '12');
  assert.equal(removeLastPinDigit('123'), '12');
  assert.equal(removeLastPinDigit(''), '');
  assert.equal(isValidPinInput('2580'), true);
  assert.equal(isValidPinInput('258'), false);
});

test('backup export and import round-trips page and map edits safely', () => {
  const json = buildAdminBackupJson({
    textOverrides: { 'home:hero-card-title': 'Yeni Başlık' },
    hiddenBlocks: { 'sec::global:footer': 'Bölüm: Alt Bilgi (Footer)' },
    imageOverrides: {
      'img::home:hero-cover': {
        src: '/assets/aistudio/image_1a02e57b.png',
        label: 'Anasayfa Kapak Görseli',
      },
    },
    riverGeometry: {
      kizilirmak: { pinX: 1000, pinY: 420, branches: [] },
    },
    atlasEdits: {
      'dunya-golleri': {
        baykal: { coords: [108.2, 53.5] },
      },
    },
  });

  const parsed = parseAdminBackupJson(json);
  assert.ok(parsed);
  assert.equal(parsed.textOverrides['home:hero-card-title'], 'Yeni Başlık');
  assert.equal(parsed.hiddenBlocks['sec::global:footer'], 'Bölüm: Alt Bilgi (Footer)');
  assert.equal(
    parsed.imageOverrides['img::home:hero-cover']?.src,
    '/assets/aistudio/image_1a02e57b.png'
  );
  assert.equal(parsed.riverGeometry.kizilirmak.pinX, 1000);
  assert.deepEqual(parsed.atlasEdits['dunya-golleri']?.baykal?.coords, [108.2, 53.5]);

  assert.equal(parseAdminBackupJson('not json'), null);
  assert.equal(parseAdminBackupJson('{"unrelated": 123}'), null);
});

test('countEditsForModule and formatOverrideScopeLabel work across scopes', () => {
  assert.equal(
    countEditsForModule(
      'turkiye-akarsulari',
      { kizilirmak: { pinX: 1, pinY: 2, branches: [] } },
      {}
    ),
    1
  );
  assert.equal(
    countEditsForModule(
      'dunya-golleri',
      {},
      { 'dunya-golleri': { baykal: { coords: [108, 53] }, ladoga: { coords: [31, 61] } } }
    ),
    2
  );
  assert.equal(formatOverrideScopeLabel('home:hero-card-title'), 'Anasayfa');
  assert.equal(formatOverrideScopeLabel('sec::global:footer'), 'Genel');
  assert.equal(
    formatOverrideScopeLabel('atlas:dunya-golleri::h1::abc'),
    'Dunya Golleri'
  );
});
