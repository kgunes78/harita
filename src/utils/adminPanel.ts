import type {
  AtlasFeatureOverride,
  AtlasModuleId,
  RiverGeometry,
} from '../types/geography';
import { parseCustomAtlasEdits } from './atlasMapEngine';
import { parseCustomGeometry } from './gameEngine';
import {
  parseHiddenBlocks,
  parseImageOverrides,
  parseTextOverrides,
  type HiddenBlockMap,
  type ImageOverrideMap,
  type TextOverrideMap,
} from './textOverrides';

export const ADMIN_PIN_MIN_LENGTH = 4;
export const ADMIN_PIN_MAX_LENGTH = 8;

export function isValidPinInput(pin: string): boolean {
  return /^\d{4,8}$/.test(pin);
}

export function sanitizePinInput(raw: string): string {
  return raw.replace(/\D+/g, '').slice(0, ADMIN_PIN_MAX_LENGTH);
}

export function appendPinDigit(
  current: string,
  digit: string,
  maxLength = ADMIN_PIN_MAX_LENGTH
): string {
  if (!/^\d$/.test(digit)) return current;
  if (current.length >= maxLength) return current;
  return `${current}${digit}`;
}

export function removeLastPinDigit(current: string): string {
  if (current.length === 0) return '';
  return current.slice(0, -1);
}

export interface AdminBackupPayload {
  version: 1;
  exportedAtIso: string;
  textOverrides: TextOverrideMap;
  hiddenBlocks: HiddenBlockMap;
  imageOverrides: ImageOverrideMap;
  riverGeometry: Record<string, RiverGeometry>;
  atlasEdits: Record<string, Record<string, AtlasFeatureOverride>>;
}

export function buildAdminBackupJson(data: {
  textOverrides: TextOverrideMap;
  hiddenBlocks: HiddenBlockMap;
  imageOverrides?: ImageOverrideMap;
  riverGeometry: Record<string, RiverGeometry>;
  atlasEdits: Record<string, Record<string, AtlasFeatureOverride>>;
}): string {
  const payload: AdminBackupPayload = {
    version: 1,
    exportedAtIso: new Date().toISOString(),
    textOverrides: data.textOverrides,
    hiddenBlocks: data.hiddenBlocks,
    imageOverrides: data.imageOverrides ?? {},
    riverGeometry: data.riverGeometry,
    atlasEdits: data.atlasEdits,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseAdminBackupJson(raw: string): AdminBackupPayload | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    const obj = parsed as Record<string, unknown>;
    const hasAnyKnownField =
      'textOverrides' in obj ||
      'hiddenBlocks' in obj ||
      'imageOverrides' in obj ||
      'riverGeometry' in obj ||
      'atlasEdits' in obj;
    if (!hasAnyKnownField) return null;

    const textOverrides =
      obj.textOverrides !== undefined
        ? parseTextOverrides(JSON.stringify(obj.textOverrides))
        : {};
    const hiddenBlocks =
      obj.hiddenBlocks !== undefined
        ? parseHiddenBlocks(JSON.stringify(obj.hiddenBlocks))
        : {};
    const imageOverrides =
      obj.imageOverrides !== undefined
        ? parseImageOverrides(JSON.stringify(obj.imageOverrides))
        : {};
    const riverGeometry =
      obj.riverGeometry !== undefined
        ? parseCustomGeometry(JSON.stringify(obj.riverGeometry))
        : {};
    const atlasEdits =
      obj.atlasEdits !== undefined
        ? parseCustomAtlasEdits(JSON.stringify(obj.atlasEdits))
        : {};

    return {
      version: 1,
      exportedAtIso:
        typeof obj.exportedAtIso === 'string'
          ? obj.exportedAtIso
          : new Date().toISOString(),
      textOverrides,
      hiddenBlocks,
      imageOverrides,
      riverGeometry,
      atlasEdits,
    };
  } catch {
    return null;
  }
}

export function countEditsForModule(
  moduleId: AtlasModuleId,
  riverGeometry: Record<string, RiverGeometry>,
  atlasEdits: Record<string, Record<string, AtlasFeatureOverride>>
): number {
  if (moduleId === 'turkiye-akarsulari') {
    return Object.keys(riverGeometry).length;
  }
  return Object.keys(atlasEdits[moduleId] ?? {}).length;
}

const SCOPE_LABELS: Record<string, string> = {
  anasayfa: 'Anasayfa',
  home: 'Anasayfa',
  turkiye: 'Türkiye',
  dunya: 'Dünya',
  ogrenme: 'Öğrenme Yolu',
  oyun: 'Türkiye Akarsuları',
  rehber: 'Akarsu Rehberi',
  sinav: 'Sınav Merkezi',
  ilerleme: 'İlerleme',
  global: 'Genel',
};

export function formatOverrideScopeLabel(key: string): string {
  const clean = key.startsWith('sec::') ? key.slice(5) : key;
  const firstSegment = clean.split('::')[0] ?? '';
  if (firstSegment.startsWith('atlas:')) {
    const modId = firstSegment.slice('atlas:'.length);
    return modId
      .split('-')
      .map((part) => (part ? part[0].toLocaleUpperCase('tr-TR') + part.slice(1) : ''))
      .join(' ');
  }
  const colonPrefix = firstSegment.split(':')[0] ?? firstSegment;
  return SCOPE_LABELS[colonPrefix] ?? 'Sayfa';
}
