'use client';

import { useState, useCallback, FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, csvCell, downloadText } from '@/utils/download';
import {
  ALL_TOPICS,
  DiagramSpec,
  evaluateTypedAnswer,
  generateQuizSet,
  GeometryQuestion,
  GeometryTopic,
  getDefaultQuizSet,
} from './geometryEngine';

type AnswerMode = 'multipleChoice' | 'typeAnswer';

interface QuestionAttempt {
  selectedChoice?: number;
  typedValue?: string;
  isCorrect: boolean;
}

const QUESTION_COUNT_OPTIONS = [5, 10, 15, 20] as const;

function GeometryDiagram({ spec }: { spec: DiagramSpec }) {
  const strokeMain = '#1e3a8a';
  const fillSoft = '#dbeafe';
  const fillAccent = '#bfdbfe';
  const strokeAux = '#64748b';
  const textMain = '#0f172a';
  const textAccent = '#b91c1c';

  return (
    <div
      dir="ltr"
      className="w-full max-w-[340px] mx-auto rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 flex items-center justify-center"
    >
      <svg
        viewBox="0 0 320 200"
        className="w-full h-auto block"
        role="img"
        aria-label={spec.kind}
      >
        {spec.kind === 'rectangle' && (() => {
          const ratio = Math.min(2.1, Math.max(0.65, spec.w / spec.h));
          const drawW = ratio >= 1 ? 180 : Math.round(115 * ratio);
          const drawH = ratio >= 1 ? Math.round(180 / ratio) : 115;
          const x = Math.round((320 - drawW) / 2);
          const y = Math.round((200 - drawH) / 2);
          return (
            <g>
              <rect
                x={x}
                y={y}
                width={drawW}
                height={drawH}
                fill={fillSoft}
                stroke={strokeMain}
                strokeWidth="2.5"
                rx="2"
              />
              <path
                d={`M ${x} ${y + drawH - 12} H ${x + 12} V ${y + drawH}`}
                fill="none"
                stroke={strokeAux}
                strokeWidth="1.5"
              />
              <text x={160} y={y - 10} textAnchor="middle" fontSize="13" fontWeight="600" fill={textMain}>
                w = {spec.w} cm
              </text>
              <text
                x={x + drawW + 10}
                y={y + drawH / 2 + 4}
                textAnchor="start"
                fontSize="13"
                fontWeight="600"
                fill={textMain}
              >
                h = {spec.h} cm
              </text>
            </g>
          );
        })()}

        {spec.kind === 'triangle' && (
          <g>
            <polygon
              points="60,162 260,162 175,38"
              fill={fillSoft}
              stroke={strokeMain}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <line
              x1="175"
              y1="38"
              x2="175"
              y2="162"
              stroke={strokeAux}
              strokeWidth="1.8"
              strokeDasharray="5 4"
            />
            <path d="M 175 150 H 187 V 162" fill="none" stroke={strokeAux} strokeWidth="1.5" />
            <text x="160" y="184" textAnchor="middle" fontSize="13" fontWeight="600" fill={textMain}>
              b = {spec.base} cm
            </text>
            <text x="184" y="106" textAnchor="start" fontSize="13" fontWeight="600" fill={textAccent}>
              h = {spec.height} cm
            </text>
          </g>
        )}

        {spec.kind === 'trapezoid' && (
          <g>
            <polygon
              points="105,46 215,46 264,158 56,158"
              fill={fillSoft}
              stroke={strokeMain}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <line
              x1="105"
              y1="46"
              x2="105"
              y2="158"
              stroke={strokeAux}
              strokeWidth="1.8"
              strokeDasharray="5 4"
            />
            <path d="M 105 146 H 117 V 158" fill="none" stroke={strokeAux} strokeWidth="1.5" />
            <text x="160" y="34" textAnchor="middle" fontSize="13" fontWeight="600" fill={textMain}>
              b₁ = {spec.b1} cm
            </text>
            <text x="160" y="182" textAnchor="middle" fontSize="13" fontWeight="600" fill={textMain}>
              b₂ = {spec.b2} cm
            </text>
            <text x="114" y="108" textAnchor="start" fontSize="13" fontWeight="600" fill={textAccent}>
              h = {spec.height} cm
            </text>
          </g>
        )}

        {spec.kind === 'circle' && (
          <g>
            <circle cx="160" cy="100" r="68" fill={fillSoft} stroke={strokeMain} strokeWidth="2.5" />
            <line x1="160" y1="100" x2="228" y2="100" stroke={textAccent} strokeWidth="2.2" />
            <circle cx="160" cy="100" r="3.5" fill={strokeMain} />
            <text x="194" y="90" textAnchor="middle" fontSize="13" fontWeight="700" fill={textAccent}>
              r = {spec.r} cm
            </text>
          </g>
        )}

        {spec.kind === 'sector' && (() => {
          const cx = 160;
          const cy = 104;
          const radius = 66;
          const rad = (spec.theta * Math.PI) / 180;
          const x2 = cx + radius * Math.cos(-rad);
          const y2 = cy + radius * Math.sin(-rad);
          const largeArc = spec.theta > 180 ? 1 : 0;
          const sectorPath = `M ${cx} ${cy} L ${cx + radius} ${cy} A ${radius} ${radius} 0 ${largeArc} 0 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
          return (
            <g>
              <circle
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <path d={sectorPath} fill={fillAccent} stroke={strokeMain} strokeWidth="2.5" />
              <circle cx={cx} cy={cy} r="3" fill={strokeMain} />
              <text x={cx + 34} y={cy + 18} textAnchor="middle" fontSize="12.5" fontWeight="600" fill={textMain}>
                r = {spec.r} cm
              </text>
              <text x={cx + 22} y={cy - 18} textAnchor="start" fontSize="13" fontWeight="700" fill={textAccent}>
                {spec.theta}°
              </text>
            </g>
          );
        })()}

        {spec.kind === 'triangleAngles' && (
          <g>
            <polygon
              points="58,162 262,162 178,38"
              fill={fillSoft}
              stroke={strokeMain}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <text x="86" y="152" textAnchor="start" fontSize="13" fontWeight="600" fill={textMain}>
              {spec.a1}°
            </text>
            <text x="234" y="152" textAnchor="end" fontSize="13" fontWeight="600" fill={textMain}>
              {spec.a2}°
            </text>
            <text x="176" y="68" textAnchor="middle" fontSize="14" fontWeight="700" fill={textAccent}>
              x = ?
            </text>
          </g>
        )}

        {spec.kind === 'supplementary' && (() => {
          const cx = 160;
          const cy = 148;
          const rad = (spec.a1 * Math.PI) / 180;
          const rx = cx + 95 * Math.cos(Math.PI - rad);
          const ry = cy - 95 * Math.sin(Math.PI - rad);
          return (
            <g>
              <line x1="42" y1={cy} x2="278" y2={cy} stroke={strokeMain} strokeWidth="2.5" />
              <line x1={cx} y1={cy} x2={rx.toFixed(1)} y2={ry.toFixed(1)} stroke={strokeMain} strokeWidth="2.5" />
              <path
                d={`M ${cx - 34} ${cy} A 34 34 0 0 1 ${cx + 34} ${cy}`}
                fill="none"
                stroke={strokeAux}
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <circle cx={cx} cy={cy} r="3.5" fill={strokeMain} />
              <text x={cx - 48} y={cy - 18} textAnchor="end" fontSize="13" fontWeight="600" fill={textMain}>
                {spec.a1}°
              </text>
              <text x={cx + 46} y={cy - 18} textAnchor="start" fontSize="14" fontWeight="700" fill={textAccent}>
                x = ?
              </text>
              <text x={cx} y={cy + 24} textAnchor="middle" fontSize="12" fill={strokeAux}>
                180°
              </text>
            </g>
          );
        })()}

        {spec.kind === 'complementary' && (() => {
          const ox = 95;
          const oy = 156;
          const rad = (spec.a1 * Math.PI) / 180;
          const rx = ox + 110 * Math.cos(rad);
          const ry = oy - 110 * Math.sin(rad);
          return (
            <g>
              <line x1={ox} y1="42" x2={ox} y2={oy} stroke={strokeMain} strokeWidth="2.5" />
              <line x1={ox} y1={oy} x2="232" y2={oy} stroke={strokeMain} strokeWidth="2.5" />
              <line x1={ox} y1={oy} x2={rx.toFixed(1)} y2={ry.toFixed(1)} stroke={textAccent} strokeWidth="2.2" />
              <path d={`M ${ox} ${oy - 16} H ${ox + 16} V ${oy}`} fill="none" stroke={strokeAux} strokeWidth="1.6" />
              <text x={ox + 58} y={oy - 14} textAnchor="start" fontSize="13" fontWeight="600" fill={textMain}>
                {spec.a1}°
              </text>
              <text x={ox + 18} y={oy - 58} textAnchor="start" fontSize="14" fontWeight="700" fill={textAccent}>
                x = ?
              </text>
            </g>
          );
        })()}

        {spec.kind === 'polygon' && (() => {
          const cx = 160;
          const cy = 100;
          const r = 64;
          const pts = Array.from({ length: spec.sides }, (_, idx) => {
            const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / spec.sides;
            return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
          }).join(' ');
          return (
            <g>
              <polygon points={pts} fill={fillSoft} stroke={strokeMain} strokeWidth="2.5" strokeLinejoin="round" />
              <text x={cx} y={cy + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill={textMain}>
                n = {spec.sides}
              </text>
            </g>
          );
        })()}

        {spec.kind === 'rightTriangle' && (() => {
          const ratio = Math.min(1.8, Math.max(0.55, spec.b / spec.a));
          const drawB = ratio >= 1 ? 168 : Math.round(115 * ratio);
          const drawA = ratio >= 1 ? Math.round(168 / ratio) : 115;
          const x0 = Math.round((320 - drawB) / 2);
          const y0 = 162;
          const x1 = x0 + drawB;
          const yTop = y0 - drawA;
          return (
            <g>
              <polygon
                points={`${x0},${y0} ${x1},${y0} ${x0},${yTop}`}
                fill={fillSoft}
                stroke={strokeMain}
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d={`M ${x0} ${y0 - 14} H ${x0 + 14} V ${y0}`}
                fill="none"
                stroke={strokeMain}
                strokeWidth="1.6"
              />
              <text x={x0 - 10} y={y0 - drawA / 2 + 4} textAnchor="end" fontSize="13" fontWeight="600" fill={textMain}>
                a = {spec.a} cm
              </text>
              <text
                x={x0 + drawB / 2}
                y={y0 + 22}
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill={spec.unknown === 'b' ? textAccent : textMain}
              >
                {spec.unknown === 'b' ? 'b = ?' : `b = ${spec.b} cm`}
              </text>
              <text
                x={x0 + drawB / 2 + 18}
                y={yTop + drawA / 2 - 6}
                textAnchor="start"
                fontSize="13"
                fontWeight="700"
                fill={spec.unknown === 'c' ? textAccent : textMain}
              >
                {spec.unknown === 'c' ? 'c = ?' : `c = ${spec.c} cm`}
              </text>
            </g>
          );
        })()}

        {spec.kind === 'cuboid' && (
          <g>
            <rect x="86" y="76" width="118" height="82" fill={fillSoft} stroke={strokeMain} strokeWidth="2.2" />
            <polygon
              points="86,76 124,46 242,46 204,76"
              fill={fillAccent}
              stroke={strokeMain}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon
              points="204,76 242,46 242,128 204,158"
              fill="#93c5fd"
              stroke={strokeMain}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <line x1="124" y1="46" x2="124" y2="128" stroke={strokeAux} strokeWidth="1.4" strokeDasharray="4 3" />
            <line x1="86" y1="158" x2="124" y2="128" stroke={strokeAux} strokeWidth="1.4" strokeDasharray="4 3" />
            <line x1="124" y1="128" x2="242" y2="128" stroke={strokeAux} strokeWidth="1.4" strokeDasharray="4 3" />
            <text x="145" y="178" textAnchor="middle" fontSize="13" fontWeight="600" fill={textMain}>
              l = {spec.l} cm
            </text>
            <text x="234" y="154" textAnchor="start" fontSize="12.5" fontWeight="600" fill={textMain}>
              w = {spec.w} cm
            </text>
            <text x="78" y="120" textAnchor="end" fontSize="13" fontWeight="600" fill={textMain}>
              h = {spec.h} cm
            </text>
          </g>
        )}

        {spec.kind === 'cylinder' && (
          <g>
            <path
              d="M 108 54 V 146 A 52 16 0 0 0 212 146 V 54"
              fill={fillSoft}
              stroke={strokeMain}
              strokeWidth="2.2"
            />
            <ellipse cx="160" cy="54" rx="52" ry="16" fill={fillAccent} stroke={strokeMain} strokeWidth="2.2" />
            <path
              d="M 108 146 A 52 16 0 0 1 212 146"
              fill="none"
              stroke={strokeAux}
              strokeWidth="1.4"
              strokeDasharray="4 3"
            />
            <line x1="160" y1="54" x2="212" y2="54" stroke={textAccent} strokeWidth="2" />
            <circle cx="160" cy="54" r="3" fill={strokeMain} />
            <text x="184" y="45" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={textAccent}>
              r = {spec.r} cm
            </text>
            <text x="224" y="106" textAnchor="start" fontSize="13" fontWeight="600" fill={textMain}>
              h = {spec.h} cm
            </text>
          </g>
        )}

        {spec.kind === 'cone' && (
          <g>
            <path
              d="M 160 34 L 106 148 A 54 16 0 0 0 214 148 Z"
              fill={fillSoft}
              stroke={strokeMain}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M 106 148 A 54 16 0 0 1 214 148"
              fill="none"
              stroke={strokeAux}
              strokeWidth="1.4"
              strokeDasharray="4 3"
            />
            <line x1="160" y1="34" x2="160" y2="148" stroke={strokeAux} strokeWidth="1.6" strokeDasharray="4 3" />
            <line x1="160" y1="148" x2="214" y2="148" stroke={textAccent} strokeWidth="2" />
            <text x="166" y="100" textAnchor="start" fontSize="13" fontWeight="600" fill={textMain}>
              h = {spec.h} cm
            </text>
            <text x="188" y="176" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={textAccent}>
              r = {spec.r} cm
            </text>
          </g>
        )}

        {spec.kind === 'sphere' && (
          <g>
            <circle cx="160" cy="100" r="66" fill={fillSoft} stroke={strokeMain} strokeWidth="2.4" />
            <ellipse
              cx="160"
              cy="100"
              rx="66"
              ry="20"
              fill="none"
              stroke={strokeAux}
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <line x1="160" y1="100" x2="226" y2="100" stroke={textAccent} strokeWidth="2.2" />
            <circle cx="160" cy="100" r="3.5" fill={strokeMain} />
            <text x="193" y="90" textAnchor="middle" fontSize="13" fontWeight="700" fill={textAccent}>
              r = {spec.r} cm
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

export function GeometryQuiz() {
  const t = useTranslations('tools.geometryQuiz.ui');

  const [selectedTopics, setSelectedTopics] = useState<GeometryTopic[]>([...ALL_TOPICS]);
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [answerMode, setAnswerMode] = useState<AnswerMode>('multipleChoice');
  const [questions, setQuestions] = useState<GeometryQuestion[]>(() => getDefaultQuizSet());
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [attempts, setAttempts] = useState<Record<string, QuestionAttempt>>({});
  const [typedInput, setTypedInput] = useState<string>('');
  const [showSolution, setShowSolution] = useState<boolean>(false);
  const [includeAnswersInExport, setIncludeAnswersInExport] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const currentQuestion = questions[currentIndex] ?? questions[0];
  const currentAttempt = currentQuestion ? attempts[currentQuestion.id] : undefined;

  const answeredCount = Object.keys(attempts).length;
  const correctCount = Object.values(attempts).filter((a) => a.isCorrect).length;

  const toggleTopic = useCallback((topic: GeometryTopic) => {
    setSelectedTopics((prev) => {
      if (prev.includes(topic)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== topic);
      }
      return [...prev, topic];
    });
  }, []);

  const handleGenerateQuiz = useCallback(
    (topicsOverride?: GeometryTopic[], countOverride?: number) => {
      const nextTopics = topicsOverride ?? selectedTopics;
      const nextCount = countOverride ?? questionCount;
      const generated = generateQuizSet(nextTopics, nextCount);
      setQuestions(generated);
      setCurrentIndex(0);
      setAttempts({});
      setTypedInput('');
      setShowSolution(false);
    },
    [selectedTopics, questionCount]
  );

  const handleSelectChoice = useCallback(
    (choiceIdx: number) => {
      if (!currentQuestion || attempts[currentQuestion.id]) return;
      const isCorrect = choiceIdx === currentQuestion.correctChoiceIndex;
      setAttempts((prev) => ({
        ...prev,
        [currentQuestion.id]: { selectedChoice: choiceIdx, isCorrect },
      }));
    },
    [currentQuestion, attempts]
  );

  const handleSubmitTyped = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      if (!currentQuestion || attempts[currentQuestion.id] || !typedInput.trim()) return;
      const isCorrect = evaluateTypedAnswer(typedInput, currentQuestion);
      setAttempts((prev) => ({
        ...prev,
        [currentQuestion.id]: { typedValue: typedInput.trim(), isCorrect },
      }));
    },
    [currentQuestion, attempts, typedInput]
  );

  const goToQuestion = useCallback(
    (idx: number) => {
      const bounded = Math.max(0, Math.min(questions.length - 1, idx));
      setCurrentIndex(bounded);
      const nextQ = questions[bounded];
      setTypedInput(nextQ && attempts[nextQ.id]?.typedValue ? attempts[nextQ.id].typedValue ?? '' : '');
      setShowSolution(false);
    },
    [questions, attempts]
  );

  const formatPrompt = useCallback(
    (q: GeometryQuestion): string => {
      return t(`prompts.${q.type}`, q.params);
    },
    [t]
  );

  const buildWorksheetText = useCallback((): string => {
    const lines: string[] = [
      t('exportHeader', { count: questions.length }),
      '',
    ];
    questions.forEach((q, idx) => {
      lines.push(`${idx + 1}. ${formatPrompt(q)}`);
      if (answerMode === 'multipleChoice') {
        lines.push(`   ${q.choices.map((c, i) => `${String.fromCharCode(65 + i)}) ${c}`).join('   ')}`);
      }
      if (includeAnswersInExport) {
        lines.push(`   ${t('exportAnswerPrefix')}: ${q.answerDisplay} (${q.formulaDisplay})`);
      }
      lines.push('');
    });
    return lines.join('\n').trim();
  }, [questions, answerMode, includeAnswersInExport, formatPrompt, t]);

  const handleCopyWorksheet = useCallback(async () => {
    const ok = await copyText(buildWorksheetText());
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }, [buildWorksheetText]);

  const handleExportTxt = useCallback(() => {
    downloadText('geometry-quiz-worksheet.txt', buildWorksheetText(), 'text/plain');
  }, [buildWorksheetText]);

  const handleExportCsv = useCallback(() => {
    const headers = [
      t('csvNumber'),
      t('csvTopic'),
      t('csvQuestion'),
      t('csvFormula'),
      ...(includeAnswersInExport ? [t('csvAnswer')] : []),
    ];
    const rows = questions.map((q, idx) => {
      const cells = [
        String(idx + 1),
        t(`topics.${q.topic}`),
        formatPrompt(q),
        q.formulaDisplay,
        ...(includeAnswersInExport ? [q.answerDisplay] : []),
      ];
      return cells.map(csvCell).join(',');
    });
    downloadText('geometry-quiz-worksheet.csv', [headers.map(csvCell).join(','), ...rows].join('\n'), 'text/csv');
  }, [questions, includeAnswersInExport, formatPrompt, t]);

  const handlePrint = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }, []);

  if (!currentQuestion) return null;

  return (
    <div className="space-y-6 min-w-0">
      {/* 顶部控制面板 */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0 print:hidden">
        {/* 主题多选筛选 */}
        <div className="space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span dir="auto" className="text-sm font-semibold text-neutral-800">
              {t('topicsLabel')}
            </span>
            <span dir="auto" className="text-xs text-neutral-500">
              {t('topicsHint')}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {ALL_TOPICS.map((topic) => {
              const active = selectedTopics.includes(topic);
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => toggleTopic(topic)}
                  aria-pressed={active}
                  className={`px-3 py-2 rounded-lg border text-sm font-medium text-start transition-colors break-words ${
                    active
                      ? 'border-primary-500 bg-primary-50 text-primary-800'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                  }`}
                >
                  <span dir="auto">{t(`topics.${topic}`)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 答题模式 + 题量 + 一键生成 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end min-w-0">
          <div className="space-y-1.5 min-w-0">
            <span dir="auto" className="block text-sm font-semibold text-neutral-800">
              {t('modeLabel')}
            </span>
            <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-neutral-100 p-1">
              <button
                type="button"
                onClick={() => setAnswerMode('multipleChoice')}
                className={`px-2.5 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                  answerMode === 'multipleChoice'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <span dir="auto">{t('modeMultipleChoice')}</span>
              </button>
              <button
                type="button"
                onClick={() => setAnswerMode('typeAnswer')}
                className={`px-2.5 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                  answerMode === 'typeAnswer'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <span dir="auto">{t('modeTypeAnswer')}</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5 min-w-0">
            <span dir="auto" className="block text-sm font-semibold text-neutral-800">
              {t('questionCountLabel')}
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {QUESTION_COUNT_OPTIONS.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setQuestionCount(cnt)}
                  className={`py-2 rounded-lg border text-sm font-semibold tabular-nums transition-colors ${
                    questionCount === cnt
                      ? 'border-primary-500 bg-primary-50 text-primary-800'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  <span dir="ltr">{cnt}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleGenerateQuiz()}
            className="w-full py-2.5 px-4 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm sm:text-base shadow-sm transition-colors"
          >
            <span dir="auto">{t('generateQuizButton')}</span>
          </button>
        </div>
      </div>

      {/* 交互测验主结果区 */}
      <section
        aria-live="polite"
        className="card p-4 sm:p-6 bg-white space-y-5 min-w-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <h2 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900">
              {t('questionHeading', { current: currentIndex + 1, total: questions.length })}
            </h2>
            <span
              dir="auto"
              className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700"
            >
              {t(`topics.${currentQuestion.topic}`)}
            </span>
          </div>

          <div dir="auto" className="text-xs sm:text-sm font-semibold text-neutral-700 tabular-nums">
            {t('scoreBadge', { correct: correctCount, answered: answeredCount })}
          </div>
        </div>

        {/* 图示 + 题干与作答区 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start min-w-0">
          <div className="lg:col-span-5 min-w-0">
            <GeometryDiagram spec={currentQuestion.diagram} />
          </div>

          <div className="lg:col-span-7 space-y-4 min-w-0">
            <p
              dir="auto"
              className="text-base sm:text-lg font-semibold text-neutral-900 leading-relaxed break-words"
            >
              {formatPrompt(currentQuestion)}
            </p>

            {currentQuestion.piCoefficient !== undefined && (
              <p dir="auto" className="text-xs text-neutral-500">
                {t('piFormatHint')}
              </p>
            )}

            {/* 模式 1：多选题 */}
            {answerMode === 'multipleChoice' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
                {currentQuestion.choices.map((choice, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  const isAnswered = Boolean(currentAttempt);
                  const isCorrectChoice = idx === currentQuestion.correctChoiceIndex;
                  const isSelected = currentAttempt?.selectedChoice === idx;

                  let btnStyle =
                    'border-neutral-200 bg-white text-neutral-800 hover:border-primary-300 hover:bg-primary-50/40';
                  if (isAnswered) {
                    if (isCorrectChoice) {
                      btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                    } else if (isSelected && !isCorrectChoice) {
                      btnStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                    } else {
                      btnStyle = 'border-neutral-200 bg-neutral-50 text-neutral-400';
                    }
                  }

                  return (
                    <button
                      key={`${currentQuestion.id}-opt-${idx}`}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectChoice(idx)}
                      className={`flex items-center gap-3 px-3.5 py-3 rounded-xl border text-start transition-colors min-w-0 ${btnStyle}`}
                    >
                      <span
                        dir="ltr"
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-xs font-bold text-neutral-700"
                      >
                        {letter}
                      </span>
                      <span dir="ltr" className="font-semibold text-sm sm:text-base tabular-nums break-words">
                        {choice}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              /* 模式 2：填空输入 */
              <form onSubmit={handleSubmitTyped} className="space-y-3 min-w-0">
                <div className="flex flex-wrap gap-2 min-w-0">
                  <input
                    type="text"
                    dir="ltr"
                    value={typedInput}
                    disabled={Boolean(currentAttempt)}
                    onChange={(e) => setTypedInput(e.target.value)}
                    placeholder={
                      currentQuestion.piCoefficient !== undefined
                        ? t('typeAnswerPiPlaceholder')
                        : t('typeAnswerPlaceholder', { unit: currentQuestion.unit })
                    }
                    aria-label={t('typeAnswerAria')}
                    className="flex-1 min-w-[140px] rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm sm:text-base text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 disabled:bg-neutral-50"
                  />
                  {currentQuestion.piCoefficient !== undefined && !currentAttempt && (
                    <button
                      type="button"
                      onClick={() => setTypedInput((prev) => `${prev}π`)}
                      className="px-3 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-sm font-bold text-neutral-800"
                      title="π"
                    >
                      π
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={Boolean(currentAttempt) || !typedInput.trim()}
                    className="px-4 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
                  >
                    <span dir="auto">{t('checkAnswerButton')}</span>
                  </button>
                </div>
              </form>
            )}

            {/* 即时反馈横幅 */}
            {currentAttempt && (
              <div
                className={`rounded-xl border px-3.5 py-3 text-sm font-medium ${
                  currentAttempt.isCorrect
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-rose-200 bg-rose-50 text-rose-900'
                }`}
              >
                <span dir="auto">
                  {currentAttempt.isCorrect
                    ? t('feedbackCorrect', { answer: currentQuestion.answerDisplay })
                    : t('feedbackIncorrect', { answer: currentQuestion.answerDisplay })}
                </span>
              </div>
            )}

            {/* 分步公式推导展开 */}
            <div className="pt-1 space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowSolution((prev) => !prev)}
                  className="text-sm font-semibold text-primary-700 hover:text-primary-800 underline underline-offset-4"
                >
                  <span dir="auto">
                    {showSolution ? t('hideSolutionButton') : t('showSolutionButton')}
                  </span>
                </button>

                <div className="flex items-center gap-2 print:hidden">
                  <button
                    type="button"
                    disabled={currentIndex === 0}
                    onClick={() => goToQuestion(currentIndex - 1)}
                    className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 disabled:opacity-40 text-xs sm:text-sm font-medium text-neutral-700"
                  >
                    <span dir="auto">{t('prevButton')}</span>
                  </button>
                  <button
                    type="button"
                    disabled={currentIndex >= questions.length - 1}
                    onClick={() => goToQuestion(currentIndex + 1)}
                    className="px-3 py-1.5 rounded-lg border border-primary-200 bg-primary-50 hover:bg-primary-100 disabled:opacity-40 text-xs sm:text-sm font-semibold text-primary-800"
                  >
                    <span dir="auto">{t('nextButton')}</span>
                  </button>
                </div>
              </div>

              {showSolution && (
                <div className="rounded-xl border border-primary-100 bg-primary-50/40 p-3.5 space-y-2 text-sm min-w-0">
                  <p dir="auto" className="font-semibold text-primary-950">
                    {t('solutionHeading')}
                  </p>
                  <ol className="space-y-1.5 text-neutral-800">
                    <li className="flex flex-wrap items-baseline gap-2">
                      <span dir="auto" className="text-xs font-semibold text-neutral-500">
                        {t('stepFormulaLabel')}:
                      </span>
                      <code dir="ltr" className="rounded bg-white px-2 py-0.5 text-xs sm:text-sm font-mono text-neutral-900">
                        {currentQuestion.steps.formula}
                      </code>
                    </li>
                    <li className="flex flex-wrap items-baseline gap-2">
                      <span dir="auto" className="text-xs font-semibold text-neutral-500">
                        {t('stepSubstituteLabel')}:
                      </span>
                      <code dir="ltr" className="rounded bg-white px-2 py-0.5 text-xs sm:text-sm font-mono text-neutral-900 break-all">
                        {currentQuestion.steps.substitution}
                      </code>
                    </li>
                    <li className="flex flex-wrap items-baseline gap-2">
                      <span dir="auto" className="text-xs font-semibold text-neutral-500">
                        {t('stepResultLabel')}:
                      </span>
                      <code dir="ltr" className="rounded bg-emerald-50 px-2 py-0.5 text-xs sm:text-sm font-mono font-bold text-emerald-900 break-all">
                        {currentQuestion.steps.result}
                      </code>
                    </li>
                  </ol>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 题号快速跳转点 */}
        <div className="pt-3 border-t border-neutral-100 flex flex-wrap gap-1.5 print:hidden">
          {questions.map((q, idx) => {
            const att = attempts[q.id];
            const isActive = idx === currentIndex;
            let pillStyle = 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50';
            if (att?.isCorrect) {
              pillStyle = 'border-emerald-400 bg-emerald-50 text-emerald-800';
            } else if (att && !att.isCorrect) {
              pillStyle = 'border-rose-300 bg-rose-50 text-rose-800';
            }
            if (isActive) {
              pillStyle += ' ring-2 ring-primary-400';
            }
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => goToQuestion(idx)}
                className={`h-8 min-w-[2rem] px-2 rounded-lg border text-xs font-semibold tabular-nums transition-colors ${pillStyle}`}
              >
                <span dir="ltr">{idx + 1}</span>
              </button>
            );
          })}
        </div>

        {/* 全部作答完成摘要 */}
        {answeredCount === questions.length && questions.length > 0 && (
          <div className="rounded-xl border border-primary-200 bg-primary-50/70 p-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="min-w-0">
              <p dir="auto" className="text-sm sm:text-base font-bold text-primary-950">
                {t('summaryCompleted', {
                  correct: correctCount,
                  total: questions.length,
                  pct: Math.round((correctCount / questions.length) * 100),
                })}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleGenerateQuiz()}
              className="px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors"
            >
              <span dir="auto">{t('tryNewSetButton')}</span>
            </button>
          </div>
        )}

        {/* 练习单导出与打印工具栏 */}
        <div className="pt-4 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={includeAnswersInExport}
              onChange={(e) => setIncludeAnswersInExport(e.target.checked)}
              className="rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            <span dir="auto">{t('includeAnswersLabel')}</span>
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyWorksheet}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs sm:text-sm font-medium text-neutral-700"
            >
              <span dir="auto">{copied ? t('copied') : t('copyWorksheet')}</span>
            </button>
            <button
              type="button"
              onClick={handleExportTxt}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs sm:text-sm font-medium text-neutral-700"
            >
              <span dir="auto">{t('exportTxt')}</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-xs sm:text-sm font-medium text-neutral-700"
            >
              <span dir="auto">{t('exportCsv')}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg border border-primary-200 bg-primary-50 hover:bg-primary-100 text-xs sm:text-sm font-medium text-primary-800"
            >
              <span dir="auto">{t('printWorksheet')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 打印专属完整练习单视图（屏幕隐藏，打印呈现） */}
      <div className="hidden print:block space-y-4">
        <h2 dir="auto" className="text-lg font-bold text-neutral-900">
          {t('exportHeader', { count: questions.length })}
        </h2>
        <ol className="space-y-3 list-decimal ps-5 text-sm text-neutral-900">
          {questions.map((q) => (
            <li key={`print-${q.id}`} className="space-y-1">
              <p dir="auto">{formatPrompt(q)}</p>
              {includeAnswersInExport && (
                <p dir="ltr" className="text-xs text-neutral-600">
                  {t('exportAnswerPrefix')}: {q.answerDisplay} ({q.formulaDisplay})
                </p>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
