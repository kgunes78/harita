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

const LANDSCAPE_OPT_IN_KEY = 'cografya-mobile-force-landscape';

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
  // Default to natural upright portrait mode on phones so navigation, scrolling,
  // and keyboards feel native; users can still tap "Yatay" or rotate their phone
  // physically for full-screen landscape map play.
  const [userPreferPortrait, setUserPreferPortrait] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return window.sessionStorage.getItem(LANDSCAPE_OPT_IN_KEY) !== '1';
    } catch {
      return true;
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

  // Best-effort native Screen Orientation lock when user explicitly toggles Yatay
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
          window.sessionStorage.removeItem(LANDSCAPE_OPT_IN_KEY);
        } else {
          window.sessionStorage.setItem(LANDSCAPE_OPT_IN_KEY, '1');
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
