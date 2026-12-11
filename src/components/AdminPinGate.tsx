import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Delete,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import type { AdminPinSource } from '../utils/adminServerAuth';
import {
  ADMIN_PIN_MAX_LENGTH,
  ADMIN_PIN_MIN_LENGTH,
  appendPinDigit,
  isValidPinInput,
  removeLastPinDigit,
  sanitizePinInput,
} from '../utils/adminPanel';

interface AdminPinGateProps {
  onAuthenticated: (token: string, source: AdminPinSource) => void;
  onCancel: () => void;
}

interface StatusResponse {
  configured: boolean;
  source: AdminPinSource;
  lockedOutSeconds: number;
}

const KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function AdminPinGate({
  onAuthenticated,
  onCancel,
}: AdminPinGateProps) {
  const [statusLoading, setStatusLoading] = useState(true);
  const [pinSource, setPinSource] = useState<AdminPinSource>('unconfigured');
  const [lockedOutSeconds, setLockedOutSeconds] = useState(0);

  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [activeField, setActiveField] = useState<'pin' | 'confirm'>('pin');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadStatus = async () => {
      try {
        const res = await fetch('/api/admin/status', { cache: 'no-store' });
        const contentType = res.headers.get('content-type') ?? '';
        if (!res.ok || !contentType.includes('application/json')) {
          throw new Error('BACKEND_UNAVAILABLE');
        }
        const data = (await res.json()) as StatusResponse;
        if (!active) return;
        setPinSource(data.source);
        setLockedOutSeconds(data.lockedOutSeconds ?? 0);
      } catch (err) {
        if (!active) return;
        if (err instanceof Error && err.message === 'BACKEND_UNAVAILABLE') {
          setErrorMessage(
            'Admin PIN servisi aktif değil. Cloudflare Pages veya Netlify üzerinde Admin Paneli için projeyi Git/CLI ile yayınlayıp ADMIN_PIN ortam değişkenini ekleyin.'
          );
        } else {
          setErrorMessage(
            'Yönetici sunucu bağlantısı kurulamadı. Sayfayı yenileyip tekrar deneyin.'
          );
        }
      } finally {
        if (active) setStatusLoading(false);
      }
    };
    loadStatus();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (lockedOutSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setLockedOutSeconds((sec) => (sec > 1 ? sec - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockedOutSeconds]);

  const isSetupMode = pinSource === 'unconfigured';

  const handleKeypadDigit = (digit: string) => {
    setErrorMessage(null);
    if (isSetupMode && activeField === 'confirm') {
      setConfirmPin((prev) => appendPinDigit(prev, digit));
    } else {
      setPin((prev) => appendPinDigit(prev, digit));
    }
  };

  const handleKeypadBackspace = () => {
    setErrorMessage(null);
    if (isSetupMode && activeField === 'confirm') {
      setConfirmPin((prev) => removeLastPinDigit(prev));
    } else {
      setPin((prev) => removeLastPinDigit(prev));
    }
  };

  const handleKeypadClear = () => {
    setErrorMessage(null);
    if (isSetupMode && activeField === 'confirm') {
      setConfirmPin('');
    } else {
      setPin('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || lockedOutSeconds > 0) return;
    setErrorMessage(null);

    if (isSetupMode) {
      if (!isValidPinInput(pin)) {
        setErrorMessage(
          `PIN kodu ${ADMIN_PIN_MIN_LENGTH} ile ${ADMIN_PIN_MAX_LENGTH} rakam arasında olmalıdır.`
        );
        return;
      }
      if (pin !== confirmPin) {
        setErrorMessage('Girilen PIN kodları eşleşmiyor.');
        return;
      }

      setSubmitting(true);
      try {
        const res = await fetch('/api/admin/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pin }),
        });
        const data = (await res.json()) as {
          token?: string;
          source?: AdminPinSource;
          message?: string;
          errorCode?: string;
        };
        if (!res.ok || !data.token) {
          if (data.errorCode === 'already_configured') {
            setPinSource('claimed');
            setConfirmPin('');
          }
          setErrorMessage(data.message ?? 'PIN oluşturulamadı.');
          return;
        }
        onAuthenticated(data.token, data.source ?? 'claimed');
      } catch {
        setErrorMessage('Sunucuya bağlanılamadı.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!pin.trim()) {
      setErrorMessage('Lütfen PIN kodunuzu girin.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      const data = (await res.json()) as {
        token?: string;
        source?: AdminPinSource;
        message?: string;
        lockedOutSeconds?: number;
        errorCode?: string;
      };
      if (!res.ok || !data.token) {
        if (data.errorCode === 'setup_required') {
          setPinSource('unconfigured');
        }
        if (typeof data.lockedOutSeconds === 'number' && data.lockedOutSeconds > 0) {
          setLockedOutSeconds(data.lockedOutSeconds);
        }
        setPin('');
        setErrorMessage(data.message ?? 'PIN kodu hatalı.');
        return;
      }
      onAuthenticated(data.token, data.source ?? pinSource);
    } catch {
      setErrorMessage('Sunucuya bağlanılamadı.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-10 sm:py-14">
      <button
        type="button"
        onClick={onCancel}
        className="mb-5 inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Platforma Dön</span>
      </button>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-slate-900">
        {statusLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-10 text-slate-500 dark:text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-sky-600" />
            <p className="text-sm font-medium">Güvenlik durumu kontrol ediliyor...</p>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                {isSetupMode ? (
                  <KeyRound className="h-5 w-5" />
                ) : (
                  <Lock className="h-5 w-5" />
                )}
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {isSetupMode ? "Yönetici PIN'i Oluştur" : 'Admin Paneli Girişi'}
                </h1>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {isSetupMode
                    ? 'Sayfa ve harita düzenleme araçlarını kilitlemek için 4–8 haneli yönetici PIN kodunuzu belirleyin.'
                    : 'Sayfa metinlerini ve 15 etkileşimli haritayı düzenlemek için yönetici PIN kodunuzu girin.'}
                </p>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-pin-input"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {isSetupMode ? 'Yeni Yönetici PIN (4–8 Rakam)' : 'Yönetici PIN Kodu'}
                </label>
                <input
                  id="admin-pin-input"
                  type="password"
                  inputMode="numeric"
                  autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                  autoFocus
                  disabled={submitting || lockedOutSeconds > 0}
                  maxLength={ADMIN_PIN_MAX_LENGTH}
                  value={pin}
                  onFocus={() => setActiveField('pin')}
                  onChange={(e) => {
                    setErrorMessage(null);
                    setPin(sanitizePinInput(e.target.value));
                  }}
                  placeholder="••••"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-center font-mono text-xl tracking-[0.5em] text-slate-900 placeholder:tracking-[0.35em] focus:border-sky-500 focus:bg-white focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              {isSetupMode && (
                <div>
                  <label
                    htmlFor="admin-pin-confirm"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    PIN Kodu Tekrar
                  </label>
                  <input
                    id="admin-pin-confirm"
                    type="password"
                    inputMode="numeric"
                    autoComplete="new-password"
                    disabled={submitting}
                    maxLength={ADMIN_PIN_MAX_LENGTH}
                    value={confirmPin}
                    onFocus={() => setActiveField('confirm')}
                    onChange={(e) => {
                      setErrorMessage(null);
                      setConfirmPin(sanitizePinInput(e.target.value));
                    }}
                    placeholder="••••"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-center font-mono text-xl tracking-[0.5em] text-slate-900 placeholder:tracking-[0.35em] focus:border-sky-500 focus:bg-white focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              )}

              {/* Visual dot indicator */}
              <div className="flex items-center justify-center gap-2 py-1" aria-hidden="true">
                {Array.from({ length: Math.max(4, (activeField === 'confirm' && isSetupMode ? confirmPin : pin).length) }).map((_, idx) => {
                  const activeValue =
                    isSetupMode && activeField === 'confirm' ? confirmPin : pin;
                  const filled = idx < activeValue.length;
                  return (
                    <span
                      key={idx}
                      className={`h-2.5 w-2.5 rounded-full transition-colors ${
                        filled
                          ? 'bg-sky-600 dark:bg-sky-400'
                          : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Numeric Keypad */}
              <div className="grid grid-cols-3 gap-2 pt-1" role="group" aria-label="PIN tuş takımı">
                {KEYPAD_DIGITS.map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    disabled={submitting || lockedOutSeconds > 0}
                    onClick={() => handleKeypadDigit(digit)}
                    className="rounded-xl border border-slate-200 bg-slate-50 py-2.5 font-mono text-base font-bold text-slate-800 transition-colors hover:bg-slate-100 active:bg-sky-50 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={submitting || lockedOutSeconds > 0}
                  onClick={handleKeypadClear}
                  className="rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Temizle
                </button>
                <button
                  type="button"
                  disabled={submitting || lockedOutSeconds > 0}
                  onClick={() => handleKeypadDigit('0')}
                  className="rounded-xl border border-slate-200 bg-slate-50 py-2.5 font-mono text-base font-bold text-slate-800 transition-colors hover:bg-slate-100 active:bg-sky-50 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  0
                </button>
                <button
                  type="button"
                  disabled={submitting || lockedOutSeconds > 0}
                  onClick={handleKeypadBackspace}
                  aria-label="Son rakamı sil"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Delete className="h-4 w-4" />
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting || lockedOutSeconds > 0}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-50 dark:bg-sky-600 dark:hover:bg-sky-500 cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                <span>
                  {lockedOutSeconds > 0
                    ? `Kilitli (${lockedOutSeconds} sn)`
                    : isSetupMode
                    ? "PIN Oluştur ve Paneli Aç"
                    : 'Giriş Yap'}
                </span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
