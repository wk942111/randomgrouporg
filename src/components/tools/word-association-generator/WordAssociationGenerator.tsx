'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { OptionToggle } from '../shared/OptionToggle';
import { copyText, downloadText } from '@/utils/download';
import {
  SEMANTIC_DOMAINS,
  WORD_BANK,
  drawBisociationPair,
  drawSingleTrigger,
  formatAssociationMarkdown,
  formatAssociationTxt,
  type AssociationMode,
  type AssociationNode,
  type SemanticDomain,
  type TriggerWord,
} from '@/utils/wordAssociationData';

type TimerPreset = 'off' | '5' | '10';

const INITIAL_TRIGGERS: TriggerWord[] = [{ word: 'lantern', domain: 'everyday' }];

const DOMAIN_BADGE_STYLES: Record<SemanticDomain, string> = {
  everyday: 'bg-amber-50 text-amber-800 border-amber-200',
  abstract: 'bg-violet-50 text-violet-800 border-violet-200',
  nature: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  action: 'bg-rose-50 text-rose-800 border-rose-200',
  workplace: 'bg-sky-50 text-sky-800 border-sky-200',
};

export function WordAssociationGenerator() {
  const t = useTranslations('tools.wordAssociationGenerator.ui');

  const nodeIdRef = useRef(0);
  const nextNodeId = () => {
    nodeIdRef.current += 1;
    return `wa-${nodeIdRef.current}`;
  };

  // 核心模式与 5 大语义域筛选
  const [mode, setMode] = useState<AssociationMode>('single');
  const [selectedDomains, setSelectedDomains] = useState<SemanticDomain[]>([...SEMANTIC_DOMAINS]);
  const [triggers, setTriggers] = useState<TriggerWord[]>(INITIAL_TRIGGERS);
  const [usedWords, setUsedWords] = useState<string[]>(['lantern']);
  const [deckNotice, setDeckNotice] = useState(false);

  // 联想词链与侧支记录
  const [nodes, setNodes] = useState<AssociationNode[]>([]);
  const [chainInput, setChainInput] = useState('');
  const [branchTargetId, setBranchTargetId] = useState<string | null>(null);
  const [branchInput, setBranchInput] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  // 即兴戏剧（Improv）双人交替接龙计步器
  const [improvEnabled, setImprovEnabled] = useState(false);
  const [currentPlayer, setCurrentPlayer] = useState<'A' | 'B'>('A');

  // 课堂英语（ESL）5 秒 / 10 秒倒计时开关
  const [timerPreset, setTimerPreset] = useState<TimerPreset>('off');
  const [timeLeftMs, setTimeLeftMs] = useState<number>(5000);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timeExpired, setTimeExpired] = useState(false);

  const mainInputRef = useRef<HTMLInputElement | null>(null);

  const totalSelectedPool = useMemo(
    () => selectedDomains.reduce((sum, d) => sum + WORD_BANK[d].length, 0),
    [selectedDomains]
  );

  const remainingInPool = useMemo(() => {
    const usedSet = new Set(usedWords);
    let count = 0;
    for (const domain of selectedDomains) {
      for (const word of WORD_BANK[domain]) {
        if (!usedSet.has(word)) count += 1;
      }
    }
    return count;
  }, [selectedDomains, usedWords]);

  const { mainNodes, branchesByParent, playerACount, playerBCount, branchCount } = useMemo(() => {
    const mains: AssociationNode[] = [];
    const byParent = new Map<string, AssociationNode[]>();
    let aCount = 0;
    let bCount = 0;
    let bTotal = 0;

    for (const node of nodes) {
      if (node.speaker === 'A') aCount += 1;
      if (node.speaker === 'B') bCount += 1;
      if (node.parentId === null) {
        mains.push(node);
      } else {
        bTotal += 1;
        const list = byParent.get(node.parentId) ?? [];
        list.push(node);
        byParent.set(node.parentId, list);
      }
    }

    return {
      mainNodes: mains,
      branchesByParent: byParent,
      playerACount: aCount,
      playerBCount: bCount,
      branchCount: bTotal,
    };
  }, [nodes]);

  // 倒计时核心逻辑
  useEffect(() => {
    if (!timerRunning || timerPreset === 'off') return;
    const interval = window.setInterval(() => {
      setTimeLeftMs((prev) => {
        if (prev <= 100) {
          window.clearInterval(interval);
          setTimerRunning(false);
          setTimeExpired(true);
          return 0;
        }
        return prev - 100;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [timerRunning, timerPreset]);

  const getPresetMs = (preset: TimerPreset): number => {
    if (preset === '10') return 10000;
    return 5000;
  };

  const resetTimer = (preset: TimerPreset = timerPreset, autoStart = false) => {
    setTimeExpired(false);
    if (preset === 'off') {
      setTimerRunning(false);
      setTimeLeftMs(5000);
      return;
    }
    setTimeLeftMs(getPresetMs(preset));
    setTimerRunning(autoStart);
  };

  const handleModeChange = (nextMode: AssociationMode) => {
    setMode(nextMode);
    setDeckNotice(false);
    const usedSet = new Set(usedWords);
    const lastList = triggers.map((tr) => tr.word);

    if (nextMode === 'bisociation') {
      const { pair, resetDeck } = drawBisociationPair(selectedDomains, usedSet, lastList);
      setTriggers(pair);
      setUsedWords(resetDeck ? pair.map((p) => p.word) : [...usedWords, pair[0].word, pair[1].word]);
      setDeckNotice(resetDeck);
    } else {
      const { trigger, resetDeck } = drawSingleTrigger(selectedDomains, usedSet, lastList);
      setTriggers([trigger]);
      setUsedWords(resetDeck ? [trigger.word] : [...usedWords, trigger.word]);
      setDeckNotice(resetDeck);
    }

    if (nextMode === 'rapidChain') {
      const nextPreset: TimerPreset = timerPreset === 'off' ? '5' : timerPreset;
      setTimerPreset(nextPreset);
      resetTimer(nextPreset, true);
    } else {
      setTimerRunning(false);
      setTimeExpired(false);
    }
  };

  const handleTimerPresetChange = (preset: TimerPreset) => {
    setTimerPreset(preset);
    resetTimer(preset, false);
  };

  const toggleDomain = (domain: SemanticDomain) => {
    setSelectedDomains((prev) => {
      if (prev.includes(domain)) {
        if (prev.length === 1) return prev;
        return prev.filter((d) => d !== domain);
      }
      return [...prev, domain];
    });
  };

  const selectAllDomains = () => {
    setSelectedDomains([...SEMANTIC_DOMAINS]);
  };

  const handleGenerate = () => {
    const usedSet = new Set(usedWords);
    const lastList = triggers.map((tr) => tr.word);

    if (mode === 'bisociation') {
      const { pair, resetDeck } = drawBisociationPair(selectedDomains, usedSet, lastList);
      setTriggers(pair);
      setUsedWords(resetDeck ? pair.map((p) => p.word) : [...usedWords, pair[0].word, pair[1].word]);
      setDeckNotice(resetDeck);
    } else {
      const { trigger, resetDeck } = drawSingleTrigger(selectedDomains, usedSet, lastList);
      setTriggers([trigger]);
      setUsedWords(resetDeck ? [trigger.word] : [...usedWords, trigger.word]);
      setDeckNotice(resetDeck);
    }

    if (timerPreset !== 'off') {
      resetTimer(timerPreset, mode === 'rapidChain');
    }
  };

  const handleResetDeck = () => {
    setUsedWords(triggers.map((tr) => tr.word));
    setDeckNotice(false);
  };

  const handleAddMainNode = () => {
    const cleaned = chainInput.trim();
    if (!cleaned) return;
    const speaker = improvEnabled ? currentPlayer : undefined;
    setNodes((prev) => [...prev, { id: nextNodeId(), text: cleaned, speaker, parentId: null }]);
    setChainInput('');

    if (improvEnabled) {
      setCurrentPlayer((p) => (p === 'A' ? 'B' : 'A'));
    }
    if (timerPreset !== 'off') {
      resetTimer(timerPreset, true);
    }
    mainInputRef.current?.focus();
  };

  const handleAddBranchNode = (parentId: string) => {
    const cleaned = branchInput.trim();
    if (!cleaned) return;
    const speaker = improvEnabled ? currentPlayer : undefined;
    setNodes((prev) => [...prev, { id: nextNodeId(), text: cleaned, speaker, parentId }]);
    setBranchInput('');
    setBranchTargetId(null);

    if (improvEnabled) {
      setCurrentPlayer((p) => (p === 'A' ? 'B' : 'A'));
    }
    if (timerPreset !== 'off') {
      resetTimer(timerPreset, true);
    }
  };

  const handleDeleteNode = (id: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== id && n.parentId !== id));
    if (branchTargetId === id) {
      setBranchTargetId(null);
      setBranchInput('');
    }
  };

  const handleClearChain = () => {
    setNodes([]);
    setBranchTargetId(null);
    setBranchInput('');
    setCurrentPlayer('A');
    setTimeExpired(false);
  };

  const getModeLabel = (m: AssociationMode): string => {
    if (m === 'bisociation') return t('modeBisociation');
    if (m === 'rapidChain') return t('modeRapidChain');
    return t('modeSingle');
  };

  const getDomainLabel = (domain: SemanticDomain): string => {
    switch (domain) {
      case 'everyday':
        return t('domainEveryday');
      case 'abstract':
        return t('domainAbstract');
      case 'nature':
        return t('domainNature');
      case 'action':
        return t('domainAction');
      case 'workplace':
        return t('domainWorkplace');
    }
  };

  const buildExportLabels = () => ({
    title: t('exportTitle'),
    modeLabel: getModeLabel(mode),
    triggerLabel: t('exportTriggerLabel'),
    chainHeading: t('exportChainHeading'),
    branchPrefix: '↳',
    playerA: t('playerA'),
    playerB: t('playerB'),
  });

  const handleCopy = async () => {
    const content = formatAssociationTxt(triggers, nodes, buildExportLabels());
    setIsCopied(await copyText(content));
    window.setTimeout(() => setIsCopied(false), 2000);
  };

  const handleExportTxt = () => {
    const content = formatAssociationTxt(triggers, nodes, buildExportLabels());
    downloadText('word-association-chain.txt', content, 'text/plain');
  };

  const handleExportMd = () => {
    const content = formatAssociationMarkdown(triggers, nodes, buildExportLabels());
    downloadText('word-association-mindmap.md', content, 'text/markdown');
  };

  const totalTimerMs = getPresetMs(timerPreset);
  const timerPercent = timerPreset === 'off' ? 0 : Math.min(100, (timeLeftMs / totalTimerMs) * 100);
  const formattedSeconds = (timeLeftMs / 1000).toFixed(1);

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧：模式选择、5 大语义域筛选、Improv 计步器与 ESL 倒计时设置 */}
        <div className="min-w-0 lg:w-2/5 space-y-5">
          {/* 1. 联想训练模式 */}
          <OptionToggle<AssociationMode>
            label={t('modeLabel')}
            value={mode}
            onChange={handleModeChange}
            options={[
              { value: 'single', label: t('modeSingle') },
              { value: 'bisociation', label: t('modeBisociation') },
              { value: 'rapidChain', label: t('modeRapidChain') },
            ]}
          />
          <p dir="auto" className="text-xs text-neutral-500 break-words -mt-3">
            {mode === 'single'
              ? t('modeSingleHint')
              : mode === 'bisociation'
                ? t('modeBisociationHint')
                : t('modeRapidChainHint')}
          </p>

          {/* 2. 5 大语义域筛选 */}
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-medium text-neutral-700 break-words">
                {t('domainsLabel')}
              </span>
              <button
                type="button"
                onClick={selectAllDomains}
                className="text-xs font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
              >
                {t('selectAllDomains')}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {SEMANTIC_DOMAINS.map((domain) => {
                const active = selectedDomains.includes(domain);
                return (
                  <button
                    key={domain}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleDomain(domain)}
                    className={`max-w-full break-words rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-primary-500 bg-primary-50 text-primary-800 shadow-sm'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300'
                    }`}
                  >
                    {getDomainLabel(domain)}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
              <span dir="auto" className="break-words">
                {t('deckStatus', { remaining: remainingInPool, total: totalSelectedPool })}
              </span>
              {usedWords.length > 1 && (
                <button
                  type="button"
                  onClick={handleResetDeck}
                  className="text-primary-600 hover:text-primary-700 underline underline-offset-2"
                >
                  {t('resetDeckButton')}
                </button>
              )}
            </div>

            {mode === 'bisociation' && selectedDomains.length === 1 && (
              <p
                dir="auto"
                className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 break-words"
              >
                {t('bisociationSingleDomainHint')}
              </p>
            )}
          </div>

          {/* 3. 即兴戏剧双人交替接龙开关 */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <span dir="auto" className="block text-sm font-semibold text-neutral-900 break-words">
                  {t('improvLabel')}
                </span>
                <span dir="auto" className="block text-xs text-neutral-500 break-words">
                  {t('improvHint')}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={improvEnabled}
                onClick={() => setImprovEnabled((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  improvEnabled ? 'bg-primary-600' : 'bg-neutral-300'
                }`}
              >
                <span className="sr-only">{t('improvLabel')}</span>
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    improvEnabled ? 'translate-x-6 rtl:-translate-x-6' : 'translate-x-1 rtl:-translate-x-1'
                  }`}
                />
              </button>
            </div>

            {improvEnabled && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-200/80">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      currentPlayer === 'A'
                        ? 'bg-primary-600 text-white'
                        : 'bg-white text-neutral-600 border border-neutral-200'
                    }`}
                  >
                    {t('playerA')} (<span dir="ltr" className="tabular-nums">{playerACount}</span>)
                  </span>
                  <span
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      currentPlayer === 'B'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white text-neutral-600 border border-neutral-200'
                    }`}
                  >
                    {t('playerB')} (<span dir="ltr" className="tabular-nums">{playerBCount}</span>)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentPlayer((p) => (p === 'A' ? 'B' : 'A'))}
                  className="text-xs font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
                >
                  {t('switchTurnButton')}
                </button>
              </div>
            )}
          </div>

          {/* 4. 课堂英语 ESL 5秒 / 10秒 倒计时开关 */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 space-y-3 min-w-0">
            <OptionToggle<TimerPreset>
              label={t('timerLabel')}
              value={timerPreset}
              onChange={handleTimerPresetChange}
              options={[
                { value: 'off', label: t('timerOff') },
                { value: '5', label: t('timer5s') },
                { value: '10', label: t('timer10s') },
              ]}
            />

            {timerPreset !== 'off' && (
              <div className="space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    dir="ltr"
                    className={`text-2xl font-extrabold tabular-nums ${
                      timeExpired
                        ? 'text-red-600'
                        : timeLeftMs <= 2000 && timerRunning
                          ? 'text-amber-600'
                          : 'text-neutral-900'
                    }`}
                  >
                    {formattedSeconds}s
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (timeExpired || timeLeftMs === 0) {
                          resetTimer(timerPreset, true);
                        } else {
                          setTimerRunning((r) => !r);
                        }
                      }}
                      className="btn btn-secondary text-xs py-1.5 px-3"
                    >
                      {timerRunning ? t('timerPause') : t('timerStart')}
                    </button>
                    <button
                      type="button"
                      onClick={() => resetTimer(timerPreset, false)}
                      className="btn btn-secondary text-xs py-1.5 px-3"
                    >
                      {t('timerReset')}
                    </button>
                  </div>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200">
                  <div
                    className={`h-full transition-all duration-100 ${
                      timeExpired
                        ? 'bg-red-500'
                        : timeLeftMs <= 2000
                          ? 'bg-amber-500'
                          : 'bg-primary-600'
                    }`}
                    style={{ width: `${timerPercent}%` }}
                  />
                </div>

                {timeExpired && (
                  <p role="status" dir="auto" className="text-xs font-semibold text-red-700 break-words">
                    {t('timerExpired')}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 生成触发词主按钮 */}
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary flex-1 min-w-[160px] py-3 text-sm sm:text-base"
            >
              {mode === 'bisociation' ? t('generatePairButton') : t('generateButton')}
            </button>
          </div>
        </div>

        {/* 右侧：触发词舞台 + 联想词链与分支思维导图记录器 */}
        <div className="min-w-0 lg:w-3/5 flex flex-col gap-5">
          {/* 触发词展示卡片 */}
          <div
            aria-live="polite"
            className="rounded-2xl border border-primary-200 bg-gradient-to-br from-primary-50/80 via-white to-neutral-50 p-4 sm:p-6 space-y-4 min-w-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                {mode === 'bisociation' ? t('triggerPairHeading') : t('triggerWordHeading')}
              </span>
              {improvEnabled && (
                <span
                  dir="auto"
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    currentPlayer === 'A'
                      ? 'bg-primary-100 text-primary-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {t('activeTurnLabel', {
                    player: currentPlayer === 'A' ? t('playerA') : t('playerB'),
                  })}
                </span>
              )}
            </div>

            {triggers.length === 2 ? (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 py-2 min-w-0">
                <div className="w-full sm:flex-1 rounded-xl border border-neutral-200 bg-white p-4 text-center shadow-sm min-w-0">
                  <span
                    dir="auto"
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${DOMAIN_BADGE_STYLES[triggers[0].domain]}`}
                  >
                    {getDomainLabel(triggers[0].domain)}
                  </span>
                  <p
                    dir="ltr"
                    className="mt-2 text-2xl sm:text-3xl font-extrabold text-neutral-900 break-words"
                  >
                    {triggers[0].word}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-600 text-white text-lg font-bold shadow-sm"
                >
                  ×
                </span>

                <div className="w-full sm:flex-1 rounded-xl border border-neutral-200 bg-white p-4 text-center shadow-sm min-w-0">
                  <span
                    dir="auto"
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${DOMAIN_BADGE_STYLES[triggers[1].domain]}`}
                  >
                    {getDomainLabel(triggers[1].domain)}
                  </span>
                  <p
                    dir="ltr"
                    className="mt-2 text-2xl sm:text-3xl font-extrabold text-neutral-900 break-words"
                  >
                    {triggers[1].word}
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6 text-center shadow-sm min-w-0">
                <span
                  dir="auto"
                  className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${DOMAIN_BADGE_STYLES[triggers[0].domain]}`}
                >
                  {getDomainLabel(triggers[0].domain)}
                </span>
                <p
                  dir="ltr"
                  className="mt-2.5 text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 break-words"
                >
                  {triggers[0].word}
                </p>
              </div>
            )}

            {deckNotice && (
              <p dir="auto" className="text-xs text-primary-700 text-center break-words">
                {t('deckReshuffledNotice')}
              </p>
            )}
          </div>

          {/* 联想词链输入与思维导图分支区 */}
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50/60 p-4 sm:p-5 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <h2 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
                  {t('chainHeading')}
                </h2>
                <p dir="auto" className="text-xs text-neutral-500 break-words">
                  {t('chainStats', { steps: mainNodes.length, branches: branchCount })}
                </p>
              </div>

              {/* 复制 / 导出 TXT / 导出 Markdown 思维导图 */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={nodes.length === 0}
                  className="btn btn-secondary text-xs py-1.5 px-3 disabled:opacity-50"
                >
                  {isCopied ? t('copied') : t('copyButton')}
                </button>
                <button
                  type="button"
                  onClick={handleExportTxt}
                  disabled={nodes.length === 0}
                  className="btn btn-secondary text-xs py-1.5 px-3 disabled:opacity-50"
                >
                  {t('exportTxt')}
                </button>
                <button
                  type="button"
                  onClick={handleExportMd}
                  disabled={nodes.length === 0}
                  className="btn btn-secondary text-xs py-1.5 px-3 disabled:opacity-50"
                >
                  {t('exportMd')}
                </button>
              </div>
            </div>

            {/* 添加下一联想词表单 */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAddMainNode();
              }}
              className="flex flex-col min-[420px]:flex-row gap-2 min-w-0"
            >
              <input
                ref={mainInputRef}
                type="text"
                dir="auto"
                value={chainInput}
                onChange={(e) => setChainInput(e.target.value)}
                placeholder={
                  mode === 'bisociation' ? t('inputPlaceholderBisociation') : t('inputPlaceholder')
                }
                aria-label={t('inputAriaLabel')}
                className="min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              />
              <button
                type="submit"
                className="btn btn-primary text-sm py-2 px-4 shrink-0"
              >
                {t('addStepButton')}
              </button>
            </form>

            {/* 联想词链与分支展示列表 */}
            {mainNodes.length === 0 ? (
              <p
                dir="auto"
                className="rounded-xl border border-dashed border-neutral-300 bg-white p-5 text-center text-sm text-neutral-500 break-words"
              >
                {t('emptyChainState')}
              </p>
            ) : (
              <div className="space-y-2.5 min-w-0">
                <ol className="space-y-2.5 min-w-0">
                  {mainNodes.map((node, idx) => {
                    const branches = branchesByParent.get(node.id) ?? [];
                    const isBranching = branchTargetId === node.id;

                    return (
                      <li
                        key={node.id}
                        className="rounded-xl border border-neutral-200 bg-white p-3 space-y-2 min-w-0"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span
                              dir="ltr"
                              className="inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-primary-100 px-1.5 text-xs font-bold text-primary-800 tabular-nums"
                            >
                              {idx + 1}
                            </span>
                            {node.speaker && (
                              <span
                                className={`rounded px-1.5 py-0.5 text-xs font-semibold ${
                                  node.speaker === 'A'
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-emerald-600 text-white'
                                }`}
                              >
                                {node.speaker === 'A' ? t('playerA') : t('playerB')}
                              </span>
                            )}
                            <span dir="auto" className="text-sm font-medium text-neutral-900 break-words">
                              {node.text}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setBranchTargetId(isBranching ? null : node.id);
                                setBranchInput('');
                              }}
                              className="text-xs font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
                            >
                              {t('addBranchButton')}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteNode(node.id)}
                              aria-label={t('deleteNodeAria', { text: node.text })}
                              className="rounded p-1 text-neutral-400 hover:bg-neutral-100 hover:text-red-600 transition-colors"
                            >
                              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                              </svg>
                            </button>
                          </div>
                        </div>

                        {/* 子分支列表 */}
                        {branches.length > 0 && (
                          <ul className="ps-4 sm:ps-6 border-s-2 border-primary-100 space-y-1.5 min-w-0">
                            {branches.map((branch) => (
                              <li
                                key={branch.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-neutral-50 px-2.5 py-1.5 text-xs min-w-0"
                              >
                                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                  <span aria-hidden="true" className="text-primary-500 font-bold">
                                    ↳
                                  </span>
                                  {branch.speaker && (
                                    <span
                                      className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                                        branch.speaker === 'A'
                                          ? 'bg-primary-100 text-primary-800'
                                          : 'bg-emerald-100 text-emerald-800'
                                      }`}
                                    >
                                      {branch.speaker === 'A' ? t('playerA') : t('playerB')}
                                    </span>
                                  )}
                                  <span dir="auto" className="text-neutral-800 break-words">
                                    {branch.text}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteNode(branch.id)}
                                  aria-label={t('deleteNodeAria', { text: branch.text })}
                                  className="text-neutral-400 hover:text-red-600 px-1"
                                >
                                  ×
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}

                        {/* 添加侧支内联输入框 */}
                        {isBranching && (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              handleAddBranchNode(node.id);
                            }}
                            className="flex flex-col min-[380px]:flex-row gap-2 ps-4 sm:ps-6 pt-1 min-w-0"
                          >
                            <input
                              type="text"
                              dir="auto"
                              value={branchInput}
                              onChange={(e) => setBranchInput(e.target.value)}
                              placeholder={t('branchInputPlaceholder')}
                              aria-label={t('branchInputPlaceholder')}
                              className="min-w-0 flex-1 rounded-lg border border-primary-200 bg-primary-50/30 px-2.5 py-1.5 text-xs text-neutral-900 outline-none focus:border-primary-500"
                            />
                            <button
                              type="submit"
                              className="btn btn-primary text-xs py-1.5 px-3 shrink-0"
                            >
                              {t('saveBranchButton')}
                            </button>
                          </form>
                        )}
                      </li>
                    );
                  })}
                </ol>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleClearChain}
                    className="text-xs font-medium text-neutral-500 hover:text-red-600 underline underline-offset-2"
                  >
                    {t('clearChainButton')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
