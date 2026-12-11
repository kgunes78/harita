import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  RotateCcw,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import type { AtlasModuleId, QuizAttemptResult, QuizQuestion } from '../types/geography';
import { EXAM_PACKS, QUIZ_QUESTIONS } from '../data/exams';
import {
  ALL_OSYM_QUIZ_QUESTIONS,
  filterOsymQuestionsByExamType,
  type OsymExamTypeFilter,
} from '../data/osymQuestions';
import { ATLAS_MODULES_BY_ID } from '../data/atlasModules';
import { gradeQuiz } from '../utils/gameEngine';
import { getPastelButtonClass } from '../utils/pastelButtons';
import { playTone } from '../utils/sound';
import { isPerfectQuizSuccess } from '../utils/celebration';

interface ExamCenterViewProps {
  quizHistory: QuizAttemptResult[];
  soundEnabled: boolean;
  onToggleSound?: () => void;
  onPerfectCelebration?: () => void;
  onCompleteQuiz: (result: QuizAttemptResult) => void;
  onInspectRiver: (riverId: string) => void;
  onOpenAtlasModule?: (moduleId: AtlasModuleId) => void;
}

export function ExamCenterView({
  quizHistory,
  soundEnabled,
  onToggleSound,
  onPerfectCelebration,
  onCompleteQuiz,
  onInspectRiver,
  onOpenAtlasModule,
}: ExamCenterViewProps) {
  const [activePackId, setActivePackId] = useState<string | null>(null);
  const [activePackTitle, setActivePackTitle] = useState('');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);
  const [examTypeFilter, setExamTypeFilter] = useState<OsymExamTypeFilter>('tumu');

  const startPack = (packId: string, title: string, packQuestions: QuizQuestion[]) => {
    setActivePackId(packId);
    setActivePackTitle(title);
    setQuestions(packQuestions);
    setCurrentIdx(0);
    setAnswers({});
    setStreak(0);
    setFinished(false);
  };

  const startOsymMixedExam = () => {
    const pool = filterOsymQuestionsByExamType(ALL_OSYM_QUIZ_QUESTIONS, examTypeFilter);
    const mixed = [...pool]
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.min(15, pool.length));
    const filterLabel =
      examTypeFilter === 'tumu'
        ? 'Tüm Konular Karma Denemesi (TYT · AYT · MSÜ · YGS)'
        : examTypeFilter === 'tyt'
          ? 'TYT Çıkmış Coğrafya Karma Denemesi'
          : examTypeFilter === 'ayt'
            ? 'AYT Çıkmış Coğrafya Karma Denemesi'
            : examTypeFilter === 'msu'
              ? 'MSÜ Çıkmış Coğrafya Denemesi'
              : 'YGS / LYS Çıkmış Coğrafya Denemesi';
    startPack(`osym-karma-${examTypeFilter}`, filterLabel, mixed);
  };

  const startMixedExam = () => {
    const mixed = [...QUIZ_QUESTIONS].slice(0, 10);
    startPack('karisik-deneme', 'Karışık YKS-TYT & KPSS Denemesi', mixed);
  };

  const bestByPack = useMemo(() => {
    const map: Record<string, number> = {};
    for (const attempt of quizHistory) {
      const prev = map[attempt.packId] ?? -1;
      if (attempt.scorePct > prev) map[attempt.packId] = attempt.scorePct;
    }
    return map;
  }, [quizHistory]);

  // Active Quiz Session
  if (activePackId && questions.length > 0) {
    const currentQ = questions[currentIdx];
    const selectedOption = answers[currentQ.id];
    const isAnswered = selectedOption !== undefined;
    const isCorrect = selectedOption === currentQ.correctIndex;
    const graded = gradeQuiz(answers, questions);

    const handleChoose = (optIdx: number) => {
      if (isAnswered) return;
      setAnswers((prev) => ({ ...prev, [currentQ.id]: optIdx }));
      if (optIdx === currentQ.correctIndex) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        playTone('correct', soundEnabled, nextStreak);
      } else {
        setStreak(0);
        playTone('wrong', soundEnabled);
      }
    };

    const handleNextOrFinish = () => {
      if (currentIdx + 1 < questions.length) {
        setCurrentIdx((i) => i + 1);
      } else {
        const finalGrade = gradeQuiz(answers, questions);
        setFinished(true);
        onCompleteQuiz({
          id: `quiz-${Date.now()}`,
          dateIso: new Date().toISOString(),
          packId: activePackId,
          packTitle: activePackTitle,
          correctCount: finalGrade.correctCount,
          totalCount: finalGrade.totalCount,
          scorePct: finalGrade.scorePct,
        });
        if (
          isPerfectQuizSuccess(
            finalGrade.correctCount,
            finalGrade.totalCount,
            finalGrade.scorePct
          )
        ) {
          playTone('perfect', soundEnabled);
          onPerfectCelebration?.();
        } else {
          playTone('complete', soundEnabled);
        }
      }
    };

    if (finished) {
      const isPerfect = isPerfectQuizSuccess(
        graded.correctCount,
        graded.totalCount,
        graded.scorePct
      );
      return (
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Sınav Sonuç Raporu · {activePackTitle}
            </p>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-3xl font-bold text-slate-900 tabular-nums dark:text-slate-50">
                    %{graded.scorePct} Başarı ({graded.correctCount}/{graded.totalCount} Doğru)
                  </h1>
                  {isPerfect && (
                    <span className="inline-flex items-center rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      %100 Kusursuz Başarı!
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {isPerfect
                    ? 'Tebrikler! Tüm soruları eksiksiz doğru yanıtlayarak %100 başarıya ulaştınız.'
                    : graded.scorePct >= 80
                      ? 'Bu konudaki hakimiyetiniz oldukça güçlü. Harita oyununda hız pratiği yapabilirsiniz.'
                      : 'Aşağıdaki çözümleri inceleyerek hatalı sorulardaki akarsuları haritada tekrar görün.'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startPack(activePackId, activePackTitle, questions)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                    'lavender'
                  )}`}
                >
                  <RotateCcw className="h-4 w-4" />
                  Tekrar Çöz
                </button>
                <button
                  type="button"
                  onClick={() => setActivePackId(null)}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                    'mint',
                    true
                  )}`}
                >
                  Sınav Merkezine Dön
                </button>
              </div>
            </div>
          </div>

          {/* Full Answer Review */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              Soru Çözüm İncelemesi
            </h2>
            {questions.map((q, idx) => {
              const userAns = answers[q.id];
              const ok = userAns === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      {q.examSource && (
                        <span className="inline-block rounded-md border border-violet-200 bg-violet-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-violet-800 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-300">
                          {q.examSource}
                        </span>
                      )}
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {idx + 1}. {q.question}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                        ok
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {ok ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" /> Doğru
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4" /> Hatalı
                        </>
                      )}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      Doğru Cevap:{' '}
                    </span>
                    {q.options[q.correctIndex]}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {q.explanation}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    {q.relatedRiverIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onInspectRiver(q.relatedRiverIds[0])}
                        className="text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400 cursor-pointer"
                      >
                        İlgili akarsuyu haritada incele →
                      </button>
                    )}
                    {q.relatedModuleId && onOpenAtlasModule && (
                      <button
                        type="button"
                        onClick={() => onOpenAtlasModule(q.relatedModuleId!)}
                        className="text-xs font-semibold text-violet-700 hover:underline dark:text-violet-400 cursor-pointer"
                      >
                        {ATLAS_MODULES_BY_ID[q.relatedModuleId]?.title} modülüne git →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActivePackId(null)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-all cursor-pointer ${getPastelButtonClass(
              'periwinkle'
            )}`}
          >
            <ArrowLeft className="h-4 w-4" />
            Sınavlardan Çık
          </button>
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums dark:text-slate-300">
              Soru {currentIdx + 1} / {questions.length}
            </span>
            {onToggleSound && (
              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? 'Sesleri kapat' : 'Sesleri aç'}
                title={soundEnabled ? 'Ses açık' : 'Ses kapalı'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-all cursor-pointer ${getPastelButtonClass(
                  'butter',
                  soundEnabled
                )}`}
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-sky-700 transition-all duration-200 dark:bg-sky-500"
            style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
          />
        </div>

        <article className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            {currentQ.examSource && (
              <span className="rounded-md border border-violet-200 bg-violet-50 px-2 py-0.5 font-mono text-[11px] font-bold text-violet-800 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-300">
                {currentQ.examSource}
              </span>
            )}
            <span>{activePackTitle}</span>
            <span aria-hidden="true">·</span>
            <span>{currentQ.topic}</span>
            <span aria-hidden="true">·</span>
            <span>Düzey: {currentQ.difficulty}</span>
          </div>

          <h1 className="mt-3 text-xl font-bold leading-snug text-slate-900 dark:text-slate-50">
            {currentQ.question}
          </h1>

          <div className="mt-6 space-y-2.5">
            {currentQ.options.map((opt, idx) => {
              const isChosen = selectedOption === idx;
              const showRight = isAnswered && idx === currentQ.correctIndex;
              const showWrong = isChosen && idx !== currentQ.correctIndex;

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleChoose(idx)}
                  disabled={isAnswered}
                  className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors cursor-pointer disabled:cursor-default ${
                    showRight
                      ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-950 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-200'
                      : showWrong
                        ? 'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-200'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-sky-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950/50 dark:text-slate-200 dark:hover:border-sky-600'
                  }`}
                >
                  <span className="font-mono text-xs font-bold opacity-70 mt-0.5">
                    {String.fromCharCode(65 + idx)})
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="mt-6 space-y-4">
              <div
                className={`rounded-lg border p-4 text-sm leading-relaxed ${
                  isCorrect
                    ? 'border-emerald-200 bg-emerald-50/80 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : 'border-amber-200 bg-amber-50/80 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200'
                }`}
              >
                <p className="font-semibold">
                  {isCorrect ? 'Doğru Yanıt — Coğrafya Notu' : 'Çözüm Açıklaması'}
                </p>
                <p className="mt-1">{currentQ.explanation}</p>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNextOrFinish}
                  className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                    'sky',
                    true
                  )}`}
                >
                  {currentIdx + 1 < questions.length ? 'Sonraki Soru' : 'Sınavı Tamamla'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </article>
      </div>
    );
  }

  // Exam Catalog Landing
  const osymPacks = EXAM_PACKS.filter((p) => p.category === 'osym');
  const topicPacks = EXAM_PACKS.filter((p) => p.category !== 'osym');

  const examTypeTabs: { id: OsymExamTypeFilter; label: string; count: number }[] = [
    { id: 'tumu', label: 'Tüm Sorular', count: ALL_OSYM_QUIZ_QUESTIONS.length },
    {
      id: 'tyt',
      label: 'TYT',
      count: filterOsymQuestionsByExamType(ALL_OSYM_QUIZ_QUESTIONS, 'tyt').length,
    },
    {
      id: 'ayt',
      label: 'AYT',
      count: filterOsymQuestionsByExamType(ALL_OSYM_QUIZ_QUESTIONS, 'ayt').length,
    },
    {
      id: 'msu',
      label: 'MSÜ',
      count: filterOsymQuestionsByExamType(ALL_OSYM_QUIZ_QUESTIONS, 'msu').length,
    },
    {
      id: 'ygs-lys',
      label: 'YGS / LYS',
      count: filterOsymQuestionsByExamType(ALL_OSYM_QUIZ_QUESTIONS, 'ygs-lys').length,
    },
  ];

  const filteredOsymPool = filterOsymQuestionsByExamType(
    ALL_OSYM_QUIZ_QUESTIONS,
    examTypeFilter
  );

  const renderPackGrid = (
    packs: typeof EXAM_PACKS,
    colorOffset: number,
    applyExamFilter = false
  ) => (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {packs
        .map((pack, idx) => {
          const rawPackQs = QUIZ_QUESTIONS.filter((q) => q.packId === pack.id);
          const packQs = applyExamFilter
            ? filterOsymQuestionsByExamType(rawPackQs, examTypeFilter)
            : rawPackQs;
          return { pack, idx, packQs };
        })
        .filter((item) => item.packQs.length > 0)
        .map(({ pack, idx, packQs }) => {
          const best = bestByPack[pack.id];
          const numLabel = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;

          return (
            <article
              key={pack.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {numLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{pack.examAlignment}</span>
                    <span aria-hidden="true">·</span>
                    <span>{packQs.length} soru</span>
                  </div>
                  {best !== undefined && (
                    <span className="font-mono font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                      En iyi: %{best}
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-slate-50">
                  {pack.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {pack.subtitle}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Tahmini {Math.max(3, Math.ceil(packQs.length * 1.2))} dk
                </span>
                <button
                  type="button"
                  onClick={() => startPack(pack.id, pack.title, packQs)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${getPastelButtonClass(
                    idx + colorOffset
                  )}`}
                >
                  Testi Başlat
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          );
        })}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Coğrafya Sınav Merkezi &amp; Tüm Çıkmış Sorular
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Lise coğrafyasının tüm müfredat konularını kapsayan {ALL_OSYM_QUIZ_QUESTIONS.length} adet 5 şıklı (A–E) açıklamalı TYT, AYT, MSÜ, YGS ve LYS sorusu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={startOsymMixedExam}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${getPastelButtonClass(
              'lavender',
              true
            )}`}
          >
            <GraduationCap className="h-4 w-4" />
            {examTypeFilter === 'tumu'
              ? 'Karma Deneme Sınavı (15 Soru)'
              : `Seçili Filtreden Deneme (${Math.min(15, filteredOsymPool.length)} Soru)`}
          </button>
          <button
            type="button"
            onClick={startMixedExam}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${getPastelButtonClass(
              'peach'
            )}`}
          >
            <ClipboardCheck className="h-4 w-4" />
            Genel Karışık Test (10 Soru)
          </button>
        </div>
      </div>

      {/* Section 1: Tüm ÖSYM Çıkmış Coğrafya Soruları */}
      <section aria-labelledby="osym-packs-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-violet-700 dark:text-violet-400">
              Üniversite Sınavı Tam Arşivi · 10 Konu Paketi · TYT · AYT · MSÜ · YGS · LYS
            </p>
            <h2
              id="osym-packs-heading"
              className="mt-0.5 text-xl font-bold text-slate-900 dark:text-slate-50"
            >
              Tüm Çıkmış Coğrafya Soruları ({filteredOsymPool.length} Soru)
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Sınav türü filtresi"
            className="flex flex-wrap items-center gap-1.5"
          >
            {examTypeTabs.map((tab, tIdx) => {
              const active = examTypeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setExamTypeFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${getPastelButtonClass(
                    tIdx + 2,
                    active
                  )}`}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono opacity-80">({tab.count})</span>
                </button>
              );
            })}
          </div>
        </div>
        {renderPackGrid(osymPacks, 2, true)}
      </section>

      {/* Section 2: Türkiye Akarsuları Konu Testleri */}
      <section aria-labelledby="topic-packs-heading" className="space-y-4">
        <div>
          <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
            Konu Pekiştirme Testleri · Hidrografya
          </p>
          <h2
            id="topic-packs-heading"
            className="mt-0.5 text-xl font-bold text-slate-900 dark:text-slate-50"
          >
            Türkiye Akarsuları Konu Testleri
          </h2>
        </div>
        {renderPackGrid(topicPacks, 0, false)}
      </section>
    </div>
  );
}
