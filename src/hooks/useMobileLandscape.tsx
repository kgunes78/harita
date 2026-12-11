import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  computeViewportOrientation,
  type ViewportOrientationState,
} from '../utils/mobileLandscapeLayout';

export interface MobileLandscapeContextValue extends ViewportOrientationState {
  userPreferPortrait: boolean;
  togglePortraitOverride: () => void;
  tryLockNativeLandscape: () => void;
}

const DEFAULT_CONTEXT: MobileLandscapeContextValue = {
  isPortraitPhone: false,
  isPhysicalLandscapePhone: false,
  isAutoRotatedLandscape: false,
  isMobileLandscape: false,
  stageWidth: 1440,
  stageHeight: 900,
  userPreferPortrait: false,
  togglePortraitOverride: () => {},
  tryLockNativeLandscape: () => {},
};

export const MobileLandscapeContext =
  createContext<MobileLandscapeContextValue>(DEFAULT_CONTEXT);

export function useMobileLandscapeContext(): MobileLandscapeContextValue {
  return useContext(MobileLandscapeContext);
}

const PORTRAIT_PREF_KEY = 'cografya-mobile-prefer-portrait';

function readViewportSize(): { width: number; height: number } {
  if (typeof window === 'undefined') {
    return { width: 1440, height: 900 };
  }
  const vv = window.visualViewport;
  return {
    width: Math.round(vv?.width ?? window.innerWidth),
    height: Math.round(vv?.height ?? window.innerHeight),
  };
}

function attemptNativeOrientationLock(): void {
  if (typeof window === 'undefined') return;
  try {
    const orientation = window.screen?.orientation as
      | (ScreenOrientation & { lock?: (mode: string) => Promise<void> })
      | undefined;
    if (orientation && typeof orientation.lock === 'function') {
      orientation.lock('landscape').catch(() => {
        // Silently ignore browser gesture/fullscreen restrictions; CSS auto-rotation handles it seamlessly
      });
    }
  } catch {
    // Ignore unsupported environments
  }
}

export function useMobileLandscape(): MobileLandscapeContextValue {
  const [viewport, setViewport] = useState(readViewportSize);
  const [userPreferPortrait, setUserPreferPortrait] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(PORTRAIT_PREF_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const updateSize = () => {
      setViewport(readViewportSize());
    };
    window.addEventListener('resize', updateSize);
    window.addEventListener('orientationchange', updateSize);
    window.visualViewport?.addEventListener('resize', updateSize);

    return () => {
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('orientationchange', updateSize);
      window.visualViewport?.removeEventListener('resize', updateSize);
    };
  }, []);

  const orientation = useMemo(
    () =>
      computeViewportOrientation(
        viewport.width,
        viewport.height,
        userPreferPortrait
      ),
    [viewport.width, viewport.height, userPreferPortrait]
  );

  // Best-effort native Screen Orientation lock when opened on a mobile phone
  useEffect(() => {
    if (orientation.isAutoRotatedLandscape) {
      attemptNativeOrientationLock();
    }
  }, [orientation.isAutoRotatedLandscape]);

  // Synchronize HTML attributes & body scroll lock while auto-rotated 90°
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const html = document.documentElement;
    const body = document.body;

    html.dataset.mobileLandscape = orientation.isMobileLandscape ? 'true' : 'false';
    html.dataset.autoRotated = orientation.isAutoRotatedLandscape ? 'true' : 'false';

    if (orientation.isAutoRotatedLandscape) {
      html.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
      body.style.height = '100%';
    } else {
      html.style.overflow = '';
      body.style.overflow = '';
      body.style.height = '';
    }

    return () => {
      html.style.overflow = '';
      body.style.overflow = '';
      body.style.height = '';
    };
  }, [orientation.isMobileLandscape, orientation.isAutoRotatedLandscape]);

  const togglePortraitOverride = useCallback(() => {
    setUserPreferPortrait((prev) => {
      const next = !prev;
      try {
        if (next) {
          window.sessionStorage.setItem(PORTRAIT_PREF_KEY, '1');
        } else {
          window.sessionStorage.removeItem(PORTRAIT_PREF_KEY);
          attemptNativeOrientationLock();
        }
      } catch {
        // Ignore sessionStorage errors
      }
      return next;
    });
  }, []);

  const tryLockNativeLandscape = useCallback(() => {
    attemptNativeOrientationLock();
  }, []);

  return useMemo(
    () => ({
      ...orientation,
      userPreferPortrait,
      togglePortraitOverride,
      tryLockNativeLandscape,
    }),
    [
      orientation,
      userPreferPortrait,
      togglePortraitOverride,
      tryLockNativeLandscape,
    ]
  );
}
