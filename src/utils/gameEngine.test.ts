import test from 'node:test';
import assert from 'node:assert/strict';
import { RIVERS, RIVERS_BY_ID } from '../data/rivers';
import {
  DEFAULT_RIVER_GEOMETRY,
  MAP_IMAGE_HEIGHT,
  MAP_IMAGE_WIDTH,
} from '../data/riverMapGeometry';
import { EXAM_PACKS, QUIZ_QUESTIONS } from '../data/exams';
import {
  ALL_OSYM_EXAM_PACKS,
  ALL_OSYM_QUIZ_QUESTIONS,
  filterOsymQuestionsByExamType,
  getOsymQuestionsForModule,
} from '../data/osymQuestions';
import { LEARNING_UNITS } from '../data/curriculum';
import { ATLAS_MODULES, ATLAS_MODULES_BY_ID } from '../data/atlasModules';
import { ATLAS_MAP_CONFIGS } from '../data/atlasMapFeatures';
import {
  PUBLISHED_DEFAULT_ATLAS_CATALOG_OVERRIDES,
  PUBLISHED_DEFAULT_ATLAS_EDITS,
  PUBLISHED_DEFAULT_HIDDEN_BLOCKS,
  PUBLISHED_DEFAULT_RIVER_GEOMETRY,
  PUBLISHED_DEFAULT_TEXT_OVERRIDES,
} from '../data/publishedDefaults';
import {
  EDITOR_MAX_ZOOM,
  WORLD_MAP_HEIGHT,
  WORLD_MAP_WIDTH,
  appendAtlasLineBranch,
  computeAtlasEditorVisualMetrics,
  getWorldBaseMapData,
  insertAtlasLineVertex,
  moveAtlasLineVertex,
  moveAtlasPinOnly,
  parseCustomAtlasEdits,
  parseCustomAtlasPins,
  projectFeaturePoint,
  removeAtlasLineBranch,
  removeAtlasLineVertex,
  replaceAtlasLineBranches,
  scaleAtlasZoneByFactor,
  scaleAtlasZoneFromHandle,
  simplifyAtlasSvgPoints,
  stepMapZoom,
  subdivideLongestAtlasLine,
  translateAtlasFeatureSvgDelta,
} from './atlasMapEngine';
import {
  branchesToSvgPath,
  calculateAccuracy,
  calculateGameScore,
  computeBasinMastery,
  filterRivers,
  formatTimer,
  getInitialTimerSeconds,
  getWeakestRivers,
  gradeQuiz,
  insertVertexAt,
  isGeometryCustomized,
  moveVertexAt,
  parseCustomGeometry,
  parseStoredProgress,
  removeBranchAt,
  removeVertexAt,
  simplifyPolyline,
  splitRiversAlphabetically,
  translateRiverGeometry,
} from './gameEngine';

test('dataset contains 40 rivers with Uluçay rename and all 10 newly added rivers', () => {
  assert.equal(RIVERS.length, 40);
  const pins = new Set(RIVERS.map((r) => r.pinNumber));
  assert.equal(pins.size, 40);
  assert.equal(RIVERS_BY_ID.kizilirmak.pinNumber, 13);
  assert.equal(RIVERS_BY_ID.delicay.pinNumber, 19);
  assert.equal(RIVERS_BY_ID.botan.name, 'Uluçay');
  assert.equal(
    RIVERS.some((r) => r.name === 'Botan'),
    false
  );

  const addedNames = [
    'Zap',
    'Zamantı',
    'Devrez',
    'Gökırmak',
    'Tarsus',
    'Eşen',
    'Köprü',
    'Manavgat',
    'Çekerek',
    'Peri',
  ];
  for (const name of addedNames) {
    assert.ok(
      RIVERS.some((r) => r.name === name),
      `Expected newly added river "${name}" in RIVERS`
    );
  }
});

test('all 40 rivers have valid pin coordinates and traced vector branches inside 2005x1062 map', () => {
  for (const river of RIVERS) {
    const geom = DEFAULT_RIVER_GEOMETRY[river.id];
    assert.ok(geom, `Missing geometry for ${river.id}`);
    assert.ok(
      geom.pinX > 0 && geom.pinX < MAP_IMAGE_WIDTH,
      `${river.name} pinX=${geom.pinX} out of bounds`
    );
    assert.ok(
      geom.pinY > 0 && geom.pinY < MAP_IMAGE_HEIGHT,
      `${river.name} pinY=${geom.pinY} out of bounds`
    );
    assert.ok(geom.branches.length >= 1, `${river.name} must have >=1 branch`);
    const path = branchesToSvgPath(geom.branches);
    assert.ok(path.startsWith('M ') && path.includes(' L '), `Invalid SVG path for ${river.name}`);
  }
});

test('all 15 Turkey and World atlas modules exist with complete content including separated Türkiye Ovaları and Türkiye Platoları', () => {
  assert.equal(ATLAS_MODULES.length, 15);
  const titles = ATLAS_MODULES.map((m) => m.title);
  const expectedTitles = [
    'Türkiye Akarsuları',
    'Türkiye Gölleri',
    'Türkiye Dağları',
    'Türkiye Volkanik Dağları',
    'Türkiye Ovaları',
    'Türkiye Platoları',
    'Türkiye Körfez ve Yarımadaları',
    'Dünya Akarsuları',
    'Dünya Gölleri',
    'Dünya Dağları',
    'Dünya Deniz ve Körfezleri',
    'Dünya Ülkeleri',
    'Dünya Önemli Bölgeleri',
    'Dünya Kanal ve Boğazları',
    'Dünya Çölleri',
  ];
  assert.deepEqual(titles, expectedTitles);
  for (const mod of ATLAS_MODULES) {
    if (mod.id !== 'turkiye-akarsulari') {
      assert.ok(mod.entries.length >= 9, `${mod.title} should have curated entries`);
      assert.ok(mod.quiz.length >= 3, `${mod.title} should have quiz questions`);
    }
  }
});

test('polyline simplification and fine-grained vertex/branch editing helpers work cleanly', () => {
  const raw = [
    { x: 100, y: 100 },
    { x: 102, y: 101 },
    { x: 120, y: 105 },
    { x: 123, y: 106 },
    { x: 150, y: 120 },
  ];
  const simplified = simplifyPolyline(raw, 14);
  assert.equal(simplified.length, 3);

  const branches = [
    [
      { x: 100, y: 100 },
      { x: 200, y: 200 },
    ],
    [
      { x: 150, y: 150 },
      { x: 250, y: 180 },
    ],
  ];

  const moved = moveVertexAt(branches, 0, 1, { x: 215, y: 205 });
  assert.deepEqual(moved[0][1], { x: 215, y: 205 });

  const inserted = insertVertexAt(moved, 0, 0, { x: 155, y: 152 });
  assert.equal(inserted[0].length, 3);
  assert.deepEqual(inserted[0][1], { x: 155, y: 152 });

  const removedPt = removeVertexAt(inserted, 0, 1);
  assert.equal(removedPt[0].length, 2);
  const stillTwo = removeVertexAt(removedPt, 0, 0);
  assert.equal(stillTwo[0].length, 2);

  const removedBranch = removeBranchAt(branches, 1);
  assert.equal(removedBranch.length, 1);
  assert.equal(removeBranchAt(removedBranch, 0).length, 1);
});

test('custom geometry serialization validates bounds and detects edits', () => {
  const custom = {
    kizilirmak: {
      pinX: 910,
      pinY: 510,
      branches: [
        [
          { x: 900, y: 500 },
          { x: 950, y: 480 },
        ],
      ],
    },
  };
  const parsed = parseCustomGeometry(JSON.stringify(custom));
  assert.equal(parsed.kizilirmak.pinX, 910);
  assert.equal(isGeometryCustomized('kizilirmak', parsed), true);
  assert.equal(isGeometryCustomized('meric', parsed), false);
  assert.deepEqual(parseCustomGeometry('not valid json'), {});
});

test('filterRivers supports Turkish case-insensitive search and basin filters', () => {
  const karadeniz = filterRivers(RIVERS, 'karadeniz', '');
  assert.equal(karadeniz.length, 13);

  const akdeniz = filterRivers(RIVERS, 'akdeniz', '');
  assert.equal(akdeniz.length, 11);

  const basra = filterRivers(RIVERS, 'basra', '');
  assert.equal(basra.length, 7);

  const marmara = filterRivers(RIVERS, 'marmara', '');
  assert.equal(marmara.length, 1);
  assert.equal(marmara[0].id, 'susurluk');

  const queryMatch = filterRivers(RIVERS, 'tumu', 'uluçay');
  assert.equal(queryMatch.length, 1);
  assert.equal(queryMatch[0].name, 'Uluçay');
});

test('splitRiversAlphabetically splits 40 rivers cleanly into 20 left and 20 right', () => {
  const { left, right } = splitRiversAlphabetically(RIVERS);
  assert.equal(left.length, 20);
  assert.equal(right.length, 20);
  assert.equal(left[0].name, 'Aksu');
});

test('scoring, accuracy, and timer helpers calculate deterministically', () => {
  assert.equal(getInitialTimerSeconds(40, 'eslestirme'), 180);
  assert.equal(getInitialTimerSeconds(12, 'haritada-bul'), 180);
  assert.equal(getInitialTimerSeconds(40, 'kesif'), 0);
  assert.equal(getInitialTimerSeconds(40, 'duzenle'), 0);
  assert.equal(formatTimer(180), '03:00');

  const perfectScore = calculateGameScore({
    correctCount: 40,
    totalCount: 40,
    wrongAttempts: 0,
    hintsUsed: 0,
    bestStreak: 10,
  });
  assert.equal(perfectScore, 100);
  assert.equal(calculateAccuracy(8, 2), 80);
});

test('quiz grading, mastery, curriculum, and weak-river tracking work accurately', () => {
  assert.equal(LEARNING_UNITS.length, 6);
  const sampleQs = QUIZ_QUESTIONS.slice(0, 4);
  const answers: Record<string, number> = {
    [sampleQs[0].id]: sampleQs[0].correctIndex,
    [sampleQs[1].id]: sampleQs[1].correctIndex,
    [sampleQs[2].id]: sampleQs[2].correctIndex,
    [sampleQs[3].id]: (sampleQs[3].correctIndex + 1) % 4,
  };
  const graded = gradeQuiz(answers, sampleQs);
  assert.equal(graded.scorePct, 75);

  const mastery = computeBasinMastery(RIVERS, ['susurluk', 'aras']);
  assert.equal(mastery.marmara.pct, 100);
  assert.equal(mastery.hazar.pct, 50);

  assert.deepEqual(parseStoredProgress('{bad').completedUnitIds, []);
  const weak = getWeakestRivers(RIVERS, { kizilirmak: 3, firat: 1 });
  assert.equal(weak[0].river.id, 'kizilirmak');
});

test('Türkiye Gölleri includes all 25 lakes including Acıgöl, Burdur Gölü, and Seyfe Gölü', () => {
  const lakesMod = ATLAS_MODULES_BY_ID['turkiye-golleri'];
  assert.equal(lakesMod.entries.length, 25);
  const names = new Set(lakesMod.entries.map((e) => e.name));
  const required = [
    'Büyükçekmece Gölü',
    'Durusu (Terkos) Gölü',
    'Çıldır Gölü',
    'Marmara Gölü',
    'Köyceğiz Gölü',
    'Uluabat (Apolyont) Gölü',
    'Eber Gölü',
    'Erçek Gölü',
    'Hazar Gölü',
    'Akşehir Gölü',
    'Balık Gölü',
    'Acıgöl',
    'Burdur Gölü',
    'Seyfe Gölü',
  ];
  for (const name of required) {
    assert.ok(names.has(name), `Missing Turkish lake: ${name}`);
  }
  assert.ok(!names.has('Büyükçekmece ve Durusu (Terkos)'));
});

test('all 9 non-river atlas modules have complete MEB interactive maps with valid projections and non-overlapping pins', () => {
  const worldBase = getWorldBaseMapData();
  const worldCountryIds = new Set(worldBase.countries.map((c) => c.id));
  assert.ok(worldCountryIds.size >= 150);

  for (const mod of ATLAS_MODULES) {
    if (mod.id === 'turkiye-akarsulari') continue;
    const cfg = ATLAS_MAP_CONFIGS[mod.id as keyof typeof ATLAS_MAP_CONFIGS];
    assert.ok(cfg, `Missing map config for ${mod.id}`);
    assert.ok(!cfg.mebSourceText.includes('MEB'), `Unexpected MEB text in ${mod.id}`);
    assert.equal(cfg.features.length, mod.entries.length, `Feature count mismatch in ${mod.id}`);

    const entryIds = new Set(mod.entries.map((e) => e.id));
    const projectedPins: { id: string; x: number; y: number }[] = [];

    const usePixelSpace = cfg.kind === 'turkiye' || Boolean(cfg.customImageSrc);
    cfg.features.forEach((f, idx) => {
      assert.equal(f.pinNumber, idx + 1, `Sequential pin mismatch in ${mod.id}`);
      assert.ok(entryIds.has(f.entryId), `Unknown entryId ${f.entryId} in ${mod.id}`);
      const maxW = usePixelSpace
        ? (cfg.customImageWidth ?? MAP_IMAGE_WIDTH)
        : WORLD_MAP_WIDTH;
      const maxH = usePixelSpace
        ? (cfg.customImageHeight ?? MAP_IMAGE_HEIGHT)
        : WORLD_MAP_HEIGHT;
      const [px, py] = projectFeaturePoint(cfg.kind, f.coords, {
        width: maxW,
        height: maxH,
        pixelSpace: usePixelSpace,
      });
      assert.ok(px >= 0 && px <= maxW, `Out-of-bounds X (${px}) for ${f.entryId} in ${mod.id}`);
      assert.ok(py >= 0 && py <= maxH, `Out-of-bounds Y (${py}) for ${f.entryId} in ${mod.id}`);
      if (f.countryIsoId) {
        assert.ok(
          worldCountryIds.has(f.countryIsoId),
          `Missing Natural Earth country polygon for ${f.entryId} (${f.countryIsoId})`
        );
      }
      projectedPins.push({ id: f.entryId, x: px, y: py });
    });

    // Check pairwise spacing so pins do not collide visually (pin diameter is ~32px on Turkey map)
    const minSpacing = cfg.kind === 'turkiye' ? 38 : usePixelSpace ? 34 : 24;
    for (let i = 0; i < projectedPins.length; i++) {
      for (let j = i + 1; j < projectedPins.length; j++) {
        const d = Math.hypot(
          projectedPins[i].x - projectedPins[j].x,
          projectedPins[i].y - projectedPins[j].y
        );
        assert.ok(
          d >= minSpacing,
          `Pins ${projectedPins[i].id} & ${projectedPins[j].id} too close (${Math.round(d)}px < ${minSpacing}px) in ${mod.id}`
        );
      }
    }
  }
});

test('custom atlas pin persistence parses valid entries and ignores corrupt JSON', () => {
  assert.deepEqual(parseCustomAtlasPins('{corrupt'), {});
  const valid = parseCustomAtlasPins(
    JSON.stringify({
      'turkiye-golleri': {
        'van-golu': [1750, 505],
        bad: ['x', 1],
      },
    })
  );
  assert.deepEqual(valid, {
    'turkiye-golleri': {
      'van-golu': [1750, 505],
    },
  });
});

test('expanded world atlas modules reflect all user dataset additions, splits, and removals', () => {
  // 1. Dünya Kanal ve Boğazları (15 entries)
  const canals = ATLAS_MODULES_BY_ID['dunya-kanal-bogaz'];
  assert.equal(canals.entries.length, 15);
  const canalIds = new Set(canals.entries.map((e) => e.id));
  for (const id of ['umit-burnu', 'luzon-bogazi', 'makassar-bogazi']) {
    assert.ok(canalIds.has(id), `Missing strait/cape ${id}`);
  }

  // 2. Dünya Önemli Bölgeleri (10 entries)
  const regions = ATLAS_MODULES_BY_ID['dunya-onemli-bolgeleri'];
  assert.equal(regions.entries.length, 10);
  const regionIds = new Set(regions.entries.map((e) => e.id));
  assert.ok(regionIds.has('amazon-havzasi'));
  assert.ok(regionIds.has('kongo-havzasi'));
  assert.ok(!regionIds.has('amazon-kongo-havzasi'));
  assert.ok(!regionIds.has('akdeniz-iklim-bolgeleri'));
  const siberia = regions.entries.find((e) => e.id === 'tundra-siberya')!;
  assert.ok(!siberia.name.toLowerCase().includes('kanada'));
  const sahara = regions.entries.find((e) => e.id === 'sahra-col-kusagi')!;
  assert.equal(sahara.name, 'Sahra Çölü');

  // 3. Dünya Dağları (16 entries)
  const mountains = ATLAS_MODULES_BY_ID['dunya-daglari'];
  assert.equal(mountains.entries.length, 16);
  const mountainIds = new Set(mountains.entries.map((e) => e.id));
  for (const id of [
    'apalas-daglari',
    'iskandinav-daglari',
    'kilimanjaro',
    'hindikus-daglari',
    'altay-daglari',
    'tanri-daglari',
    'toros-daglari',
    'elbruz-daglari',
    'karpat-daglari',
  ]) {
    assert.ok(mountainIds.has(id), `Missing mountain ${id}`);
  }
  assert.ok(!mountainIds.has('apalas-iskandinav'));
  assert.ok(!mountainIds.has('kilimanjaro-fuji'));
  assert.ok(!mountains.entries.some((e) => e.name.toLowerCase().includes('fuji')));

  // 4. Dünya Ülkeleri (30 entries)
  const countries = ATLAS_MODULES_BY_ID['dunya-ulkeleri'];
  assert.equal(countries.entries.length, 30);
  const countryIds = new Set(countries.entries.map((e) => e.id));
  for (const id of [
    'isvicre',
    'katar',
    'iran',
    'fas',
    'somali',
    'meksika',
    'sili',
    'venezuela',
    'yeni-zelanda',
    'malezya',
    'endonezya',
    'kazakistan',
    'birlesik-krallik',
    'ispanya',
    'fransa',
    'italya',
    'guney-kore',
    'kuba',
  ]) {
    assert.ok(countryIds.has(id), `Missing country ${id}`);
  }

  // 5. Dünya Deniz ve Körfezleri (16 entries)
  const seas = ATLAS_MODULES_BY_ID['dunya-deniz-korfez'];
  assert.equal(seas.entries.length, 16);
  const seaIds = new Set(seas.entries.map((e) => e.id));
  for (const id of [
    'gine-korfezi',
    'hudson-korfezi',
    'guney-cin-denizi',
    'japon-denizi',
    'alaska-korfezi',
    'aden-korfezi',
    'adriyatik-denizi',
    'tayland-korfezi',
  ]) {
    assert.ok(seaIds.has(id), `Missing sea/gulf ${id}`);
  }
  assert.ok(!seaIds.has('gine-hudson'));
  assert.ok(!seaIds.has('guney-cin-japon'));

  // 5b. Dünya Akarsuları (35 entries + custom blank world rivers map)
  const worldRivers = ATLAS_MODULES_BY_ID['dunya-akarsulari'];
  assert.equal(worldRivers.entries.length, 35);
  assert.equal(
    ATLAS_MAP_CONFIGS['dunya-akarsulari'].customImageSrc,
    '/assets/aistudio/d_nya_nehir_9da762e1.jpg'
  );
  const worldRiverIds = new Set(worldRivers.entries.map((e) => e.id));
  for (const id of [
    'ganj',
    'indus',
    'mississippi',
    'missouri',
    'obi',
    'yenisey',
    'lena',
    'colorado',
    'yukon',
    'mackenzie',
    'parana',
    'rio-de-la-plata',
    'orange',
    'firat-nehri',
    'dicle-nehri',
    'brahmaputra',
    'mekong',
    'hoang-ho',
    'amur',
    'don',
    'dinyeper',
    'dinyester',
    'amuderya',
    'nijer',
    'siriderya',
    'zambezi',
    'darling',
    'murray',
  ]) {
    assert.ok(worldRiverIds.has(id), `Missing world river ${id}`);
  }
  assert.ok(!worldRiverIds.has('ganj-indus'));
  assert.ok(!worldRiverIds.has('obi-yenisey'));

  // 5c. Dünya Gölleri (21 entries: 5 separate Great Lakes + 8 newly added lakes)
  const worldLakes = ATLAS_MODULES_BY_ID['dunya-golleri'];
  assert.equal(worldLakes.entries.length, 21);
  const worldLakeIds = new Set(worldLakes.entries.map((e) => e.id));
  for (const id of [
    'superior',
    'michigan',
    'huron',
    'erie',
    'ontario',
    'balkas',
    'issik',
    'malavi',
    'onega',
    'ladoga',
    'buyuk-tuz',
    'cad',
    'turkana',
  ]) {
    assert.ok(worldLakeIds.has(id), `Missing world lake ${id}`);
  }
  const superiorEntry = worldLakes.entries.find((e) => e.id === 'superior')!;
  assert.equal(superiorEntry.name, 'Superior Gölü');

  // 6. Dedicated Modules: Türkiye Volkanik Dağları (12), Türkiye Ovaları (20), Türkiye Platoları (13), Dünya Çölleri (12)
  const volcanics = ATLAS_MODULES_BY_ID['turkiye-volkanik-daglari'];
  assert.equal(volcanics.entries.length, 12);
  assert.equal(
    ATLAS_MAP_CONFIGS['turkiye-volkanik-daglari'].customImageSrc,
    '/assets/maps/turkiye-volkanik-fiziki-harita.jpg'
  );

  const plains = ATLAS_MODULES_BY_ID['turkiye-ovalari'];
  assert.equal(plains.entries.length, 20);
  assert.equal(
    ATLAS_MAP_CONFIGS['turkiye-ovalari'].customImageSrc,
    '/assets/maps/turkiye-volkanik-fiziki-harita.jpg'
  );
  const plainIds = new Set(plains.entries.map((e) => e.id));
  for (const id of [
    'cukurova-deltasi',
    'bafra-ovasi',
    'carsamba-ovasi',
    'konya-ovasi',
    'igdir-ovasi',
    'harran-altinbasak-ovasi',
    'ergene-ovasi',
    'yuksekova',
  ]) {
    assert.ok(plainIds.has(id), `Missing plain ${id}`);
  }

  const plateaus = ATLAS_MODULES_BY_ID['turkiye-platolari'];
  assert.equal(plateaus.entries.length, 13);
  assert.equal(
    ATLAS_MAP_CONFIGS['turkiye-platolari'].customImageSrc,
    '/assets/maps/turkiye-volkanik-fiziki-harita.jpg'
  );
  const plateauIds = new Set(plateaus.entries.map((e) => e.id));
  for (const id of [
    'catalca-platosu',
    'kocaeli-platosu',
    'cihanbeyli-platosu',
    'uzunyayla-platosu',
    'obruk-platosu',
    'haymana-platosu',
    'gaziantep-platosu',
    'sanliurfa-platosu',
    'teke-platosu',
    'erzurum-kars-platosu',
  ]) {
    assert.ok(plateauIds.has(id), `Missing plateau ${id}`);
  }

  const deserts = ATLAS_MODULES_BY_ID['dunya-colleri'];
  assert.equal(deserts.entries.length, 12);
  const desertIds = new Set(deserts.entries.map((e) => e.id));
  for (const id of ['sahra-colu', 'atacama-colu', 'gobi-colu', 'namib-colu']) {
    assert.ok(desertIds.has(id), `Missing desert ${id}`);
  }
});

test('areal zone reshape/rotate and linear pin-drag/vertex editing helpers work accurately and persist', () => {
  // 1. Areal zone scaling & handle dragging
  const baseZone = { center: [750, 550] as [number, number], rx: 60, ry: 30, rotation: 0 };
  const grown = scaleAtlasZoneByFactor([baseZone], 0, 1.25, 'turkiye');
  assert.equal(grown[0].rx, 75);
  assert.equal(grown[0].ry, 38);

  const widened = scaleAtlasZoneFromHandle(
    baseZone,
    'rx-pos',
    [850, 550],
    'turkiye',
    { width: 1920, height: 823 }
  );
  assert.equal(widened.rx, 100);
  assert.equal(widened.ry, 30);

  const rotated = scaleAtlasZoneFromHandle(
    baseZone,
    'rotate',
    [850, 550],
    'turkiye',
    { width: 1920, height: 823 }
  );
  assert.equal(rotated.rotation, 90);

  // 2. Linear vertex editing, subdivision, and linked pin-drag translation
  const baseLines: [number, number][][] = [
    [
      [400, 400],
      [600, 400],
    ],
  ];
  const inserted = insertAtlasLineVertex(baseLines, 0, 0, [500, 420]);
  assert.equal(inserted[0].length, 3);
  const moved = moveAtlasLineVertex(inserted, 0, 1, [510, 450]);
  assert.deepEqual(moved[0][1], [510, 450]);
  const removed = removeAtlasLineVertex(moved, 0, 1);
  assert.equal(removed[0].length, 2);

  const subdivided = subdivideLongestAtlasLine(baseLines, 'turkiye', {
    width: 1920,
    height: 823,
  });
  assert.equal(subdivided[0].length, 3);
  assert.deepEqual(subdivided[0][1], [500, 400]);

  const translated = translateAtlasFeatureSvgDelta(
    { coords: [500, 400], lines: baseLines, zones: [baseZone] },
    30,
    -20,
    'turkiye',
    { width: 1920, height: 823 },
    { movePin: true, moveLines: true, moveZones: true }
  );
  assert.deepEqual(translated.coords, [530, 380]);
  assert.deepEqual(translated.lines?.[0][0], [430, 380]);
  assert.deepEqual(translated.zones?.[0].center, [780, 530]);

  // 3. Turkey river whole-curve translation from pin drag
  const riverShift = translateRiverGeometry(
    {
      pinX: 500,
      pinY: 400,
      branches: [
        [
          { x: 450, y: 380 },
          { x: 550, y: 420 },
        ],
      ],
    },
    25,
    -15,
    true
  );
  assert.equal(riverShift.pinX, 525);
  assert.equal(riverShift.pinY, 385);
  assert.deepEqual(riverShift.branches[0][0], { x: 475, y: 365 });

  // 4. Persistence parses both legacy [x, y] pin tuples and full { coords, zones, lines } objects
  const parsedEdits = parseCustomAtlasEdits(
    JSON.stringify({
      'turkiye-golleri': {
        'van-golu': [1750, 505],
      },
      'turkiye-ovalari': {
        'konya-ovasi': {
          coords: [760, 560],
          zones: [{ center: [760, 560], rx: 92, ry: 48, rotation: -10 }],
        },
      },
    })
  );
  assert.deepEqual(parsedEdits['turkiye-golleri']['van-golu'].coords, [1750, 505]);
  assert.equal(parsedEdits['turkiye-ovalari']['konya-ovasi'].zones?.[0].rx, 92);
});

test('ÖSYM university entrance exam question bank covers all 15 modules and full YKS geography curriculum', () => {
  assert.equal(ALL_OSYM_EXAM_PACKS.length, 10);
  assert.equal(ALL_OSYM_QUIZ_QUESTIONS.length, 80);
  assert.equal(EXAM_PACKS.length, 13);
  assert.equal(QUIZ_QUESTIONS.length, 98);

  const seenIds = new Set<string>();
  for (const q of ALL_OSYM_QUIZ_QUESTIONS) {
    assert.ok(!seenIds.has(q.id), `Duplicate ÖSYM question ID ${q.id}`);
    seenIds.add(q.id);
    assert.equal(q.options.length, 5, `ÖSYM question ${q.id} must have 5 options (A-E)`);
    assert.ok(
      q.correctIndex >= 0 && q.correctIndex < q.options.length,
      `Invalid correctIndex for ${q.id}`
    );
    assert.ok(Boolean(q.examSource && q.examSource.trim().length > 0), `Missing examSource on ${q.id}`);
    assert.ok(q.explanation.length >= 30, `Explanation too short on ${q.id}`);
  }

  for (const mod of ATLAS_MODULES) {
    const linked = getOsymQuestionsForModule(mod.id);
    assert.ok(
      linked.length >= 1,
      `Expected at least 1 ÖSYM university exam question for module ${mod.id}`
    );
  }

  // Verify exam-type filtering partitions all 80 ÖSYM questions cleanly
  const tytCount = filterOsymQuestionsByExamType(ALL_OSYM_QUIZ_QUESTIONS, 'tyt').length;
  const aytCount = filterOsymQuestionsByExamType(ALL_OSYM_QUIZ_QUESTIONS, 'ayt').length;
  const msuCount = filterOsymQuestionsByExamType(ALL_OSYM_QUIZ_QUESTIONS, 'msu').length;
  const ygsLysCount = filterOsymQuestionsByExamType(ALL_OSYM_QUIZ_QUESTIONS, 'ygs-lys').length;
  assert.ok(tytCount >= 18, `Expected >= 18 TYT questions, got ${tytCount}`);
  assert.ok(aytCount >= 18, `Expected >= 18 AYT questions, got ${aytCount}`);
  assert.ok(msuCount >= 6, `Expected >= 6 MSÜ questions, got ${msuCount}`);
  assert.ok(ygsLysCount >= 10, `Expected >= 10 YGS/LYS questions, got ${ygsLysCount}`);
  assert.equal(tytCount + aytCount + msuCount + ygsLysCount, ALL_OSYM_QUIZ_QUESTIONS.length);
});

test('published admin backup defaults are permanently baked into built-in rivers, atlas maps, texts, and hidden blocks', () => {
  assert.equal(Object.keys(PUBLISHED_DEFAULT_RIVER_GEOMETRY).length, 39);
  assert.equal(Object.keys(PUBLISHED_DEFAULT_ATLAS_EDITS).length, 8);
  assert.equal(Object.keys(PUBLISHED_DEFAULT_TEXT_OVERRIDES).length, 13);
  assert.equal(Object.keys(PUBLISHED_DEFAULT_HIDDEN_BLOCKS).length, 43);

  for (const [riverId, geom] of Object.entries(PUBLISHED_DEFAULT_RIVER_GEOMETRY)) {
    assert.deepEqual(
      DEFAULT_RIVER_GEOMETRY[riverId],
      geom,
      `Expected DEFAULT_RIVER_GEOMETRY[${riverId}] to match published backup`
    );
  }

  for (const [modId, edits] of Object.entries(PUBLISHED_DEFAULT_ATLAS_EDITS)) {
    const cfg = ATLAS_MAP_CONFIGS[modId as keyof typeof ATLAS_MAP_CONFIGS];
    assert.ok(cfg, `Missing config for published module ${modId}`);
    for (const [entryId, ov] of Object.entries(edits ?? {})) {
      const feature = cfg.features.find((f) => f.entryId === entryId);
      assert.ok(feature, `Missing feature ${entryId} in ${modId}`);
      if (ov.coords) {
        assert.deepEqual(feature.coords, ov.coords, `Coords mismatch for ${modId}/${entryId}`);
      }
      if (ov.zones) {
        assert.deepEqual(feature.zones, ov.zones, `Zones mismatch for ${modId}/${entryId}`);
      }
      if (ov.lines) {
        assert.deepEqual(feature.lines, ov.lines, `Lines mismatch for ${modId}/${entryId}`);
      }
    }
  }

  assert.deepEqual(
    PUBLISHED_DEFAULT_ATLAS_CATALOG_OVERRIDES['dunya-akarsulari']?.deletedIds,
    ['murray', 'firat-nehri', 'dicle-nehri']
  );
  assert.ok(PUBLISHED_DEFAULT_ATLAS_EDITS['dunya-akarsulari']?.kongo);
  assert.ok(PUBLISHED_DEFAULT_ATLAS_EDITS['dunya-akarsulari']?.nijer);
  assert.ok(PUBLISHED_DEFAULT_ATLAS_EDITS['dunya-akarsulari']?.dinyester);
});

test('atlas linear branch drawing helpers simplify, append, remove, and replace branches cleanly', () => {
  const simplified = simplifyAtlasSvgPoints(
    [
      [100, 100],
      [102, 101],
      [120, 100],
      [121, 102],
      [145, 110],
    ],
    14
  );
  assert.deepEqual(simplified, [
    [100, 100],
    [120, 100],
    [145, 110],
  ]);

  const main: [number, number][][] = [
    [
      [10, 20],
      [30, 40],
    ],
  ];
  const withBranch = appendAtlasLineBranch(main, [
    [15, 25],
    [25, 35],
    [35, 45],
  ]);
  assert.equal(withBranch.length, 2);

  // Removing the second branch restores 1 branch; removing the last remaining branch is a safe no-op
  const afterRemove = removeAtlasLineBranch(withBranch, 1);
  assert.equal(afterRemove.length, 1);
  assert.equal(removeAtlasLineBranch(afterRemove, 0).length, 1);

  const replaced = replaceAtlasLineBranches([
    [50, 60],
    [70, 80],
  ]);
  assert.deepEqual(replaced, [
    [
      [50, 60],
      [70, 80],
    ],
  ]);
});

test('atlas editor thin line metrics scale down smoothly with zoom and moveAtlasPinOnly preserves lines', () => {
  const worldScale = 1949 / 1200;
  const m1 = computeAtlasEditorVisualMetrics(worldScale, 1);
  const m2 = computeAtlasEditorVisualMetrics(worldScale, 2.25);

  assert.ok(m1.selectedLineStroke <= 2.1, `Expected thin selected stroke <= 2.1, got ${m1.selectedLineStroke}`);
  assert.ok(m1.unselectedLineStroke < m1.selectedLineStroke);
  assert.ok(m2.selectedLineStroke < m1.selectedLineStroke, 'Zooming in should thin SVG stroke to stay crisp');
  assert.ok(m2.vertexRadius < m1.vertexRadius, 'Zooming in should shrink vertex radius proportionally');

  const existingOverride = {
    coords: [500, 400] as [number, number],
    lines: [
      [
        [480, 380] as [number, number],
        [520, 420] as [number, number],
      ],
    ],
  };
  const movedPin = moveAtlasPinOnly(existingOverride, [610, 445]);
  assert.deepEqual(movedPin.coords, [610, 445]);
  assert.deepEqual(movedPin.lines, existingOverride.lines, 'Moving pin must keep drawn river lines unchanged');
});

test('editor zoom supports progressive magnification up to 800% and keeps deep-zoom strokes crisp', () => {
  assert.equal(EDITOR_MAX_ZOOM, 8);

  let z = 1;
  const stops: number[] = [z];
  for (let i = 0; i < 12; i++) {
    z = stepMapZoom(z, 'in', { editorMode: true, maxZoom: EDITOR_MAX_ZOOM });
    stops.push(z);
  }
  assert.equal(stops[1], 1.5);
  assert.equal(stops[4], 3);
  assert.equal(stops[5], 4);
  assert.equal(stops[9], 8);
  assert.equal(stops[stops.length - 1], 8, 'Editor zoom must clamp cleanly at 800%');

  const downFrom8 = stepMapZoom(8, 'out', { editorMode: true, maxZoom: EDITOR_MAX_ZOOM });
  assert.equal(downFrom8, 7);
  const downFrom3 = stepMapZoom(3, 'out', { editorMode: true, maxZoom: EDITOR_MAX_ZOOM });
  assert.equal(downFrom3, 2.5);
  const clampedMin = stepMapZoom(1, 'out', { editorMode: true, maxZoom: EDITOR_MAX_ZOOM });
  assert.equal(clampedMin, 1);

  const nonEditor = stepMapZoom(2.25, 'in', { editorMode: false, maxZoom: 2.25, standardStep: 0.25 });
  assert.equal(nonEditor, 2.25);

  const m1 = computeAtlasEditorVisualMetrics(1949 / 1200, 1);
  const m8 = computeAtlasEditorVisualMetrics(1949 / 1200, 8);
  assert.ok(m8.selectedLineStroke > 0.25 && m8.selectedLineStroke < m1.selectedLineStroke / 3);
  assert.ok(m8.vertexRadius > 0.5 && m8.vertexRadius < m1.vertexRadius / 3);
});



