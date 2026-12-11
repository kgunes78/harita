import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  MapPin,
} from 'lucide-react';
import type {
  BasinFilter,
  LearningUnit,
  RiverGeometry,
  UserProgress,
} from '../types/geography';
import { LEARNING_UNITS } from '../data/curriculum';
import { BASIN_META, RIVERS, RIVERS_BY_ID } from '../data/rivers';
import {
  MAP_IMAGE_HEIGHT,
  MAP_IMAGE_SRC,
  MAP_IMAGE_WIDTH,
} from '../data/riverMapGeometry';
import { branchesToSvgPath, getRiverGeometry } from '../utils/gameEngine';
import { getRiverLandformPhoto } from '../utils/landformMedia';
import { getPastelButtonClass } from '../utils/pastelButtons';
import { TurkeyRiverMap } from './TurkeyRiverMap';

interface LearningPathViewProps {
  progress: UserProgress;
  customGeometry: Record<string, RiverGeometry>;
  onStartGame: (basin?: BasinFilter) => void;
  onCompleteUnit: (unitId: string, riverIds: string[]) => void;
  onInspectRiverInExplore: (riverId: string) => void;
}

export function LearningPathView({
  progress,
  customGeometry,
  onStartGame,
  onCompleteUnit,
  onInspectRiverInExplore,
}: LearningPathViewProps) {
  const [activeUnitId, setActiveUnitId] = useState<string | null>(null);
  const [selectedMapRiverId, setSelectedMapRiverId] = useState<string | null>(null);
  const [unitAnswers, setUnitAnswers] = useState<Record<string, number>>({});
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const activeUnit: LearningUnit | null = useMemo(
    () => LEARNING_UNITS.find((u) => u.id === activeUnitId) ?? null,
    [activeUnitId]
  );

  const bestGameScore = useMemo(() => {
    if (progress.gameHistory.length === 0) return 0;
    return Math.max(...progress.gameHistory.map((g) => g.score));
  }, [progress.gameHistory]);

  const avgQuizScore = useMemo(() => {
    if (progress.quizHistory.length === 0) return null;
    const sum = progress.quizHistory.reduce((acc, q) => acc + q.scorePct, 0);
    return Math.round(sum / progress.quizHistory.length);
  }, [progress.quizHistory]);

  const openUnit = (unit: LearningUnit) => {
    setActiveUnitId(unit.id);
    setSelectedMapRiverId(unit.highlightRiverIds[0] ?? null);
    setUnitAnswers({});
  };

  // Active Interactive Lesson Studio View
  if (activeUnit) {
    const unitRivers = activeUnit.highlightRiverIds
      .map((id) => RIVERS_BY_ID[id])
      .filter(Boolean);
    const inspectedRiver =
      (selectedMapRiverId && RIVERS_BY_ID[selectedMapRiverId]) || unitRivers[0];
    const isCompleted = progress.completedUnitIds.includes(activeUnit.id);

    const allAnswered = activeUnit.conceptChecks.every(
      (q) => unitAnswers[q.id] !== undefined
    );
    const allCorrect = activeUnit.conceptChecks.every(
      (q) => unitAnswers[q.id] === q.correctIndex
    );

    const handleSelectOption = (questionId: string, optionIndex: number) => {
      const nextAnswers = { ...unitAnswers, [questionId]: optionIndex };
      setUnitAnswers(nextAnswers);

      const solvedAll = activeUnit.conceptChecks.every(
        (q) => nextAnswers[q.id] === q.correctIndex
      );
      if (solvedAll) {
        onCompleteUnit(activeUnit.id, activeUnit.highlightRiverIds);
      }
    };

    const currentUnitIndex = LEARNING_UNITS.findIndex((u) => u.id === activeUnit.id);
    const nextUnit = LEARNING_UNITS[currentUnitIndex + 1] ?? null;

    return (
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        {/* Top Lesson Breadcrumb & Actions */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveUnitId(null)}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${getPastelButtonClass(
                'periwinkle'
              )}`}
            >
              <ArrowLeft className="h-4 w-4" />
              Öğrenme Yoluna Dön
            </button>
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Ünite {activeUnit.order}</span>
                <span aria-hidden="true">·</span>
                <span>{activeUnit.durationMin} dk okuma ve uygulama</span>
                {isCompleted && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      Tamamlandı
                    </span>
                  </>
                )}
              </div>
              <h1 className="mt-0.5 text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                {activeUnit.title}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onStartGame(activeUnit.targetBasin)}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${getPastelButtonClass(
              'sky',
              true
            )}`}
          >
            <Compass className="h-4 w-4" />
            Bu Havzayı Haritada Oyna
          </button>
        </div>

        {/* Two-Zone Educational Studio Layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left Zone (7 cols): Interactive Unit River Map + Concepts */}
          <div className="space-y-6 lg:col-span-7">
            <TurkeyRiverMap
              activeRivers={unitRivers}
              customGeometry={customGeometry}
              matchedRiverIds={new Set()}
              selectedPinRiverId={inspectedRiver?.id ?? null}
              showFlowAnimation
              compact
              instructionText="Ünitede incelenen akarsu çizgilerine veya numaralarına tıklayarak kaynak, döküldüğü yer ve sınav notlarını altta görün"
              onPinClick={(id) => setSelectedMapRiverId(id)}
            />

            {/* Selected River Contextual Strip */}
            {inspectedRiver && (
              (() => {
                const riverPhoto = getRiverLandformPhoto(inspectedRiver);
                return (
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col sm:flex-row">
                      <figure className="relative h-44 w-full shrink-0 overflow-hidden bg-slate-100 sm:h-auto sm:w-48 dark:bg-slate-950">
                        <img
                          src={riverPhoto.src}
                          alt={riverPhoto.alt}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent px-2.5 pb-1.5 pt-5 text-[10px] font-medium text-white">
                          {riverPhoto.caption}
                        </figcaption>
                      </figure>
                      <div className="flex-1 p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-mono font-semibold">#{inspectedRiver.pinNumber}</span>
                              <span aria-hidden="true">·</span>
                              <span>{BASIN_META[inspectedRiver.basin].label}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{inspectedRiver.lengthKm} km</span>
                            </div>
                            <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-50">
                              {inspectedRiver.name}
                            </h2>
                          </div>
                          <button
                            type="button"
                            onClick={() => onInspectRiverInExplore(inspectedRiver.id)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${getPastelButtonClass(
                              'teal'
                            )}`}
                          >
                            <MapPin className="h-3.5 w-3.5" />
                            Keşif Modunda Aç
                          </button>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {inspectedRiver.regionSummary}
                        </p>
                        <div className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-100 pt-3 text-xs sm:grid-cols-3 dark:border-slate-800">
                          <div>
                            <span className="text-slate-500 dark:text-slate-400">Kaynak: </span>
                            <span className="font-medium text-slate-900 dark:text-slate-100">
                              {inspectedRiver.source}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 dark:text-slate-400">Döküldüğü Yer: </span>
                            <span className="font-medium text-slate-900 dark:text-slate-100">
                              {inspectedRiver.mouth}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 dark:text-slate-400">Rejim: </span>
                            <span className="font-medium text-slate-900 dark:text-slate-100">
                              {inspectedRiver.regime}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()
            )}

            {/* Lesson Core Concepts */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                Ünite Özeti ve Kavramlar
              </h2>
              <p className="mt-2 font-serif text-base leading-relaxed text-slate-700 dark:text-slate-300">
                {activeUnit.summary}
              </p>

              <div className="mt-6 space-y-5 divide-y divide-slate-100 dark:divide-slate-800">
                {activeUnit.keyPoints.map((kp, idx) => (
                  <div key={kp.heading} className={idx > 0 ? 'pt-5' : ''}>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {idx + 1}. {kp.heading}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {kp.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-lg border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-900/70 dark:bg-sky-950/40">
                <p className="text-xs font-semibold text-sky-800 dark:text-sky-300">
                  Sınavda Ne Çıkar? (YKS / KPSS Notu)
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {activeUnit.examSpotlight}
                </p>
              </div>
            </div>
          </div>

          {/* Right Zone (5 cols): Interactive Concept Check */}
          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  Ünite Kontrol Testi
                </h2>
                <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  {Object.keys(unitAnswers).length}/{activeUnit.conceptChecks.length} yanıtlandı
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Soruları doğru yanıtladığınızda bu ünite otomatik olarak tamamlandı işaretlenir.
              </p>

              <div className="mt-5 space-y-6">
                {activeUnit.conceptChecks.map((q, qIdx) => {
                  const chosen = unitAnswers[q.id];
                  const isCorrect = chosen === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="space-y-3 border-t border-slate-100 pt-5 first:border-t-0 first:pt-0 dark:border-slate-800"
                    >
                      <p className="text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const selected = chosen === optIdx;
                          const showCorrect =
                            chosen !== undefined && optIdx === q.correctIndex;
                          const showWrong = selected && optIdx !== q.correctIndex;

                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => handleSelectOption(q.id, optIdx)}
                              className={`flex w-full items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                                showCorrect
                                  ? 'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-200'
                                  : showWrong
                                    ? 'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-200'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-200 dark:hover:border-sky-700'
                              }`}
                            >
                              <span className="font-mono text-xs font-semibold opacity-70 mt-0.5">
                                {String.fromCharCode(65 + optIdx)})
                              </span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {chosen !== undefined && (
                        <div
                          className={`rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed ${
                            isCorrect
                              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                              : 'border-amber-200 bg-amber-50/80 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200'
                          }`}
                        >
                          <span className="font-semibold">
                            {isCorrect ? 'Doğru: ' : 'İpucu: '}
                          </span>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Completion Banner & Next Step */}
              <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
                {isCompleted || (allAnswered && allCorrect) ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>Ünite başarıyla tamamlandı ve ilerlemenize kaydedildi.</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onStartGame(activeUnit.targetBasin)}
                        className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                          'sky',
                          true
                        )}`}
                      >
                        Harita Pratiği Yap
                      </button>
                      {nextUnit && (
                        <button
                          type="button"
                          onClick={() => openUnit(nextUnit)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                            'mint'
                          )}`}
                        >
                          Sonraki Ünite ({nextUnit.order})
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onCompleteUnit(activeUnit.id, activeUnit.highlightRiverIds)
                    }
                    className={`w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                      'sage'
                    )}`}
                  >
                    Üniteyi Okudum, Tamamlandı İşaretle
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // Platform Curriculum Overview Landing
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      {/* 2-Column Editorial Hero Split */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              YKS-TYT · KPSS Coğrafya Müfredatı
            </p>
            <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.15] dark:text-slate-50">
              Türkiye’nin akarsularını ve havzalarını harita üzerinde öğrenin
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Türkiye Akarsu Bulma Oyunu’nu 6 yapılandırılmış ders ünitesi, 40 akarsuyu
              kapsayan etkileşimli hidrografya rehberi ve açıklamalı sınav merkeziyle
              birleştiren eksiksiz coğrafya çalışma alanı.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onStartGame('tumu')}
              className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${getPastelButtonClass(
                'sky',
                true
              )}`}
            >
              Harita Oyununu Başlat
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => openUnit(LEARNING_UNITS[0])}
              className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${getPastelButtonClass(
                'lavender'
              )}`}
            >
              <BookOpen className="h-4 w-4" />
              01. Üniteye Başla
            </button>
          </div>
        </div>

        <div className="relative min-h-[260px] overflow-hidden rounded-xl border border-slate-200 bg-slate-900 lg:col-span-5 dark:border-slate-800">
          {!heroImgFailed ? (
            <img
              src="/src/assets/images/hero_anatolia_river_valley_1795796682057.jpg"
              alt="Anadolu kanyonlarından kıvrılarak akan akarsu vadisi"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-900 to-slate-900 p-6 text-slate-200">
              <Compass className="h-12 w-12 opacity-60" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
            <p className="text-xs font-medium text-sky-200">
              Anadolu Hidrografya Atlası · 40 Akarsu, 6 Su Havzası
            </p>
            <p className="mt-1 text-sm font-semibold text-white">
              Kızılırmak’tan Fırat’a tüm akarsu ağını canlı haritada keşfedin.
            </p>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Live Progress Strip */}
      <section
        aria-label="Öğrenme özeti"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Tamamlanan Ünite
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {progress.completedUnitIds.length} / {LEARNING_UNITS.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Ustalaşılan Akarsu
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
            {progress.masteredRiverIds.length} / {RIVERS.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            En Yüksek Oyun Puanı
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-sky-700 tabular-nums dark:text-sky-400">
            {bestGameScore} / 100
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Sınav Ortalaması
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
            {avgQuizScore !== null ? `%${avgQuizScore}` : '—'}
          </p>
        </div>
      </section>

      {/* 6 Structured Geography Curriculum Units */}
      <section aria-labelledby="curriculum-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="curriculum-heading"
              className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
            >
              Yapılandırılmış Coğrafya Müfredatı
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Her ünite etkileşimli havza haritası, sınav notları ve kısa kontrol testi içerir.
            </p>
          </div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            6 Ünite · Toplam 42 dk çalışma süresi
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {LEARNING_UNITS.map((unit, unitIdx) => {
            const completed = progress.completedUnitIds.includes(unit.id);
            const basinName =
              unit.targetBasin === 'tumu'
                ? 'Tüm Havzalar'
                : BASIN_META[unit.targetBasin].label;

            return (
              <article
                key={unit.id}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-sky-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-700"
              >
                {unit.coverImage ? (
                  <div className="h-36 w-full overflow-hidden border-b border-slate-100 bg-slate-100 dark:border-slate-800 dark:bg-slate-800">
                    <img
                      src={unit.coverImage}
                      alt={unit.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    aria-hidden="true"
                    className="relative flex h-36 w-full items-center justify-center overflow-hidden border-b border-slate-100 bg-[#E6F3FC] dark:border-slate-800 dark:bg-slate-950"
                  >
                    <img
                      src={MAP_IMAGE_SRC}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover opacity-55 dark:opacity-40"
                    />
                    <svg
                      viewBox={`0 0 ${MAP_IMAGE_WIDTH} ${MAP_IMAGE_HEIGHT}`}
                      preserveAspectRatio="xMidYMid slice"
                      className="absolute inset-0 h-full w-full"
                    >
                      {unit.highlightRiverIds.map((rid) => {
                        const r = RIVERS_BY_ID[rid];
                        if (!r) return null;
                        const geom = getRiverGeometry(rid, customGeometry);
                        return (
                          <path
                            key={rid}
                            d={branchesToSvgPath(geom.branches)}
                            fill="none"
                            stroke={BASIN_META[r.basin].colorHex}
                            strokeWidth="12"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        );
                      })}
                    </svg>
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                          {unit.order}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{basinName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{unit.durationMin} dk</span>
                      </div>
                      {completed && (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Tamamlandı
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2.5 text-lg font-bold leading-snug text-slate-900 dark:text-slate-50">
                      {unit.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {unit.subtitle}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {unit.highlightRiverIds.length} odak akarsu
                    </span>
                    <button
                      type="button"
                      onClick={() => openUnit(unit)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${getPastelButtonClass(
                        unitIdx
                      )}`}
                    >
                      {completed ? 'Tekrar İncele' : 'Derse Başla'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
