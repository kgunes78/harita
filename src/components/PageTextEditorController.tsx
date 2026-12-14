import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Eye,
  Image as ImageIcon,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  buildImageOverrideKey,
  buildSectionKey,
  buildTextOverrideKey,
  clampPopoverPosition,
  formatShortLabel,
  isSafeImageSrc,
  normalizeImageSourceForKey,
  normalizeTextKeySource,
  type HiddenBlockMap,
  type ImageOverrideMap,
  type TextOverrideMap,
} from '../utils/textOverrides';
import { uploadAdminImage } from '../utils/imageUpload';
import type { LiveSyncPublishResult } from '../utils/siteStateSync';

interface PageTextEditorControllerProps {
  isEditMode: boolean;
  adminToken?: string | null;
  scopeKey: string;
  overrides: TextOverrideMap;
  hiddenBlocks: HiddenBlockMap;
  imageOverrides: ImageOverrideMap;
  onExitEditMode: () => void;
  onOpenAdminPanel?: () => void;
  onSaveOverride: (key: string, nextValue: string) => void;
  onRemoveOverride: (key: string) => void;
  onSaveImageOverride: (
    key: string,
    src: string,
    label?: string
  ) => Promise<LiveSyncPublishResult> | void;
  onRemoveImageOverride: (key: string) => Promise<LiveSyncPublishResult> | void;
  onHideBlock: (key: string, label: string) => void;
  onRestoreBlock: (key: string) => void;
  onResetAll: () => void;
}

interface ActiveEditorState {
  key: string;
  originalText: string;
  draftText: string;
  sectionKey: string | null;
  sectionLabel: string | null;
  nearbyImage: {
    key: string;
    label: string;
    originalSrc: string;
    currentSrc: string;
    rect: DOMRect;
  } | null;
  left: number;
  top: number;
}

interface ActiveImageEditorState {
  key: string;
  label: string;
  originalSrc: string;
  draftSrc: string;
  sectionKey: string | null;
  sectionLabel: string | null;
  left: number;
  top: number;
}

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'INPUT',
  'TEXTAREA',
  'SELECT',
  'OPTION',
  'SVG',
  'PATH',
  'CIRCLE',
  'TEXT',
  'TSPAN',
]);

function getDirectTextNodes(el: HTMLElement): Text[] {
  const nodes: Text[] = [];
  for (let i = 0; i < el.childNodes.length; i++) {
    const child = el.childNodes[i];
    if (
      child.nodeType === Node.TEXT_NODE &&
      child.nodeValue &&
      child.nodeValue.trim().length > 0
    ) {
      nodes.push(child as Text);
    }
  }
  return nodes;
}

function getCombinedDirectText(el: HTMLElement): string {
  return getDirectTextNodes(el)
    .map((n) => n.nodeValue ?? '')
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function setElementTextSafely(el: HTMLElement, nextText: string): void {
  const nodes = getDirectTextNodes(el);
  if (nodes.length === 0) return;
  if (nodes[0].nodeValue !== nextText) {
    nodes[0].nodeValue = nextText;
  }
  for (let i = 1; i < nodes.length; i++) {
    if (nodes[i].nodeValue !== '') {
      nodes[i].nodeValue = '';
    }
  }
}

function isEditableCandidate(el: HTMLElement): boolean {
  if (SKIP_TAGS.has(el.tagName)) return false;
  if (el.closest('[data-text-editor-ui="true"]')) return false;
  if (el.closest('svg')) return false;
  const directNodes = getDirectTextNodes(el);
  if (directNodes.length === 0) return false;
  const text = getCombinedDirectText(el);
  if (text.length < 2) return false;
  if (/^[\d\s/%.,·:+×x-]+$/.test(text)) return false;
  return true;
}

function isSectionCandidate(el: HTMLElement): boolean {
  if (el.closest('[data-text-editor-ui="true"]')) return false;
  if (el.dataset.sectionKey) return true;
  const tag = el.tagName;
  return tag === 'SECTION' || tag === 'ARTICLE' || tag === 'FOOTER';
}

function deriveSectionLabel(el: HTMLElement): string {
  if (el.dataset.sectionLabel) return el.dataset.sectionLabel;
  if (el.tagName === 'FOOTER') return 'Alt Bilgi (Footer)';
  const heading = el.querySelector('h1, h2, h3');
  if (heading && heading.textContent) {
    const clean = formatShortLabel(heading.textContent, 36);
    if (clean.length > 0) return clean;
  }
  const snippet = formatShortLabel(el.textContent ?? '', 32);
  return snippet || (el.tagName === 'ARTICLE' ? 'Bilgi Kartı' : 'Sayfa Bölümü');
}

function isEditableImageCandidate(el: HTMLElement): el is HTMLImageElement {
  if (el.tagName !== 'IMG') return false;
  if (el.dataset.skipInlineImageEdit === 'true') return false;
  if (el.closest('[data-text-editor-ui="true"]')) return false;
  if (el.closest('svg')) return false;
  const srcAttr = el.getAttribute('src');
  if (!srcAttr || srcAttr.trim().length === 0) return false;
  return true;
}

function findEditableImageForTarget(target: HTMLElement): HTMLImageElement | null {
  if (target.tagName === 'IMG' && target.dataset.imageEditable === 'true') {
    return target as HTMLImageElement;
  }
  const container = target.closest('[data-image-container-editable="true"]') as HTMLElement | null;
  if (!container) return null;
  return container.querySelector(':scope > img[data-image-editable="true"]') as HTMLImageElement | null;
}

export function PageTextEditorController({
  isEditMode,
  adminToken = null,
  scopeKey,
  overrides,
  hiddenBlocks,
  imageOverrides,
  onExitEditMode,
  onOpenAdminPanel,
  onSaveOverride,
  onRemoveOverride,
  onSaveImageOverride,
  onRemoveImageOverride,
  onHideBlock,
  onRestoreBlock,
  onResetAll,
}: PageTextEditorControllerProps) {
  const [activeEditor, setActiveEditor] = useState<ActiveEditorState | null>(null);
  const [activeImageEditor, setActiveImageEditor] =
    useState<ActiveImageEditorState | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [imageSaving, setImageSaving] = useState(false);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [showHiddenDrawer, setShowHiddenDrawer] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const overridesRef = useRef<TextOverrideMap>(overrides);
  overridesRef.current = overrides;

  const hiddenRef = useRef<HiddenBlockMap>(hiddenBlocks);
  hiddenRef.current = hiddenBlocks;

  const imageOverridesRef = useRef<ImageOverrideMap>(imageOverrides);
  imageOverridesRef.current = imageOverrides;

  const scopeKeyRef = useRef(scopeKey);
  scopeKeyRef.current = scopeKey;

  const isApplyingRef = useRef(false);

  const syncDomOverrides = useCallback(() => {
    if (isApplyingRef.current) return;
    isApplyingRef.current = true;
    try {
      const roots = Array.from(document.querySelectorAll('main, footer'));
      const currentOverrides = overridesRef.current;
      const currentHidden = hiddenRef.current;
      const currentImages = imageOverridesRef.current;
      const currentScope = scopeKeyRef.current;

      const processElement = (el: HTMLElement) => {
        // 1. Track removable sections / cards / footer
        if (isSectionCandidate(el)) {
          let secKey = el.dataset.sectionEditKey;
          let secLabel = el.dataset.sectionEditLabel;
          if (!secKey) {
            secLabel = deriveSectionLabel(el);
            secKey = el.dataset.sectionKey
              ? `sec::${el.dataset.sectionKey}`
              : buildSectionKey(currentScope, el.tagName, secLabel);
            el.dataset.sectionEditKey = secKey;
            el.dataset.sectionEditLabel = secLabel;
          }
          if (currentHidden[secKey] !== undefined) {
            if (el.style.display !== 'none') {
              el.style.display = 'none';
            }
            el.dataset.blockHidden = 'true';
          } else if (el.dataset.blockHidden === 'true') {
            el.style.display = '';
            delete el.dataset.blockHidden;
          }
        }

        // 2. Track editable text leaf elements
        if (isEditableCandidate(el)) {
          const liveText = getCombinedDirectText(el);
          let origText = el.dataset.textEditOrig;
          let key = el.dataset.textEditKey;

          if (key && origText) {
            const expectedOverride = currentOverrides[key];
            const isStillSameLogicalElement =
              liveText === origText ||
              (expectedOverride !== undefined &&
                normalizeTextKeySource(liveText) ===
                  normalizeTextKeySource(expectedOverride));
            if (!isStillSameLogicalElement) {
              origText = undefined;
              key = undefined;
            }
          }

          if (!origText) {
            origText = liveText;
            el.dataset.textEditOrig = origText;
          }

          if (!key) {
            const explicitKey = el.dataset.editKey;
            key =
              explicitKey && explicitKey.trim().length > 0
                ? explicitKey.trim()
                : buildTextOverrideKey(currentScope, el.tagName, origText);
            el.dataset.textEditKey = key;
          }

          el.dataset.textEditable = 'true';

          const savedValue = currentOverrides[key];
          if (savedValue !== undefined) {
            if (getCombinedDirectText(el) !== savedValue) {
              setElementTextSafely(el, savedValue);
            }
            el.dataset.textEdited = 'true';
          } else {
            if (getCombinedDirectText(el) !== origText) {
              setElementTextSafely(el, origText);
            }
            delete el.dataset.textEdited;
          }

          if (currentHidden[key] !== undefined) {
            if (el.style.display !== 'none') {
              el.style.display = 'none';
            }
            el.dataset.textHidden = 'true';
          } else if (el.dataset.textHidden === 'true') {
            el.style.display = '';
            delete el.dataset.textHidden;
          }
        }

        // 3. Track replaceable images
        if (isEditableImageCandidate(el)) {
          const liveSrc = el.getAttribute('src') ?? '';
          const explicitKey = el.dataset.imageKey?.trim();
          const declaredOrigSrc = el.dataset.imageOrig?.trim();
          let origSrc = declaredOrigSrc || el.dataset.imageEditOrig;
          let imgKey = explicitKey ? `img::${explicitKey}` : el.dataset.imageEditKey;

          if (!explicitKey && imgKey && origSrc) {
            const expectedOverride = currentImages[imgKey]?.src;
            const appliedSrc = el.dataset.imageEditAppliedSrc;
            const sameLogicalImg =
              normalizeImageSourceForKey(liveSrc) ===
                normalizeImageSourceForKey(origSrc) ||
              (appliedSrc !== undefined && liveSrc === appliedSrc) ||
              (expectedOverride !== undefined && liveSrc === expectedOverride);
            if (!sameLogicalImg) {
              origSrc = undefined;
              imgKey = undefined;
              delete el.dataset.imageEditAppliedSrc;
            }
          }

          if (!origSrc) {
            origSrc = liveSrc;
          }
          el.dataset.imageEditOrig = origSrc;

          if (!imgKey) {
            imgKey = buildImageOverrideKey(origSrc);
          }
          el.dataset.imageEditKey = imgKey;

          const imgLabel =
            el.dataset.imageLabel?.trim() ||
            formatShortLabel(el.alt || 'Sayfa Görseli', 36);
          el.dataset.imageEditLabel = imgLabel;
          el.dataset.imageEditable = 'true';

          // Mark immediate wrapper so clicking gradient overlays over photos still opens image editor
          if (el.parentElement) {
            el.parentElement.dataset.imageContainerEditable = 'true';
          }

          const savedImg = currentImages[imgKey];
          if (savedImg && isSafeImageSrc(savedImg.src)) {
            if (el.getAttribute('src') !== savedImg.src) {
              el.setAttribute('src', savedImg.src);
            }
            el.dataset.imageEditAppliedSrc = savedImg.src;
            el.dataset.imageEdited = 'true';
          } else {
            if (el.getAttribute('src') !== origSrc) {
              el.setAttribute('src', origSrc);
            }
            delete el.dataset.imageEditAppliedSrc;
            delete el.dataset.imageEdited;
          }

          if (currentHidden[imgKey] !== undefined) {
            if (el.style.display !== 'none') {
              el.style.display = 'none';
            }
            el.dataset.imageHidden = 'true';
          } else if (el.dataset.imageHidden === 'true') {
            el.style.display = '';
            delete el.dataset.imageHidden;
          }
        }
      };

      const walkerFilter: NodeFilter = {
        acceptNode(node: Node): number {
          const el = node as HTMLElement;
          const tag = el.tagName;
          if (
            tag === 'SVG' ||
            tag === 'SCRIPT' ||
            tag === 'STYLE' ||
            tag === 'NOSCRIPT' ||
            el.dataset?.textEditorUi === 'true'
          ) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        },
      };

      for (const root of roots) {
        processElement(root as HTMLElement);
        const walker = document.createTreeWalker(
          root,
          NodeFilter.SHOW_ELEMENT,
          walkerFilter
        );
        let node = walker.nextNode();
        while (node) {
          processElement(node as HTMLElement);
          node = walker.nextNode();
        }
      }
    } finally {
      isApplyingRef.current = false;
    }
  }, []);

  const hasAnyOverrides =
    Object.keys(overrides).length > 0 ||
    Object.keys(hiddenBlocks).length > 0 ||
    Object.keys(imageOverrides).length > 0;

  useEffect(() => {
    // Always run one pass so removing the last override cleanly restores defaults,
    // then skip attaching a continuous MutationObserver when not editing and no overrides exist.
    syncDomOverrides();
    if (!isEditMode && !hasAnyOverrides) {
      return;
    }

    let rafId: number | null = null;
    const scheduleSync = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        syncDomOverrides();
      });
    };

    const observer = new MutationObserver(scheduleSync);
    const roots = Array.from(document.querySelectorAll('main, footer'));
    for (const root of roots) {
      observer.observe(root, {
        childList: true,
        subtree: true,
        characterData: isEditMode,
      });
    }

    return () => {
      observer.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [
    scopeKey,
    overrides,
    hiddenBlocks,
    imageOverrides,
    isEditMode,
    hasAnyOverrides,
    syncDomOverrides,
  ]);

  useEffect(() => {
    const root = document.documentElement;
    if (isEditMode) {
      root.setAttribute('data-page-text-edit', 'active');
    } else {
      root.removeAttribute('data-page-text-edit');
      setActiveEditor(null);
      setActiveImageEditor(null);
      setImageError(null);
      setConfirmResetAll(false);
      setShowHiddenDrawer(false);
    }
    return () => {
      root.removeAttribute('data-page-text-edit');
    };
  }, [isEditMode]);

  useEffect(() => {
    setActiveEditor(null);
    setActiveImageEditor(null);
    setImageError(null);
  }, [scopeKey]);

  useEffect(() => {
    if (activeEditor && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [activeEditor?.key]);

  const openImageEditorForElement = useCallback((imgEl: HTMLImageElement) => {
    const key = imgEl.dataset.imageEditKey;
    const originalSrc =
      imgEl.dataset.imageEditOrig ?? imgEl.getAttribute('src') ?? '';
    if (!key) return;

    const label =
      imgEl.dataset.imageEditLabel ?? formatShortLabel(imgEl.alt || 'Görsel', 36);
    const currentSrc =
      imageOverridesRef.current[key]?.src ?? imgEl.getAttribute('src') ?? originalSrc;

    const sectionEl = imgEl.closest('[data-section-edit-key]') as HTMLElement | null;
    const sectionKey = sectionEl?.dataset.sectionEditKey ?? null;
    const sectionLabel = sectionEl?.dataset.sectionEditLabel ?? null;

    const rect = imgEl.getBoundingClientRect();
    const popoverWidth = Math.min(460, window.innerWidth - 24);
    const popoverHeight = 360;
    const { left, top } = clampPopoverPosition(
      rect,
      popoverWidth,
      popoverHeight,
      window.innerWidth,
      window.innerHeight
    );

    setActiveEditor(null);
    setImageError(null);
    setActiveImageEditor({
      key,
      label,
      originalSrc,
      draftSrc: currentSrc,
      sectionKey,
      sectionLabel,
      left,
      top,
    });
  }, []);

  useEffect(() => {
    if (!isEditMode) return;

    const handleCaptureClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-text-editor-ui="true"]')) return;
      if (!target.closest('main, footer')) return;

      syncDomOverrides();

      const editableEl = target.closest('[data-text-editable="true"]') as HTMLElement | null;
      if (editableEl) {
        event.preventDefault();
        event.stopPropagation();

        const key = editableEl.dataset.textEditKey;
        const originalText =
          editableEl.dataset.textEditOrig ?? getCombinedDirectText(editableEl);
        if (!key) return;

        const sectionEl = editableEl.closest('[data-section-edit-key]') as HTMLElement | null;
        const sectionKey = sectionEl?.dataset.sectionEditKey ?? null;
        const sectionLabel = sectionEl?.dataset.sectionEditLabel ?? null;

        // Check if this text sits inside an image card container (e.g. hero/category overlays)
        const nearbyImgEl = findEditableImageForTarget(editableEl);
        const nearbyImage =
          nearbyImgEl && nearbyImgEl.dataset.imageEditKey
            ? {
                key: nearbyImgEl.dataset.imageEditKey,
                label: nearbyImgEl.dataset.imageEditLabel ?? 'Görsel',
                originalSrc:
                  nearbyImgEl.dataset.imageEditOrig ??
                  nearbyImgEl.getAttribute('src') ??
                  '',
                currentSrc:
                  imageOverridesRef.current[nearbyImgEl.dataset.imageEditKey]?.src ??
                  nearbyImgEl.getAttribute('src') ??
                  '',
                rect: nearbyImgEl.getBoundingClientRect(),
              }
            : null;

        const currentText = overridesRef.current[key] ?? getCombinedDirectText(editableEl);
        const rect = editableEl.getBoundingClientRect();
        const popoverWidth = Math.min(460, window.innerWidth - 24);
        const popoverHeight = nearbyImage ? 280 : 240;
        const { left, top } = clampPopoverPosition(
          rect,
          popoverWidth,
          popoverHeight,
          window.innerWidth,
          window.innerHeight
        );

        setActiveImageEditor(null);
        setActiveEditor({
          key,
          originalText,
          draftText: currentText,
          sectionKey,
          sectionLabel,
          nearbyImage,
          left,
          top,
        });
        return;
      }

      // If no text was clicked, check if an editable image or its overlay wrapper was clicked
      const editableImg = findEditableImageForTarget(target);
      if (editableImg) {
        event.preventDefault();
        event.stopPropagation();
        openImageEditorForElement(editableImg);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveEditor(null);
        setActiveImageEditor(null);
        setImageError(null);
        setShowHiddenDrawer(false);
      }
    };

    document.addEventListener('click', handleCaptureClick, true);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleCaptureClick, true);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isEditMode, syncDomOverrides, openImageEditorForElement]);

  const handleSave = () => {
    if (!activeEditor) return;
    const trimmed = activeEditor.draftText.trim();
    if (!trimmed || trimmed === activeEditor.originalText) {
      onRemoveOverride(activeEditor.key);
    } else {
      onSaveOverride(activeEditor.key, trimmed);
    }
    setActiveEditor(null);
  };

  const handleRestoreOneText = () => {
    if (!activeEditor) return;
    onRemoveOverride(activeEditor.key);
    setActiveEditor(null);
  };

  const handleDeleteText = () => {
    if (!activeEditor) return;
    onHideBlock(activeEditor.key, `Yazı: ${formatShortLabel(activeEditor.originalText, 30)}`);
    setActiveEditor(null);
  };

  const handleDeleteSection = () => {
    const secKey = activeEditor?.sectionKey ?? activeImageEditor?.sectionKey;
    if (!secKey) return;
    const label =
      activeEditor?.sectionLabel ?? activeImageEditor?.sectionLabel ?? 'Sayfa Bölümü';
    onHideBlock(secKey, `Bölüm: ${label}`);
    setActiveEditor(null);
    setActiveImageEditor(null);
  };

  const handleSaveImage = async () => {
    if (!activeImageEditor || imageSaving) return;
    const trimmed = activeImageEditor.draftSrc.trim();
    if (!trimmed || trimmed === activeImageEditor.originalSrc) {
      setImageSaving(true);
      const syncRes = await onRemoveImageOverride(activeImageEditor.key);
      setImageSaving(false);
      if (syncRes && !syncRes.ok) {
        setImageError(syncRes.message);
        return;
      }
      setActiveImageEditor(null);
      setImageError(null);
      return;
    }
    if (!isSafeImageSrc(trimmed)) {
      setImageError(
        'Geçerli bir görsel bağlantısı (https://... veya /...) girin ya da bilgisayardan resim yükleyin.'
      );
      return;
    }
    setImageSaving(true);
    setImageError(null);
    const syncRes = await onSaveImageOverride(
      activeImageEditor.key,
      trimmed,
      activeImageEditor.label
    );
    setImageSaving(false);
    if (syncRes && !syncRes.ok) {
      setImageError(syncRes.message);
      return;
    }
    setActiveImageEditor(null);
    setImageError(null);
  };

  const handleFileSelected = async (file: File | null) => {
    if (!file || !activeImageEditor) return;
    setImageError(null);
    setImageUploading(true);
    const result = await uploadAdminImage(file, adminToken);
    setImageUploading(false);
    if (!result.ok) {
      setImageError(result.error);
      return;
    }
    setActiveImageEditor((prev) =>
      prev ? { ...prev, draftSrc: result.src } : null
    );
  };

  const editedCount = Object.keys(overrides).length;
  const imageEditedCount = Object.keys(imageOverrides).length;
  const hiddenEntries = Object.entries(hiddenBlocks);
  const hiddenCount = hiddenEntries.length;
  const totalChanges = editedCount + imageEditedCount + hiddenCount;

  if (!isEditMode) return null;

  return (
    <>
      {/* Sticky Edit-Mode Control Strip */}
      <div
        data-text-editor-ui="true"
        role="region"
        aria-label="Sayfa düzenleme araç çubuğu"
        className="sticky top-16 z-30 border-b border-amber-300 bg-amber-50/95 backdrop-blur-sm dark:border-amber-700/70 dark:bg-amber-950/90"
      >
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-amber-950 dark:text-amber-100">
            <Pencil className="h-3.5 w-3.5 shrink-0 text-amber-700 dark:text-amber-300" />
            <span className="font-semibold">Düzenleme Modu Açık</span>
            <span className="hidden md:inline text-amber-800 dark:text-amber-200">
              · Herhangi bir yazıya veya resme tıklayarak düzenleyebilir, değiştirebilir ya da bölümü silebilirsiniz.
            </span>
            {editedCount > 0 && (
              <span className="rounded-md bg-amber-200/80 px-2 py-0.5 font-semibold text-amber-950 dark:bg-amber-900 dark:text-amber-100">
                {editedCount} yazı
              </span>
            )}
            {imageEditedCount > 0 && (
              <span className="rounded-md bg-emerald-200/80 px-2 py-0.5 font-semibold text-emerald-950 dark:bg-emerald-900 dark:text-emerald-100">
                {imageEditedCount} görsel
              </span>
            )}
            {hiddenCount > 0 && (
              <span className="rounded-md bg-rose-200/80 px-2 py-0.5 font-semibold text-rose-950 dark:bg-rose-900/80 dark:text-rose-100">
                {hiddenCount} silindi
              </span>
            )}
          </div>

          <div className="relative flex flex-wrap items-center gap-2">
            {hiddenCount > 0 && (
              <button
                type="button"
                onClick={() => setShowHiddenDrawer((v) => !v)}
                aria-expanded={showHiddenDrawer}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-50 dark:border-rose-700 dark:bg-slate-900 dark:text-rose-200 dark:hover:bg-rose-950/50 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Silinenleri Geri Getir ({hiddenCount})</span>
              </button>
            )}

            {totalChanges > 0 && !confirmResetAll && (
              <button
                type="button"
                onClick={() => setConfirmResetAll(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-200 dark:hover:bg-amber-900/50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Tümünü Sıfırla</span>
              </button>
            )}

            {confirmResetAll && (
              <div className="flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs dark:border-rose-700 dark:bg-rose-950/70">
                <span className="font-medium text-rose-800 dark:text-rose-200">
                  Tüm değişiklikler sıfırlansın mı?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmResetAll(false);
                    setShowHiddenDrawer(false);
                    setActiveEditor(null);
                  }}
                  className="rounded bg-rose-600 px-2 py-0.5 font-semibold text-white hover:bg-rose-700 cursor-pointer"
                >
                  Evet
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(false)}
                  className="rounded bg-white px-2 py-0.5 font-semibold text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  Vazgeç
                </button>
              </div>
            )}

            {onOpenAdminPanel && (
              <button
                type="button"
                onClick={onOpenAdminPanel}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200 cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin Paneli</span>
              </button>
            )}

            <button
              type="button"
              onClick={onExitEditMode}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200 cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Düzenlemeyi Bitir</span>
            </button>

            {/* Restorable Deleted Items Dropdown */}
            {showHiddenDrawer && hiddenCount > 0 && (
              <div
                data-text-editor-ui="true"
                className="absolute right-0 top-full mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900"
              >
                <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Silinen Bölüm ve Yazılar
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowHiddenDrawer(false)}
                    aria-label="Listeyi kapat"
                    className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="max-h-56 space-y-1.5 overflow-y-auto">
                  {hiddenEntries.map(([key, label]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs dark:bg-slate-800/70"
                    >
                      <span className="truncate text-slate-700 dark:text-slate-200" title={label}>
                        {label}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onRestoreBlock(key);
                          if (hiddenEntries.length <= 1) setShowHiddenDrawer(false);
                        }}
                        className="shrink-0 rounded-md bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        Geri Getir
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Inline Editor & Delete Popover */}
      {activeEditor && (
        <div
          data-text-editor-ui="true"
          role="dialog"
          aria-label="Yazıyı düzenle veya bölümü sil"
          style={{
            position: 'fixed',
            left: `${activeEditor.left}px`,
            top: `${activeEditor.top}px`,
            width: 'min(460px, calc(100vw - 24px))',
          }}
          className="z-50 rounded-xl border border-sky-300 bg-white p-3.5 shadow-2xl dark:border-sky-700 dark:bg-slate-900"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-800 dark:text-sky-300">
              <Pencil className="h-3.5 w-3.5" />
              <span>Yazıyı Düzenle</span>
            </span>
            <button
              type="button"
              onClick={() => setActiveEditor(null)}
              aria-label="Kapat"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <textarea
            ref={textareaRef}
            value={activeEditor.draftText}
            onChange={(e) =>
              setActiveEditor((prev) =>
                prev ? { ...prev, draftText: e.target.value } : null
              )
            }
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                handleSave();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                setActiveEditor(null);
              }
            }}
            rows={Math.min(6, Math.max(2, Math.ceil(activeEditor.draftText.length / 48)))}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {overrides[activeEditor.key] !== undefined && (
                <button
                  type="button"
                  onClick={handleRestoreOneText}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Orijinale Dön</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveEditor(null)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              >
                İptal
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Kaydet</span>
              </button>
            </div>
          </div>

          {/* Delete Text / Delete Section / Switch to Image Actions */}
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
            {activeEditor.nearbyImage && (
              <button
                type="button"
                onClick={() => {
                  const img = activeEditor.nearbyImage;
                  if (!img) return;
                  const popoverWidth = Math.min(460, window.innerWidth - 24);
                  const { left, top } = clampPopoverPosition(
                    img.rect,
                    popoverWidth,
                    360,
                    window.innerWidth,
                    window.innerHeight
                  );
                  setActiveEditor(null);
                  setImageError(null);
                  setActiveImageEditor({
                    key: img.key,
                    label: img.label,
                    originalSrc: img.originalSrc,
                    draftSrc: img.currentSrc,
                    sectionKey: activeEditor.sectionKey,
                    sectionLabel: activeEditor.sectionLabel,
                    left,
                    top,
                  });
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-800/80 dark:bg-emerald-950/50 dark:text-emerald-200 cursor-pointer"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                <span>Görseli Değiştir</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleDeleteText}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-800/80 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Bu Yazıyı Sil</span>
            </button>
            {activeEditor.sectionKey && (
              <button
                type="button"
                onClick={handleDeleteSection}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>
                  Bölümü Sil
                  {activeEditor.sectionLabel
                    ? ` (${formatShortLabel(activeEditor.sectionLabel, 22)})`
                    : ''}
                </span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Floating Inline Image Replacement Popover */}
      {activeImageEditor && (
        <div
          data-text-editor-ui="true"
          role="dialog"
          aria-label="Resmi değiştir"
          style={{
            position: 'fixed',
            left: `${activeImageEditor.left}px`,
            top: `${activeImageEditor.top}px`,
            width: 'min(460px, calc(100vw - 24px))',
          }}
          className="z-50 rounded-xl border border-emerald-300 bg-white p-4 shadow-2xl dark:border-emerald-700 dark:bg-slate-900"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Resmi Değiştir · {formatShortLabel(activeImageEditor.label, 28)}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setActiveImageEditor(null);
                setImageError(null);
              }}
              aria-label="Kapat"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Live Preview */}
          <div className="mb-3 h-32 w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-950">
            {isSafeImageSrc(activeImageEditor.draftSrc) ? (
              <img
                src={activeImageEditor.draftSrc}
                alt="Görsel önizleme"
                data-skip-inline-image-edit="true"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-500">
                Önizleme için geçerli bir görsel seçin
              </div>
            )}
          </div>

          {/* File Upload Trigger */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null;
              e.target.value = '';
              void handleFileSelected(file);
            }}
          />
          <button
            type="button"
            disabled={imageUploading}
            onClick={() => fileInputRef.current?.click()}
            className="mb-2.5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>
              {imageUploading
                ? 'Görsel hazırlanıyor...'
                : 'Bilgisayardan Resim Yükle (JPG, PNG, WebP)'}
            </span>
          </button>

          {/* Direct URL Input */}
          <label
            htmlFor="inline-image-url-input"
            className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400"
          >
            veya Görsel Bağlantısı (URL) Yapıştırın
          </label>
          <input
            id="inline-image-url-input"
            type="text"
            value={
              activeImageEditor.draftSrc.startsWith('data:')
                ? ''
                : activeImageEditor.draftSrc
            }
            placeholder={
              activeImageEditor.draftSrc.startsWith('data:')
                ? 'Yüklenen yerel görsel seçili (URL girmek için yazın)'
                : 'https://... veya /assets/...'
            }
            onChange={(e) => {
              setImageError(null);
              setActiveImageEditor((prev) =>
                prev ? { ...prev, draftSrc: e.target.value } : null
              );
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSaveImage();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                setActiveImageEditor(null);
              }
            }}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />

          {imageError && (
            <p role="alert" className="mt-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400">
              {imageError}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {imageOverrides[activeImageEditor.key] !== undefined && (
                <button
                  type="button"
                  onClick={() => {
                    onRemoveImageOverride(activeImageEditor.key);
                    setActiveImageEditor(null);
                    setImageError(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Orijinal Resme Dön</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveImageEditor(null);
                  setImageError(null);
                }}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              >
                İptal
              </button>
              <button
                type="button"
                disabled={imageUploading || imageSaving}
                onClick={() => void handleSaveImage()}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{imageSaving ? 'Kaydediliyor...' : 'Resmi Kaydet'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
