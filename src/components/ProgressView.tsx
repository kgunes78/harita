import { useMemo, useState } from 'react';
import { ArrowRight, Compass, RotateCcw } from 'lucide-react';
import type { BasinId, UserProgress } from '../types/geography';
import { BASIN_META, RIVERS } from '../data/rivers';
import { LEARNING_UNITS } from '../data/curriculum';
import {
  computeBasinMastery,
  formatTimer,
  getWeakestRivers,
} from '../utils/gameEngine';

interface ProgressViewProps {
  progress: UserProgress;
  onPracticeWeakRivers: (riverIds: string[]) => void;
  onStartBasinGame: (basin: BasinId) => void;
  onResetProgress: () => void;
}

const BASIN_ORDER: BasinId[] = [
  'karadeniz',
  'ege',
  'akdeniz',
  'marmara',
  'basra',
  'hazar',
];

const MODE_LABELS: Record<string, string> = {
  eslestirme: 'Eşleştirme',
  'haritada-bul': 'Haritada Bul',
  kesif: 'Keşif',
};

export function ProgressView({
  progress,
  onPracticeWeakRivers,
  onStartBasinGame,
  onResetProgress,
}: ProgressViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const basinMastery = useMemo(
    () => computeBasinMastery(RIVERS, progress.masteredRiverIds),
    [progress.masteredRiverIds]
  );

  const weakestRivers = useMemo(
    () => getWeakestRivers(RIVERS, progress.missedRiverCounts, 6),
    [progress.missedRiverCounts]
  );

  const sortedGameHistory = useMemo(
    () => [...progress.gameHistory].sort((a, b) => b.score - a.score).slice(0, 12),
    [progress.gameHistory]
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            İlerleme ve Puan Tablosu
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Havza bazlı hakimiyet oranlarınız, oyun rekorlarınız ve tekrar etmeniz gereken akarsular.
          </p>
        </div>

        <div>
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-rose-700 dark:text-rose-400">
                Tüm ilerleme silinsin mi?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
              >
                Evet, Sıfırla
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Vazgeç
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Verileri Sıfırla
            </button>
          )}
        </div>
      </div>

      {/* Overview Row */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Müfredat İlerlemesi</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {progress.completedUnitIds.length} / {LEARNING_UNITS.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Haritada Bilinen Akarsu</p>
          <p className="mt-2 font-mono text-2xl font-bold text-sky-700 tabular-nums dark:text-sky-400">
            {progress.masteredRiverIds.length} / {RIVERS.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Tamamlanan Oyun</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {progress.gameHistory.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Tamamlanan Sınav</p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
            {progress.quizHistory.length}
          </p>
        </div>
      </section>

      {/* Two-Column Breakdown: Basin Mastery + Weak Rivers */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Basin Mastery */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            Havza Bazlı Hakimiyet
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Harita oyununda doğru eşleştirdiğiniz veya ünitesini tamamladığınız akarsulara göre hesaplanır.
          </p>

          <div className="mt-5 space-y-4">
            {BASIN_ORDER.map((basinId) => {
              const info = BASIN_META[basinId];
              const stat = basinMastery[basinId];
              return (
                <div key={basinId} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {info.label}
                      </span>
                      <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                        {stat.mastered}/{stat.total}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                        %{stat.pct}
                      </span>
                      <button
                        type="button"
                        onClick={() => onStartBasinGame(basinId)}
                        className="text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400 cursor-pointer"
                      >
                        Çalış
                      </button>
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${stat.pct}%`,
                        backgroundColor: info.colorHex,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Weak-Point River Practice */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            Tekrar Edilmesi Gereken Akarsular
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Harita oyunlarında en sık karıştırdığınız akarsular burada toplanır.
          </p>

          {weakestRivers.length === 0 ? (
            <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50/70 p-5 text-center dark:border-slate-800 dark:bg-slate-950/50">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Henüz hatalı eşleştirilen akarsu kaydı yok.
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Oyun Alanı’nda pratik yaptıkça zorlandığınız akarsular otomatik olarak listelenir.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {weakestRivers.map(({ river, misses }) => (
                  <li
                    key={river.id}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {river.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {river.basinLabel} Havzası · #{river.pinNumber}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-rose-700 tabular-nums dark:text-rose-400">
                      {misses} hata
                    </span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() =>
                  onPracticeWeakRivers(weakestRivers.map((w) => w.river.id))
                }
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 cursor-pointer"
              >
                <Compass className="h-4 w-4" />
                Hatalı Akarsuları Haritada Tekrar Çalış
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Puan Tablosu (Game Score History) */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              Puan Tablosu (En İyi Oyun Skorları)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Tamamladığınız harita eşleştirme ve bulma turları puana göre sıralanır.
            </p>
          </div>
        </div>

        {sortedGameHistory.length === 0 ? (
          <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50/70 p-6 text-center dark:border-slate-800 dark:bg-slate-950/50">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Henüz kaydedilmiş oyun skoru bulunmuyor.
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Oyun Alanı’nda bir tur tamamladığınızda skorunuz buraya eklenir.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2.5 pr-4">#</th>
                  <th className="py-2.5 pr-4">Mod</th>
                  <th className="py-2.5 pr-4">Havza</th>
                  <th className="py-2.5 pr-4">Puan</th>
                  <th className="py-2.5 pr-4">Doğru</th>
                  <th className="py-2.5 pr-4">Doğruluk</th>
                  <th className="py-2.5 pr-4">Süre</th>
                  <th className="py-2.5 text-right">Tarih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sortedGameHistory.map((row, idx) => (
                  <tr key={row.id} className="text-slate-800 dark:text-slate-200">
                    <td className="py-3 pr-4 font-mono text-xs text-slate-500 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-3 pr-4 font-medium">
                      {MODE_LABELS[row.mode] ?? row.mode}
                    </td>
                    <td className="py-3 pr-4">
                      {row.basin === 'tumu'
                        ? 'Tümü'
                        : BASIN_META[row.basin].shortLabel}
                    </td>
                    <td className="py-3 pr-4 font-mono font-bold text-sky-700 tabular-nums dark:text-sky-400">
                      {row.score}/100
                    </td>
                    <td className="py-3 pr-4 font-mono tabular-nums">
                      {row.correctCount}/{row.totalCount}
                    </td>
                    <td className="py-3 pr-4 font-mono text-emerald-700 tabular-nums dark:text-emerald-400">
                      %{row.accuracyPct}
                    </td>
                    <td className="py-3 pr-4 font-mono tabular-nums">
                      {formatTimer(row.durationSec)}
                    </td>
                    <td className="py-3 text-right font-mono text-xs text-slate-500 tabular-nums">
                      {new Date(row.dateIso).toLocaleDateString('tr-TR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
