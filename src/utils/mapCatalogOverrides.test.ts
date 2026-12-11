import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RIVERS } from '../data/rivers';
import { ATLAS_MODULES } from '../data/atlasModules';
import { ATLAS_MAP_CONFIGS } from '../data/atlasMapFeatures';
import { parseCustomGeometry } from './gameEngine';
import {
  EMPTY_RIVER_CATALOG_OVERRIDES,
  addAtlasItemToOverrides,
  buildEffectiveAtlasData,
  buildEffectiveRivers,
  createCustomAtlasItemDraft,
  createCustomModuleRecord,
  createCustomRiverDraft,
  deleteAtlasEntryInOverrides,
  deleteCustomModuleRecord,
  deleteRiverInOverrides,
  mergeAllModules,
  parseAtlasCatalogOverrides,
  parseCustomModules,
  parseRiverCatalogOverrides,
  restoreDeletedAtlasEntriesInOverrides,
  restoreDeletedRivers,
  updateAtlasEntryInOverrides,
  updateCustomModuleRecord,
  updateRiverInOverrides,
} from './mapCatalogOverrides';

describe('River catalog CRUD overrides', () => {
  it('adds a custom river, renames built-in and custom rivers, deletes & restores cleanly', () => {
    const existingIds = RIVERS.map((r) => r.id);
    const { river, geometry } = createCustomRiverDraft({
      name: 'Köprüçay Deresi',
      basin: 'akdeniz',
      regionSummary: 'Antalya doğusunda özel eklenen akarsu',
      existingIds,
      existingCount: RIVERS.length,
    });

    assert.ok(river.id.startsWith('custom-river-'));
    assert.equal(geometry.branches[0].length, 3);

    // Verify custom river geometry survives parseCustomGeometry roundtrip
    const parsedGeom = parseCustomGeometry(
      JSON.stringify({ [river.id]: geometry, unknown_bad_id: geometry })
    );
    assert.ok(parsedGeom[river.id]);
    assert.equal(parsedGeom.unknown_bad_id, undefined);

    let overrides = {
      ...EMPTY_RIVER_CATALOG_OVERRIDES,
      added: [river],
    };

    // Rename a built-in river and the custom river
    overrides = updateRiverInOverrides(overrides, 'kizilirmak', {
      name: 'Kızılırmak (Güncel)',
      basin: 'karadeniz',
    });
    overrides = updateRiverInOverrides(overrides, river.id, {
      name: 'Köprüçay (Özel)',
      basin: 'ege',
    });

    let effective = buildEffectiveRivers(RIVERS, overrides);
    assert.equal(effective.length, RIVERS.length + 1);
    assert.equal(effective.find((r) => r.id === 'kizilirmak')?.name, 'Kızılırmak (Güncel)');
    assert.equal(effective.find((r) => r.id === river.id)?.name, 'Köprüçay (Özel)');
    assert.equal(effective.find((r) => r.id === river.id)?.basin, 'ege');
    // Pin numbers must remain sequential 1..N
    assert.deepEqual(
      effective.map((r) => r.pinNumber),
      effective.map((_, idx) => idx + 1)
    );

    // Delete a built-in river and the custom river
    overrides = deleteRiverInOverrides(overrides, 'yesilirmak');
    overrides = deleteRiverInOverrides(overrides, river.id);
    effective = buildEffectiveRivers(RIVERS, overrides);
    assert.equal(effective.length, RIVERS.length - 1);
    assert.equal(effective.find((r) => r.id === 'yesilirmak'), undefined);
    assert.equal(effective.find((r) => r.id === river.id), undefined);
    assert.equal(effective[effective.length - 1].pinNumber, RIVERS.length - 1);

    // Restore deleted built-ins
    overrides = restoreDeletedRivers(overrides);
    effective = buildEffectiveRivers(RIVERS, overrides);
    assert.equal(effective.length, RIVERS.length);
    assert.ok(effective.find((r) => r.id === 'yesilirmak'));

    // Round-trip serialization safety
    const parsed = parseRiverCatalogOverrides(JSON.stringify(overrides));
    assert.equal(parsed.renamed.kizilirmak?.name, 'Kızılırmak (Güncel)');
    assert.deepEqual(parseRiverCatalogOverrides('{bad-json'), EMPTY_RIVER_CATALOG_OVERRIDES);
  });
});

describe('Atlas feature catalog CRUD overrides', () => {
  it('adds, renames, deletes, and restores features on built-in atlas maps with sequential pins', () => {
    const lakesModule = ATLAS_MODULES.find((m) => m.id === 'turkiye-golleri')!;
    const lakesConfig = ATLAS_MAP_CONFIGS['turkiye-golleri'];
    const baseCount = lakesModule.entries.length;

    const draft = createCustomAtlasItemDraft({
      name: 'Sultansazlığı Gölü',
      category: 'Tektonik Göl',
      region: 'Kayseri (İç Anadolu)',
      shape: 'zone',
      mapConfig: lakesConfig,
      existingIds: lakesModule.entries.map((e) => e.id),
      existingCount: baseCount,
    });

    assert.ok(draft.entry.id.startsWith('custom-item-'));
    assert.equal(draft.feature.shape, 'zone');
    assert.ok(draft.feature.zones && draft.feature.zones.length === 1);

    let mapOverrides = addAtlasItemToOverrides({}, 'turkiye-golleri', draft);
    mapOverrides = updateAtlasEntryInOverrides(
      mapOverrides,
      'turkiye-golleri',
      'van-golu',
      { name: 'Van Gölü (Düzenlendi)' }
    );
    mapOverrides = updateAtlasEntryInOverrides(
      mapOverrides,
      'turkiye-golleri',
      draft.entry.id,
      { name: 'Sultan Sazlığı', category: 'Özel Sulak Alan' }
    );

    let effective = buildEffectiveAtlasData(
      lakesModule,
      lakesConfig,
      mapOverrides['turkiye-golleri']
    );
    assert.equal(effective.entries.length, baseCount + 1);
    assert.equal(effective.mapConfig.features.length, baseCount + 1);
    assert.equal(effective.entries.find((e) => e.id === 'van-golu')?.name, 'Van Gölü (Düzenlendi)');
    assert.equal(effective.entries.find((e) => e.id === draft.entry.id)?.name, 'Sultan Sazlığı');
    assert.ok(effective.categories.includes('Özel Sulak Alan'));

    // Delete built-in + custom, verify pin renumbering
    mapOverrides = deleteAtlasEntryInOverrides(mapOverrides, 'turkiye-golleri', 'tuz-golu');
    mapOverrides = deleteAtlasEntryInOverrides(mapOverrides, 'turkiye-golleri', draft.entry.id);
    effective = buildEffectiveAtlasData(
      lakesModule,
      lakesConfig,
      mapOverrides['turkiye-golleri']
    );
    assert.equal(effective.entries.length, baseCount - 1);
    assert.deepEqual(
      effective.mapConfig.features.map((f) => f.pinNumber),
      effective.mapConfig.features.map((_, i) => i + 1)
    );

    // Restore deleted built-ins
    mapOverrides = restoreDeletedAtlasEntriesInOverrides(mapOverrides, 'turkiye-golleri');
    effective = buildEffectiveAtlasData(
      lakesModule,
      lakesConfig,
      mapOverrides['turkiye-golleri']
    );
    assert.equal(effective.entries.length, baseCount);

    // Serialization round-trip
    const parsed = parseAtlasCatalogOverrides(JSON.stringify(mapOverrides));
    assert.equal(parsed['turkiye-golleri']?.renamed['van-golu']?.name, 'Van Gölü (Düzenlendi)');
  });
});

describe('Custom module creation, editing, deletion, and merging', () => {
  it('creates custom Turkey and World modules, edits metadata, adds items, and deletes cleanly', () => {
    const modRecord = createCustomModuleRecord({
      title: 'Türkiye Barajları',
      scope: 'turkiye',
      shortSubtitle: 'Önemli hidroelektrik ve sulama barajları',
      categories: ['Hidroelektrik', 'Sulama'],
      baseMapPresetId: 'turkiye-akarsu',
      existingModuleIds: ATLAS_MODULES.map((m) => m.id),
    });

    assert.ok(modRecord.module.id.startsWith('custom-mod-'));
    assert.equal(modRecord.module.isCustom, true);
    assert.equal(modRecord.mapConfig.kind, 'turkiye');

    // Add a feature into the brand-new custom module
    const baraj = createCustomAtlasItemDraft({
      name: 'Atatürk Barajı',
      category: 'Hidroelektrik',
      region: 'Güneydoğu Anadolu',
      shape: 'point',
      mapConfig: modRecord.mapConfig,
      existingIds: [],
      existingCount: 0,
    });
    const atlasOverrides = addAtlasItemToOverrides({}, modRecord.module.id, baraj);
    const effective = buildEffectiveAtlasData(
      modRecord.module,
      modRecord.mapConfig,
      atlasOverrides[modRecord.module.id]
    );
    assert.equal(effective.entries.length, 1);
    assert.equal(effective.mapConfig.features[0].pinNumber, 1);

    // Merge into full module list and verify dynamic count label
    let customRecords = [modRecord];
    customRecords = updateCustomModuleRecord(customRecords, modRecord.module.id, {
      title: 'Türkiye Büyük Barajları',
    });
    const merged = mergeAllModules(ATLAS_MODULES, customRecords, atlasOverrides);
    assert.equal(merged.length, ATLAS_MODULES.length + 1);
    const found = merged.find((m) => m.id === modRecord.module.id);
    assert.equal(found?.title, 'Türkiye Büyük Barajları');
    assert.equal(found?.itemCountLabel, '1 unsur');

    // Serialization round-trip
    const reparsed = parseCustomModules(JSON.stringify(customRecords));
    assert.equal(reparsed.length, 1);
    assert.equal(reparsed[0].module.title, 'Türkiye Büyük Barajları');

    // Delete module
    const afterDelete = deleteCustomModuleRecord(customRecords, modRecord.module.id);
    assert.equal(afterDelete.length, 0);
  });
});
