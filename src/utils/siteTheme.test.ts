import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BACKGROUND_COLOR_SCALE,
  CARD_COLOR_SCALE,
  DEFAULT_SITE_THEME,
  HEADING_COLOR_SCALE,
  NAVBAR_COLOR_SCALE,
  SITE_THEME_PRESETS,
  computeContrastRatio,
  countCustomizedThemeSlots,
  findSwatchName,
  getContrastFeedback,
  isDefaultSiteTheme,
  normalizeHexColor,
  parseSiteTheme,
  sanitizeSiteTheme,
  serializeSiteTheme,
} from './siteTheme';

test('normalizeHexColor validates and normalizes 3-digit and 6-digit hex strings', () => {
  assert.equal(normalizeHexColor('#E0E2E5'), '#e0e2e5');
  assert.equal(normalizeHexColor('  #FFF  '), '#ffffff');
  assert.equal(normalizeHexColor('#0f172a'), '#0f172a');
  assert.equal(normalizeHexColor('red'), null);
  assert.equal(normalizeHexColor('#gggggg'), null);
  assert.equal(normalizeHexColor('#123456; background: url(evil)'), null);
  assert.equal(normalizeHexColor(null), null);
});

test('sanitizeSiteTheme falls back safely per field when invalid values are provided', () => {
  assert.deepEqual(sanitizeSiteTheme(null), DEFAULT_SITE_THEME);
  assert.deepEqual(sanitizeSiteTheme({}), DEFAULT_SITE_THEME);

  const partial = sanitizeSiteTheme({
    background: '#C9CFD5',
    card: 'not-a-color',
    heading: '#0C4A6E',
  });
  assert.deepEqual(partial, {
    background: '#c9cfd5',
    card: DEFAULT_SITE_THEME.card,
    heading: '#0c4a6e',
    navbar: DEFAULT_SITE_THEME.navbar,
  });
});

test('parseSiteTheme and serializeSiteTheme round-trip customized colors cleanly', () => {
  const custom = {
    background: '#dfe7e3',
    card: '#fdfbf7',
    heading: '#065f46',
    navbar: '#edf6ff',
  };
  const json = serializeSiteTheme(custom);
  assert.deepEqual(parseSiteTheme(json), custom);
  assert.deepEqual(parseSiteTheme('{broken-json'), DEFAULT_SITE_THEME);
  assert.equal(isDefaultSiteTheme(DEFAULT_SITE_THEME), true);
  assert.equal(isDefaultSiteTheme(custom), false);
  assert.equal(countCustomizedThemeSlots(DEFAULT_SITE_THEME), 0);
  assert.equal(countCustomizedThemeSlots(custom), 4);
});

test('computeContrastRatio and getContrastFeedback report accurate WCAG levels', () => {
  const maxContrast = computeContrastRatio('#000000', '#ffffff');
  assert.equal(maxContrast, 21);

  const defaultFeedback = getContrastFeedback(
    DEFAULT_SITE_THEME.heading,
    DEFAULT_SITE_THEME.card
  );
  assert.equal(defaultFeedback.level, 'yuksek');
  assert.ok(defaultFeedback.ratio >= 15);

  const lowFeedback = getContrastFeedback('#e2e8f0', '#ffffff');
  assert.equal(lowFeedback.level, 'dusuk');
  assert.ok(lowFeedback.ratio < 4.5);
});

test('all color scales and presets use valid normalized hex values', () => {
  for (const swatch of [
    ...BACKGROUND_COLOR_SCALE,
    ...CARD_COLOR_SCALE,
    ...HEADING_COLOR_SCALE,
    ...NAVBAR_COLOR_SCALE,
  ]) {
    assert.equal(normalizeHexColor(swatch.hex), swatch.hex);
  }
  for (const preset of SITE_THEME_PRESETS) {
    assert.deepEqual(sanitizeSiteTheme(preset.colors), preset.colors);
  }
  assert.equal(findSwatchName(BACKGROUND_COLOR_SCALE, '#E0E2E5'), 'Platin Gri');
});
