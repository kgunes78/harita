import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ATLAS_MODULES } from '../data/atlasModules';
import { RIVERS } from '../data/rivers';
import {
  LANDMARK_PHOTO_BY_ID,
  getAtlasEntryPhoto,
  getRiverLandformPhoto,
} from './landformMedia';

function assertValidPublicJpeg(publicUrl: string, label: string) {
  assert.ok(
    publicUrl.startsWith('/assets/landforms/'),
    `${label} should use a landmark-specific asset under /assets/landforms/, got ${publicUrl}`
  );
  const absPath = path.join(process.cwd(), 'public', publicUrl.replace(/^\//, ''));
  assert.ok(fs.existsSync(absPath), `Missing landmark image file for ${label}: ${absPath}`);
  const buf = fs.readFileSync(absPath);
  assert.ok(buf.length >= 15000, `Landmark image too small (${buf.length} bytes) for ${label}`);
  assert.equal(buf[0], 0xff, `Invalid JPEG header byte 0 for ${label}`);
  assert.equal(buf[1], 0xd8, `Invalid JPEG header byte 1 for ${label}`);
}

test('all 40 Turkish rivers resolve to their own unique authentic landmark JPEG on disk', () => {
  const seenSrcs = new Set<string>();
  for (const river of RIVERS) {
    const photo = getRiverLandformPhoto(river);
    assert.equal(photo.src, `/assets/landforms/${river.id}.jpg`);
    assertValidPublicJpeg(photo.src, `river:${river.id}`);
    assert.ok(!seenSrcs.has(photo.src), `Duplicate photo src for river ${river.id}`);
    seenSrcs.add(photo.src);
    assert.ok(photo.alt.includes(river.name));
    assert.ok(photo.caption.includes(river.name));
  }
  assert.equal(seenSrcs.size, RIVERS.length);
});

test('all 282 entries across all 14 non-river atlas modules resolve to unique landmark JPEGs', () => {
  const nonRiverModules = ATLAS_MODULES.filter(
    (m) => m.id !== 'turkiye-akarsulari'
  );
  assert.equal(nonRiverModules.length, 14);

  const seenSrcs = new Set<string>();
  let totalEntries = 0;

  for (const mod of nonRiverModules) {
    assert.ok(mod.entries.length > 0, `Module ${mod.id} should have entries`);
    for (const entry of mod.entries) {
      totalEntries += 1;
      const photo = getAtlasEntryPhoto(mod.id, entry);
      assert.equal(photo.src, `/assets/landforms/${entry.id}.jpg`);
      assertValidPublicJpeg(photo.src, `${mod.id}/${entry.id}`);
      assert.ok(!seenSrcs.has(photo.src), `Duplicate photo src for ${mod.id}/${entry.id}`);
      seenSrcs.add(photo.src);
      assert.ok(photo.alt.includes(entry.name));
      assert.ok(photo.caption.includes(entry.name));
    }
  }

  assert.equal(totalEntries, 282);
  assert.equal(Object.keys(LANDMARK_PHOTO_BY_ID).length, RIVERS.length + totalEntries);
});

test('explicit user examples and newly added landmarks resolve to dedicated photos', () => {
  const checks: [string, string][] = [
    ['turkiye-volkanik-daglari', 'kula-volkanlari'],
    ['turkiye-volkanik-daglari', 'agri-dagi'],
    ['turkiye-volkanik-daglari', 'nemrut-volkani'],
    ['turkiye-volkanik-daglari', 'uludag-batolit'],
    ['turkiye-ovalari', 'cukurova-deltasi'],
    ['turkiye-ovalari', 'konya-ovasi'],
    ['turkiye-ovalari', 'ergene-ovasi'],
    ['turkiye-ovalari', 'buyuk-menderes-ovasi'],
    ['turkiye-ovalari', 'kucuk-menderes-ovasi'],
    ['turkiye-ovalari', 'sakarya-ovasi'],
    ['turkiye-ovalari', 'bursa-ovasi'],
    ['turkiye-ovalari', 'antalya-ovasi'],
    ['turkiye-ovalari', 'yuksekova'],
    ['turkiye-ovalari', 'mus-ovasi'],
    ['turkiye-ovalari', 'aksaray-ovasi'],
    ['turkiye-platolari', 'erzurum-kars-platosu'],
    ['turkiye-platolari', 'uzunyayla-platosu'],
    ['turkiye-platolari', 'teke-platosu'],
    ['turkiye-platolari', 'catalca-platosu'],
    ['turkiye-platolari', 'kocaeli-platosu'],
    ['turkiye-platolari', 'obruk-platosu'],
    ['turkiye-platolari', 'haymana-platosu'],
    ['turkiye-platolari', 'gaziantep-platosu'],
    ['turkiye-platolari', 'sanliurfa-platosu'],
    ['turkiye-korfez-yarimada', 'antalya-korfezi'],
    ['turkiye-korfez-yarimada', 'mersin-korfezi'],
    ['turkiye-korfez-yarimada', 'iskenderun-korfezi'],
    ['turkiye-korfez-yarimada', 'kusadasi-korfezi'],
    ['turkiye-korfez-yarimada', 'gulluk-korfezi'],
    ['turkiye-korfez-yarimada', 'dilek-yarimadasi'],
    ['turkiye-korfez-yarimada', 'bodrum-yarimadasi'],
    ['turkiye-korfez-yarimada', 'taseli-yarimadasi'],
    ['turkiye-daglari', 'bolkar-daglari'],
    ['turkiye-daglari', 'aladaglar'],
    ['turkiye-daglari', 'kure-daglari'],
    ['turkiye-daglari', 'ilgaz-daglari'],
    ['turkiye-daglari', 'koroglu-daglari'],
    ['turkiye-daglari', 'kaz-daglari'],
    ['turkiye-daglari', 'bozdaglar'],
    ['turkiye-daglari', 'aydin-daglari'],
    ['turkiye-daglari', 'canik-daglari'],
    ['turkiye-daglari', 'munzur-daglari'],
    ['turkiye-daglari', 'guneydogu-toroslar'],
    ['turkiye-golleri', 'tuz-golu'],
    ['turkiye-golleri', 'acigol'],
    ['turkiye-golleri', 'burdur-golu'],
    ['turkiye-golleri', 'seyfe-golu'],
    ['dunya-kanal-bogaz', 'panama-kanali'],
    ['dunya-kanal-bogaz', 'umit-burnu'],
    ['dunya-kanal-bogaz', 'luzon-bogazi'],
    ['dunya-kanal-bogaz', 'makassar-bogazi'],
    ['dunya-ulkeleri', 'isvicre'],
    ['dunya-ulkeleri', 'fransa'],
    ['dunya-ulkeleri', 'kuba'],
    ['dunya-daglari', 'hindikus-daglari'],
    ['dunya-onemli-bolgeleri', 'amazon-havzasi'],
    ['dunya-onemli-bolgeleri', 'kongo-havzasi'],
    ['dunya-deniz-korfez', 'alaska-korfezi'],
    ['dunya-deniz-korfez', 'adriyatik-denizi'],
    ['dunya-colleri', 'sahra-colu'],
    ['dunya-colleri', 'atacama-colu'],
    ['dunya-colleri', 'gobi-colu'],
    ['dunya-akarsulari', 'ganj'],
    ['dunya-akarsulari', 'indus'],
    ['dunya-akarsulari', 'mississippi'],
    ['dunya-akarsulari', 'missouri'],
    ['dunya-akarsulari', 'obi'],
    ['dunya-akarsulari', 'yenisey'],
    ['dunya-akarsulari', 'lena'],
    ['dunya-akarsulari', 'colorado'],
    ['dunya-akarsulari', 'yukon'],
    ['dunya-akarsulari', 'mackenzie'],
    ['dunya-akarsulari', 'parana'],
    ['dunya-akarsulari', 'rio-de-la-plata'],
    ['dunya-akarsulari', 'orange'],
    ['dunya-akarsulari', 'firat-nehri'],
    ['dunya-akarsulari', 'dicle-nehri'],
    ['dunya-akarsulari', 'brahmaputra'],
    ['dunya-akarsulari', 'mekong'],
    ['dunya-akarsulari', 'hoang-ho'],
    ['dunya-akarsulari', 'amur'],
    ['dunya-akarsulari', 'don'],
    ['dunya-akarsulari', 'dinyeper'],
    ['dunya-akarsulari', 'dinyester'],
    ['dunya-akarsulari', 'amuderya'],
    ['dunya-akarsulari', 'nijer'],
    ['dunya-akarsulari', 'siriderya'],
    ['dunya-akarsulari', 'zambezi'],
    ['dunya-akarsulari', 'darling'],
    ['dunya-akarsulari', 'murray'],
    ['dunya-golleri', 'superior'],
    ['dunya-golleri', 'michigan'],
    ['dunya-golleri', 'huron'],
    ['dunya-golleri', 'erie'],
    ['dunya-golleri', 'ontario'],
    ['dunya-golleri', 'balkas'],
    ['dunya-golleri', 'issik'],
    ['dunya-golleri', 'malavi'],
    ['dunya-golleri', 'onega'],
    ['dunya-golleri', 'ladoga'],
    ['dunya-golleri', 'buyuk-tuz'],
    ['dunya-golleri', 'cad'],
    ['dunya-golleri', 'turkana'],
  ];

  for (const [moduleId, entryId] of checks) {
    const mod = ATLAS_MODULES.find((m) => m.id === moduleId)!;
    assert.ok(mod, `Missing module ${moduleId}`);
    const entry = mod.entries.find((e) => e.id === entryId)!;
    assert.ok(entry, `Missing entry ${entryId} in ${moduleId}`);
    assert.equal(
      getAtlasEntryPhoto(moduleId as Parameters<typeof getAtlasEntryPhoto>[0], entry).src,
      `/assets/landforms/${entryId}.jpg`
    );
  }
});
