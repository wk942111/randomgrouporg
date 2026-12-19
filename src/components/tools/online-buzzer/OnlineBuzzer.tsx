'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { randomInt } from '@/utils/random';

type SoundPreset = 'classic' | 'ding' | 'laser' | 'chime' | 'horn' | 'silent';
type KeymapMode = 'numbers' | 'letters';
type RoundPhase = 'idle' | 'armed' | 'locked';

interface TeamState {
  id: number;
  name: string;
  score: number;
}

interface BuzzLogEntry {
  teamId: number;
  deltaMs: number;
  isFoul: boolean;
  rank: number | null;
}

interface PersistedConfig {
  teamCount: number;
  teams: TeamState[];
  sound: SoundPreset;
  muted: boolean;
  keymap: KeymapMode;
  earlyLockout: boolean;
  timerDuration: number;
}

interface TeamTheme {
  buttonBg: string;
  buttonHover: string;
  buttonRing: string;
  cardBorder: string;
  cardWinnerBg: string;
  badgeBg: string;
  accentText: string;
  flashBg: string;
}

const STORAGE_KEY = 'onlineBuzzer.state.v1';
const MAX_TEAMS = 8;
const MIN_TEAMS = 2;
const TEAM_COUNTS = [2, 3, 4, 5, 6, 7, 8] as const;
const TIMER_OPTIONS = [0, 5, 10, 15, 30] as const;
const SOUND_PRESETS: readonly SoundPreset[] = ['classic', 'ding', 'laser', 'chime', 'horn', 'silent'];
const NUMBER_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8'] as const;
const LETTER_KEYS = ['Q', 'W', 'E', 'R', 'U', 'I', 'O', 'P'] as const;

const TEAM_THEMES: readonly TeamTheme[] = [
  {
    buttonBg: 'bg-rose-600',
    buttonHover: 'hover:bg-rose-700',
    buttonRing: 'focus-visible:ring-rose-500',
    cardBorder: 'border-rose-200',
    cardWinnerBg: 'bg-rose-50 border-rose-500 ring-2 ring-rose-500',
    badgeBg: 'bg-rose-600 text-white',
    accentText: 'text-rose-700',
    flashBg: 'bg-rose-600 text-white',
  },
  {
    buttonBg: 'bg-blue-600',
    buttonHover: 'hover:bg-blue-700',
    buttonRing: 'focus-visible:ring-blue-500',
    cardBorder: 'border-blue-200',
    cardWinnerBg: 'bg-blue-50 border-blue-500 ring-2 ring-blue-500',
    badgeBg: 'bg-blue-600 text-white',
    accentText: 'text-blue-700',
    flashBg: 'bg-blue-600 text-white',
  },
  {
    buttonBg: 'bg-emerald-600',
    buttonHover: 'hover:bg-emerald-700',
    buttonRing: 'focus-visible:ring-emerald-500',
    cardBorder: 'border-emerald-200',
    cardWinnerBg: 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500',
    badgeBg: 'bg-emerald-600 text-white',
    accentText: 'text-emerald-700',
    flashBg: 'bg-emerald-600 text-white',
  },
  {
    buttonBg: 'bg-amber-600',
    buttonHover: 'hover:bg-amber-700',
    buttonRing: 'focus-visible:ring-amber-500',
    cardBorder: 'border-amber-200',
    cardWinnerBg: 'bg-amber-50 border-amber-500 ring-2 ring-amber-500',
    badgeBg: 'bg-amber-600 text-white',
    accentText: 'text-amber-800',
    flashBg: 'bg-amber-500 text-neutral-950',
  },
  {
    buttonBg: 'bg-violet-600',
    buttonHover: 'hover:bg-violet-700',
    buttonRing: 'focus-visible:ring-violet-500',
    cardBorder: 'border-violet-200',
    cardWinnerBg: 'bg-violet-50 border-violet-500 ring-2 ring-violet-500',
    badgeBg: 'bg-violet-600 text-white',
    accentText: 'text-violet-700',
    flashBg: 'bg-violet-600 text-white',
  },
  {
    buttonBg: 'bg-cyan-600',
    buttonHover: 'hover:bg-cyan-700',
    buttonRing: 'focus-visible:ring-cyan-500',
    cardBorder: 'border-cyan-200',
    cardWinnerBg: 'bg-cyan-50 border-cyan-500 ring-2 ring-cyan-500',
    badgeBg: 'bg-cyan-600 text-white',
    accentText: 'text-cyan-800',
    flashBg: 'bg-cyan-600 text-white',
  },
  {
    buttonBg: 'bg-fuchsia-600',
    buttonHover: 'hover:bg-fuchsia-700',
    buttonRing: 'focus-visible:ring-fuchsia-500',
    cardBorder: 'border-fuchsia-200',
    cardWinnerBg: 'bg-fuchsia-50 border-fuchsia-500 ring-2 ring-fuchsia-500',
    badgeBg: 'bg-fuchsia-600 text-white',
    accentText: 'text-fuchsia-700',
    flashBg: 'bg-fuchsia-600 text-white',
  },
  {
    buttonBg: 'bg-orange-600',
    buttonHover: 'hover:bg-orange-700',
    buttonRing: 'focus-visible:ring-orange-500',
    cardBorder: 'border-orange-200',
    cardWinnerBg: 'bg-orange-50 border-orange-500 ring-2 ring-orange-500',
    badgeBg: 'bg-orange-600 text-white',
    accentText: 'text-orange-800',
    flashBg: 'bg-orange-600 text-white',
  },
];

type AudioContextCtor = typeof AudioContext;

function getAudioContextConstructor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & { webkitAudioContext?: AudioContextCtor };
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function createInitialTeams(makeName: (index: number) => string): TeamState[] {
  return Array.from({ length: MAX_TEAMS }, (_, idx) => ({
    id: idx,
    name: makeName(idx + 1),
    score: 0,
  }));
}

export function OnlineBuzzer() {
  const t = useTranslations('tools.onlineBuzzer.ui');

  const [teamCount, setTeamCount] = useState<number>(4);
  const [teams, setTeams] = useState<TeamState[]>(() =>
    createInitialTeams((idx) => t('defaultTeamName', { index: idx }))
  );
  const [sound, setSound] = useState<SoundPreset>('classic');
  const [muted, setMuted] = useState<boolean>(false);
  const [keymap, setKeymap] = useState<KeymapMode>('numbers');
  const [earlyLockout, setEarlyLockout] = useState<boolean>(false);
  const [timerDuration, setTimerDuration] = useState<number>(10);

  const [roundPhase, setRoundPhase] = useState<RoundPhase>('armed');
  const [winnerTeamId, setWinnerTeamId] = useState<number | null>(null);
  const [buzzEntries, setBuzzEntries] = useState<BuzzLogEntry[]>([]);
  const [lockedOutTeamIds, setLockedOutTeamIds] = useState<number[]>([]);
  const [firstTurnTeamId, setFirstTurnTeamId] = useState<number | null>(null);

  const [timeLeftMs, setTimeLeftMs] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerExpired, setTimerExpired] = useState<boolean>(false);

  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [fallbackFullscreen, setFallbackFullscreen] = useState<boolean>(false);
  const [flashActive, setFlashActive] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const hydratedRef = useRef<boolean>(false);
  const flashTimerRef = useRef<number | null>(null);
  const countdownDeadlineRef = useRef<number | null>(null);

  const roundMutexRef = useRef<{
    phase: RoundPhase;
    winnerTs: number | null;
    recordedIds: Set<number>;
    lockedOutIds: Set<number>;
    rankCounter: number;
  }>({
    phase: 'armed',
    winnerTs: null,
    recordedIds: new Set<number>(),
    lockedOutIds: new Set<number>(),
    rankCounter: 0,
  });

  const ensureAudioContext = useCallback((): AudioContext | null => {
    const Ctor = getAudioContextConstructor();
    if (!Ctor) return null;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new Ctor();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {
        // Autoplay restriction handled silently
      });
    }
    return ctx;
  }, []);

  const playSound = useCallback(
    (preset: SoundPreset, overrideMute = false) => {
      if ((!overrideMute && muted) || preset === 'silent') return;
      const ctx = ensureAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const master = ctx.createGain();
      master.connect(ctx.destination);

      if (preset === 'classic') {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        osc1.type = 'sawtooth';
        osc2.type = 'square';
        osc1.frequency.setValueAtTime(185, now);
        osc2.frequency.setValueAtTime(247, now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1300, now);

        master.gain.setValueAtTime(0.001, now);
        master.gain.linearRampToValueAtTime(0.24, now + 0.015);
        master.gain.setValueAtTime(0.22, now + 0.34);
        master.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(master);
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.45);
        osc2.stop(now + 0.45);
        return;
      }

      if (preset === 'ding') {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const overtoneGain = ctx.createGain();
        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(1046.5, now);
        osc2.frequency.setValueAtTime(2093, now);
        overtoneGain.gain.setValueAtTime(0.35, now);

        master.gain.setValueAtTime(0.001, now);
        master.gain.linearRampToValueAtTime(0.28, now + 0.008);
        master.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

        osc1.connect(master);
        osc2.connect(overtoneGain);
        overtoneGain.connect(master);
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.58);
        osc2.stop(now + 0.58);
        return;
      }

      if (preset === 'laser') {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1450, now);
        osc.frequency.exponentialRampToValueAtTime(175, now + 0.32);

        master.gain.setValueAtTime(0.001, now);
        master.gain.linearRampToValueAtTime(0.22, now + 0.01);
        master.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

        osc.connect(master);
        osc.start(now);
        osc.stop(now + 0.36);
        return;
      }

      if (preset === 'chime') {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const noteGain = ctx.createGain();
          const start = now + i * 0.065;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, start);
          noteGain.gain.setValueAtTime(0.001, start);
          noteGain.gain.linearRampToValueAtTime(0.22, start + 0.012);
          noteGain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
          osc.connect(noteGain);
          noteGain.connect(master);
          osc.start(start);
          osc.stop(start + 0.34);
        });
        return;
      }

      if (preset === 'horn') {
        const freqs = [130.81, 196.0, 261.63];
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(680, now);
        filter.connect(master);

        master.gain.setValueAtTime(0.001, now);
        master.gain.linearRampToValueAtTime(0.26, now + 0.03);
        master.gain.setValueAtTime(0.23, now + 0.36);
        master.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

        freqs.forEach((freq) => {
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now);
          osc.connect(filter);
          osc.start(now);
          osc.stop(now + 0.54);
        });
      }
    },
    [ensureAudioContext, muted]
  );

  const playFoulTone = useCallback(() => {
    if (muted || sound === 'silent') return;
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [0, 0.14].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(140, now + offset);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.16, now + offset + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.12);
    });
  }, [ensureAudioContext, muted, sound]);

  const playTimerDoneTone = useCallback(() => {
    if (muted || sound === 'silent') return;
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [0, 0.18, 0.36].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 2 ? 440 : 660, now + offset);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.18, now + offset + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.16);
    });
  }, [ensureAudioContext, muted, sound]);

  const triggerVisualFlash = useCallback(() => {
    if (prefersReducedMotion()) return;
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    setFlashActive(true);
    flashTimerRef.current = window.setTimeout(() => {
      setFlashActive(false);
      flashTimerRef.current = null;
    }, 360);
  }, []);

  // Load persisted settings after hydration
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedConfig>;
        if (
          typeof parsed.teamCount === 'number' &&
          parsed.teamCount >= MIN_TEAMS &&
          parsed.teamCount <= MAX_TEAMS
        ) {
          setTeamCount(parsed.teamCount);
        }
        if (Array.isArray(parsed.teams) && parsed.teams.length === MAX_TEAMS) {
          const validTeams = parsed.teams.every(
            (item) =>
              item &&
              typeof item.id === 'number' &&
              typeof item.name === 'string' &&
              typeof item.score === 'number'
          );
          if (validTeams) {
            setTeams(parsed.teams);
          }
        }
        if (parsed.sound && SOUND_PRESETS.includes(parsed.sound)) {
          setSound(parsed.sound);
        }
        if (typeof parsed.muted === 'boolean') {
          setMuted(parsed.muted);
        }
        if (parsed.keymap === 'numbers' || parsed.keymap === 'letters') {
          setKeymap(parsed.keymap);
        }
        if (typeof parsed.earlyLockout === 'boolean') {
          setEarlyLockout(parsed.earlyLockout);
          const nextPhase: RoundPhase = parsed.earlyLockout ? 'idle' : 'armed';
          roundMutexRef.current.phase = nextPhase;
          setRoundPhase(nextPhase);
        }
        if (
          typeof parsed.timerDuration === 'number' &&
          TIMER_OPTIONS.includes(parsed.timerDuration as (typeof TIMER_OPTIONS)[number])
        ) {
          setTimerDuration(parsed.timerDuration);
        }
      }
    } catch {
      // Ignore invalid storage
    } finally {
      hydratedRef.current = true;
    }
  }, []);

  // Persist config changes
  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      const payload: PersistedConfig = {
        teamCount,
        teams,
        sound,
        muted,
        keymap,
        earlyLockout,
        timerDuration,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [teamCount, teams, sound, muted, keymap, earlyLockout, timerDuration]);

  // Countdown tick effect
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      const deadline = countdownDeadlineRef.current;
      if (deadline === null) return;
      const remaining = Math.max(0, deadline - performance.now());
      setTimeLeftMs(remaining);
      if (remaining <= 0) {
        countdownDeadlineRef.current = null;
        setTimerRunning(false);
        setTimerExpired(true);
        playTimerDoneTone();
      }
    }, 50);
    return () => window.clearInterval(id);
  }, [timerRunning, playTimerDoneTone]);

  // Sync native fullscreen exits
  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
        setFallbackFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, []);

  // Cleanup audio and flash timers
  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const stopTimer = useCallback(() => {
    countdownDeadlineRef.current = null;
    setTimerRunning(false);
    setTimerExpired(false);
    setTimeLeftMs(0);
  }, []);

  const startCountdown = useCallback((seconds: number) => {
    if (seconds <= 0) {
      countdownDeadlineRef.current = null;
      setTimerRunning(false);
      setTimerExpired(false);
      setTimeLeftMs(0);
      return;
    }
    const durationMs = seconds * 1000;
    countdownDeadlineRef.current = performance.now() + durationMs;
    setTimeLeftMs(durationMs);
    setTimerExpired(false);
    setTimerRunning(true);
  }, []);

  const resetRound = useCallback(
    (nextEarlyLockout = earlyLockout) => {
      const nextPhase: RoundPhase = nextEarlyLockout ? 'idle' : 'armed';
      roundMutexRef.current = {
        phase: nextPhase,
        winnerTs: null,
        recordedIds: new Set<number>(),
        lockedOutIds: new Set<number>(),
        rankCounter: 0,
      };
      setRoundPhase(nextPhase);
      setWinnerTeamId(null);
      setBuzzEntries([]);
      setLockedOutTeamIds([]);
      stopTimer();
    },
    [earlyLockout, stopTimer]
  );

  const armRound = useCallback(() => {
    if (roundMutexRef.current.phase !== 'idle') return;
    roundMutexRef.current.phase = 'armed';
    roundMutexRef.current.winnerTs = null;
    setRoundPhase('armed');
  }, []);

  const handleToggleEarlyLockout = useCallback(() => {
    const next = !earlyLockout;
    setEarlyLockout(next);
    resetRound(next);
  }, [earlyLockout, resetRound]);

  const handleBuzz = useCallback(
    (teamId: number) => {
      if (teamId < 0 || teamId >= teamCount) return;
      const now = performance.now();
      const mutex = roundMutexRef.current;

      // Early lockout foul check
      if (mutex.phase === 'idle') {
        if (mutex.lockedOutIds.has(teamId)) return;
        mutex.lockedOutIds.add(teamId);
        playFoulTone();
        triggerVisualFlash();
        setLockedOutTeamIds(Array.from(mutex.lockedOutIds));
        setBuzzEntries((prev) => [...prev, { teamId, deltaMs: 0, isFoul: true, rank: null }]);
        return;
      }

      // Locked out teams cannot buzz in this round
      if (mutex.lockedOutIds.has(teamId)) return;
      // Already buzzed in this round
      if (mutex.recordedIds.has(teamId)) return;

      if (mutex.phase === 'armed') {
        mutex.phase = 'locked';
        mutex.winnerTs = now;
        mutex.recordedIds.add(teamId);
        mutex.rankCounter = 1;

        playSound(sound);
        triggerVisualFlash();
        setRoundPhase('locked');
        setWinnerTeamId(teamId);
        setBuzzEntries((prev) => [...prev, { teamId, deltaMs: 0, isFoul: false, rank: 1 }]);
        if (timerDuration > 0) {
          startCountdown(timerDuration);
        }
        return;
      }

      if (mutex.phase === 'locked' && mutex.winnerTs !== null) {
        mutex.recordedIds.add(teamId);
        mutex.rankCounter += 1;
        const deltaMs = Math.max(0, Math.round(now - mutex.winnerTs));
        const rank = mutex.rankCounter;
        setBuzzEntries((prev) => [...prev, { teamId, deltaMs, isFoul: false, rank }]);
      }
    },
    [playFoulTone, playSound, sound, startCountdown, teamCount, timerDuration, triggerVisualFlash]
  );

  // Keyboard shortcuts for teams + host Space control + fallback Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && fallbackFullscreen) {
        setIsFullscreen(false);
        setFallbackFullscreen(false);
        return;
      }

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (roundMutexRef.current.phase === 'idle') {
          armRound();
        } else {
          resetRound();
        }
        return;
      }

      const activeKeys = keymap === 'numbers' ? NUMBER_KEYS : LETTER_KEYS;
      const pressed = e.key.toUpperCase();
      const idx = activeKeys.findIndex((k) => k === pressed);
      if (idx !== -1 && idx < teamCount) {
        e.preventDefault();
        handleBuzz(idx);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [armRound, fallbackFullscreen, handleBuzz, keymap, resetRound, teamCount]);

  const adjustScore = useCallback((teamId: number, delta: number) => {
    setTeams((prev) =>
      prev.map((team) => (team.id === teamId ? { ...team, score: team.score + delta } : team))
    );
  }, []);

  const updateTeamName = useCallback((teamId: number, name: string) => {
    setTeams((prev) => prev.map((team) => (team.id === teamId ? { ...team, name } : team)));
  }, []);

  const resetAllScores = useCallback(() => {
    setTeams((prev) => prev.map((team) => ({ ...team, score: 0 })));
  }, []);

  const handleRandomFirstTurn = useCallback(() => {
    const picked = randomInt(teamCount);
    setFirstTurnTeamId(picked);
    playSound('ding');
  }, [playSound, teamCount]);

  const handleTeamCountChange = useCallback(
    (nextCount: number) => {
      setTeamCount(nextCount);
      setFirstTurnTeamId((prev) => (prev !== null && prev >= nextCount ? null : prev));
      resetRound();
    },
    [resetRound]
  );

  const toggleFullscreen = useCallback(async () => {
    if (isFullscreen) {
      if (typeof document !== 'undefined' && document.fullscreenElement) {
        try {
          await document.exitFullscreen();
        } catch {
          // ignore
        }
      }
      setIsFullscreen(false);
      setFallbackFullscreen(false);
      return;
    }

    const el = containerRef.current;
    if (el && typeof el.requestFullscreen === 'function') {
      try {
        await el.requestFullscreen();
        setIsFullscreen(true);
        setFallbackFullscreen(false);
        return;
      } catch {
        // Use graceful CSS fullscreen fallback
      }
    }
    setIsFullscreen(true);
    setFallbackFullscreen(true);
  }, [isFullscreen]);

  const handlePauseResumeTimer = useCallback(() => {
    if (timerRunning) {
      countdownDeadlineRef.current = null;
      setTimerRunning(false);
    } else if (timeLeftMs > 0) {
      countdownDeadlineRef.current = performance.now() + timeLeftMs;
      setTimerExpired(false);
      setTimerRunning(true);
    }
  }, [timeLeftMs, timerRunning]);

  const visibleTeams = useMemo(() => teams.slice(0, teamCount), [teams, teamCount]);
  const activeKeyLabels = useMemo(
    () => (keymap === 'numbers' ? NUMBER_KEYS : LETTER_KEYS).slice(0, teamCount),
    [keymap, teamCount]
  );

  const winnerTeam = winnerTeamId !== null ? visibleTeams[winnerTeamId] ?? null : null;
  const winnerTheme = winnerTeamId !== null ? TEAM_THEMES[winnerTeamId] : null;
  const firstTurnTeam = firstTurnTeamId !== null ? visibleTeams[firstTurnTeamId] ?? null : null;

  const soundLabels: Record<SoundPreset, string> = {
    classic: t('soundClassic'),
    ding: t('soundDing'),
    laser: t('soundLaser'),
    chime: t('soundChime'),
    horn: t('soundHorn'),
    silent: t('soundSilent'),
  };

  const formatTeamDisplayName = (team: TeamState): string => {
    const trimmed = team.name.trim();
    return trimmed.length > 0 ? trimmed : t('defaultTeamName', { index: team.id + 1 });
  };

  const timerProgressPct =
    timerDuration > 0 ? Math.min(100, Math.max(0, (timeLeftMs / (timerDuration * 1000)) * 100)) : 0;

  const wrapperClass = fallbackFullscreen
    ? 'fixed inset-0 z-50 overflow-y-auto bg-white p-4 sm:p-6'
    : isFullscreen
      ? 'h-full overflow-y-auto bg-white p-4 sm:p-8'
      : 'card p-4 sm:p-6 bg-white min-w-0';

  const statusText =
    roundPhase === 'locked' && winnerTeam
      ? t('statusLocked', { team: formatTeamDisplayName(winnerTeam) })
      : roundPhase === 'idle'
        ? t('statusIdle')
        : t('statusArmed');

  const statusBannerClass =
    roundPhase === 'locked' && winnerTheme
      ? `${winnerTheme.flashBg} shadow-md`
      : roundPhase === 'idle'
        ? 'bg-amber-50 border border-amber-300 text-amber-950'
        : 'bg-emerald-50 border border-emerald-300 text-emerald-950';

  const buzzGridClass =
    teamCount <= 2
      ? 'grid-cols-1 min-[420px]:grid-cols-2'
      : teamCount === 3
        ? 'grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3'
        : teamCount <= 4
          ? 'grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4'
          : teamCount <= 6
            ? 'grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3'
            : 'grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4';

  return (
    <div ref={containerRef} className={wrapperClass}>
      <div className="space-y-5 min-w-0 max-w-6xl mx-auto">
        {/* Host Control Bar */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 sm:p-4 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
            {/* Team Count */}
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span dir="auto" className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                {t('teamCountLabel')}
              </span>
              <div className="flex flex-wrap items-center gap-1" role="group" aria-label={t('teamCountLabel')}>
                {TEAM_COUNTS.map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => handleTeamCountChange(count)}
                    aria-pressed={teamCount === count}
                    dir="ltr"
                    className={`min-w-[2rem] h-8 px-2 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                      teamCount === count
                        ? 'bg-primary-600 text-white shadow-sm'
                        : 'bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            {/* Utility Actions: Random First Turn + Fullscreen */}
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={handleRandomFirstTurn}
                className="px-3 py-1.5 rounded-lg border border-primary-200 bg-primary-50 text-primary-700 hover:bg-primary-100 text-xs sm:text-sm font-semibold transition-colors"
              >
                {t('randomFirstButton')}
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100 text-xs sm:text-sm font-semibold transition-colors"
              >
                {isFullscreen ? t('fullscreenExit') : t('fullscreenEnter')}
              </button>
            </div>
          </div>

          {/* Sound, Keymap, Early Lockout, Countdown Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-neutral-200 min-w-0">
            {/* Sound Preset */}
            <div className="space-y-1.5 min-w-0">
              <label
                htmlFor="buzzer-sound-select"
                dir="auto"
                className="block text-xs font-semibold text-neutral-600"
              >
                {t('soundLabel')}
              </label>
              <div className="flex items-center gap-1.5 min-w-0">
                <select
                  id="buzzer-sound-select"
                  value={sound}
                  onChange={(e) => setSound(e.target.value as SoundPreset)}
                  className="flex-1 min-w-0 h-9 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs sm:text-sm text-neutral-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {SOUND_PRESETS.map((preset) => (
                    <option key={preset} value={preset}>
                      {soundLabels[preset]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => playSound(sound, true)}
                  disabled={sound === 'silent'}
                  className="shrink-0 h-9 px-2.5 rounded-lg border border-neutral-300 bg-white text-xs font-semibold text-neutral-700 hover:bg-neutral-100 disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {t('testSoundButton')}
                </button>
                <button
                  type="button"
                  onClick={() => setMuted((prev) => !prev)}
                  aria-pressed={muted}
                  className={`shrink-0 h-9 px-2.5 rounded-lg border text-xs font-semibold transition-colors ${
                    muted
                      ? 'border-rose-300 bg-rose-50 text-rose-700'
                      : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {muted ? t('unmuteButton') : t('muteButton')}
                </button>
              </div>
            </div>

            {/* Keymap Toggle */}
            <div className="space-y-1.5 min-w-0">
              <span dir="auto" className="block text-xs font-semibold text-neutral-600">
                {t('keymapLabel')}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setKeymap('numbers')}
                  aria-pressed={keymap === 'numbers'}
                  dir="ltr"
                  className={`h-9 rounded-lg text-xs font-bold border transition-colors ${
                    keymap === 'numbers'
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-100'
                  }`}
                >
                  {t('keymapNumbers')}
                </button>
                <button
                  type="button"
                  onClick={() => setKeymap('letters')}
                  aria-pressed={keymap === 'letters'}
                  dir="ltr"
                  className={`h-9 rounded-lg text-xs font-bold border transition-colors ${
                    keymap === 'letters'
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-100'
                  }`}
                >
                  {t('keymapLetters')}
                </button>
              </div>
            </div>

            {/* Answer Countdown */}
            <div className="space-y-1.5 min-w-0">
              <span dir="auto" className="block text-xs font-semibold text-neutral-600">
                {t('timerLabel')}
              </span>
              <div className="flex flex-wrap gap-1" role="group" aria-label={t('timerLabel')}>
                {TIMER_OPTIONS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => {
                      setTimerDuration(sec);
                      if (sec === 0) stopTimer();
                    }}
                    aria-pressed={timerDuration === sec}
                    dir="ltr"
                    className={`h-9 px-2 rounded-lg text-xs font-semibold border tabular-nums transition-colors ${
                      timerDuration === sec
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-100'
                    }`}
                  >
                    {sec === 0 ? t('timerOff') : t('timerSeconds', { seconds: sec })}
                  </button>
                ))}
              </div>
            </div>

            {/* Early Lockout Toggle */}
            <div className="space-y-1.5 min-w-0">
              <span dir="auto" className="block text-xs font-semibold text-neutral-600">
                {t('earlyLockoutLabel')}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={earlyLockout}
                onClick={handleToggleEarlyLockout}
                className={`w-full min-h-[2.25rem] px-3 py-1.5 rounded-lg border text-start text-xs font-semibold flex items-center justify-between gap-2 transition-colors ${
                  earlyLockout
                    ? 'border-amber-400 bg-amber-50 text-amber-900'
                    : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <span dir="auto" className="truncate">
                  {t('earlyLockoutLabel')}
                </span>
                <span
                  aria-hidden="true"
                  className={`shrink-0 inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                    earlyLockout ? 'bg-amber-600 justify-end' : 'bg-neutral-300 justify-start'
                  }`}
                >
                  <span className="h-4 w-4 rounded-full bg-white shadow-sm" />
                </span>
              </button>
              <p dir="auto" className="text-[11px] leading-snug text-neutral-500 break-words">
                {t('earlyLockoutHint')}
              </p>
            </div>
          </div>
        </div>

        {/* Live Status Banner + Primary Host Round Control */}
        <div
          aria-live="polite"
          className={`rounded-2xl p-4 sm:p-5 transition-all min-w-0 ${statusBannerClass} ${
            flashActive ? 'scale-[1.01] ring-4 ring-primary-300' : ''
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
            <div className="min-w-0 space-y-1">
              <p dir="auto" className="text-lg sm:text-2xl font-extrabold tracking-tight break-words">
                {statusText}
              </p>
              {firstTurnTeam && (
                <p
                  dir="auto"
                  className={`text-xs sm:text-sm font-medium break-words ${
                    roundPhase === 'locked' ? 'opacity-90' : 'text-neutral-700'
                  }`}
                >
                  {t('randomFirstResult', { team: formatTeamDisplayName(firstTurnTeam) })}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {roundPhase === 'locked' && winnerTeam && (
                <div className="flex items-center gap-1 bg-white/95 rounded-xl p-1 shadow-sm">
                  <button
                    type="button"
                    onClick={() => adjustScore(winnerTeam.id, 1)}
                    dir="ltr"
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                  >
                    {t('addOne')}
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustScore(winnerTeam.id, 10)}
                    dir="ltr"
                    className="px-2.5 py-1.5 rounded-lg bg-primary-600 text-white text-xs font-bold hover:bg-primary-700"
                  >
                    {t('addTen')}
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustScore(winnerTeam.id, -1)}
                    dir="ltr"
                    className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
                  >
                    {t('minusOne')}
                  </button>
                </div>
              )}

              {roundPhase === 'idle' ? (
                <button
                  type="button"
                  onClick={armRound}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-sm font-bold shadow-sm transition-colors"
                >
                  {t('armRoundButton')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => resetRound()}
                  className={`px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm transition-colors ${
                    roundPhase === 'locked'
                      ? 'bg-white text-neutral-900 hover:bg-neutral-100'
                      : 'bg-primary-600 text-white hover:bg-primary-700'
                  }`}
                >
                  {t('resetRoundButton')}
                </button>
              )}
            </div>
          </div>

          {/* Active Answer Countdown Strip */}
          {timerDuration > 0 && roundPhase === 'locked' && (
            <div className="mt-4 rounded-xl bg-white/95 text-neutral-900 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span dir="auto" className="text-xs font-semibold text-neutral-600">
                    {timerExpired ? t('timerExpired') : t('timerRunning')}
                  </span>
                  <span
                    dir="ltr"
                    className={`text-base sm:text-lg font-extrabold tabular-nums ${
                      timerExpired || timeLeftMs <= 3000 ? 'text-rose-600' : 'text-neutral-900'
                    }`}
                  >
                    {(timeLeftMs / 1000).toFixed(1)}s
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePauseResumeTimer}
                    disabled={timerExpired}
                    className="px-2.5 py-1 rounded-lg border border-neutral-300 bg-white text-xs font-semibold text-neutral-700 hover:bg-neutral-100 disabled:opacity-45"
                  >
                    {timerRunning ? t('timerPause') : t('timerResume')}
                  </button>
                  <button
                    type="button"
                    onClick={() => startCountdown(timerDuration)}
                    className="px-2.5 py-1 rounded-lg border border-neutral-300 bg-white text-xs font-semibold text-neutral-700 hover:bg-neutral-100"
                  >
                    {t('timerRestart')}
                  </button>
                </div>
              </div>
              <div className="h-2 w-full rounded-full bg-neutral-200 overflow-hidden">
                <div
                  className={`h-full transition-all duration-75 ${
                    timerExpired || timeLeftMs <= 3000 ? 'bg-rose-600' : 'bg-primary-600'
                  }`}
                  style={{ width: `${timerProgressPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Team Buzzer Grid */}
        <div className={`grid gap-3 sm:gap-4 min-w-0 ${buzzGridClass}`}>
          {visibleTeams.map((team, idx) => {
            const theme = TEAM_THEMES[idx];
            const shortcut = activeKeyLabels[idx];
            const isWinner = winnerTeamId === team.id;
            const isLockedOut = lockedOutTeamIds.includes(team.id);
            const isFirstTurn = firstTurnTeamId === team.id;
            const teamEntry = buzzEntries.find((entry) => entry.teamId === team.id && !entry.isFoul);
            const displayName = formatTeamDisplayName(team);

            return (
              <div
                key={team.id}
                className={`rounded-2xl border p-3.5 sm:p-4 flex flex-col justify-between gap-3 min-w-0 transition-all ${
                  isWinner
                    ? theme.cardWinnerBg
                    : isLockedOut
                      ? 'border-rose-300 bg-rose-50/60 opacity-80'
                      : `bg-white ${theme.cardBorder}`
                }`}
              >
                {/* Header: Team Name Input + Badges */}
                <div className="space-y-2 min-w-0">
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <input
                      type="text"
                      value={team.name}
                      onChange={(e) => updateTeamName(team.id, e.target.value)}
                      placeholder={t('teamNamePlaceholder', { index: idx + 1 })}
                      aria-label={t('teamNameAria', { index: idx + 1 })}
                      dir="auto"
                      maxLength={32}
                      className="flex-1 min-w-0 rounded-lg border border-transparent hover:border-neutral-200 focus:border-primary-400 bg-transparent px-1.5 py-1 text-sm sm:text-base font-bold text-neutral-900 focus:bg-white focus:outline-none"
                    />
                    <kbd
                      dir="ltr"
                      className="shrink-0 inline-flex items-center justify-center min-w-[2rem] h-7 px-2 rounded-md border border-neutral-300 bg-neutral-100 text-xs font-mono font-bold text-neutral-800 shadow-sm"
                    >
                      {shortcut}
                    </kbd>
                  </div>

                  {/* Status Pills */}
                  {(isWinner || isLockedOut || isFirstTurn || (teamEntry && teamEntry.rank && teamEntry.rank > 1)) && (
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      {isWinner && (
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${theme.badgeBg}`}>
                          {t('winnerBadge')}
                        </span>
                      )}
                      {teamEntry && teamEntry.rank !== null && teamEntry.rank > 1 && (
                        <span
                          dir="ltr"
                          className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-neutral-200 text-neutral-800 tabular-nums"
                        >
                          #{teamEntry.rank} · {t('deltaMs', { ms: teamEntry.deltaMs })}
                        </span>
                      )}
                      {isLockedOut && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-600 text-white">
                          {t('foulBadge')}
                        </span>
                      )}
                      {isFirstTurn && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary-100 text-primary-800">
                          {t('firstTurnBadge')}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Big Tactile Buzzer Button */}
                <button
                  type="button"
                  onClick={() => handleBuzz(team.id)}
                  disabled={isLockedOut}
                  aria-label={t('buzzButtonAria', { team: displayName, key: shortcut })}
                  className={`w-full py-5 sm:py-7 px-3 rounded-2xl text-white font-extrabold text-lg sm:text-xl tracking-wide shadow-md active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-4 ${
                    isLockedOut
                      ? 'bg-neutral-400 cursor-not-allowed'
                      : `${theme.buttonBg} ${theme.buttonHover} ${theme.buttonRing}`
                  }`}
                >
                  <span dir="auto" className="block truncate">
                    {t('buzzButtonLabel')}
                  </span>
                </button>

                {/* Inline Scoreboard Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-100 min-w-0">
                  <div className="flex items-baseline gap-1.5 min-w-0">
                    <span dir="auto" className="text-xs font-medium text-neutral-500">
                      {t('scoreLabel')}
                    </span>
                    <span
                      dir="ltr"
                      className={`text-lg font-extrabold tabular-nums ${theme.accentText}`}
                    >
                      {team.score}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => adjustScore(team.id, -1)}
                      dir="ltr"
                      className="h-7 px-2 rounded-md border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-bold text-neutral-700"
                    >
                      {t('minusOne')}
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustScore(team.id, 1)}
                      dir="ltr"
                      className="h-7 px-2 rounded-md border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-bold text-neutral-800"
                    >
                      {t('addOne')}
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustScore(team.id, 10)}
                      dir="ltr"
                      className="h-7 px-2 rounded-md border border-primary-200 bg-primary-50 hover:bg-primary-100 text-xs font-bold text-primary-700"
                    >
                      {t('addTen')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Buzz Order & Millisecond Delta Log + Reset Scores */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 sm:p-4 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h3 dir="auto" className="text-sm font-bold text-neutral-800 break-words">
              {t('buzzOrderHeading')}
            </h3>
            <button
              type="button"
              onClick={resetAllScores}
              className="px-3 py-1 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-100 text-xs font-semibold text-neutral-700"
            >
              {t('resetScoresButton')}
            </button>
          </div>

          {buzzEntries.length === 0 ? (
            <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
              {t('buzzOrderEmpty')}
            </p>
          ) : (
            <ol className="space-y-1.5 min-w-0">
              {buzzEntries.map((entry, idx) => {
                const team = visibleTeams[entry.teamId];
                if (!team) return null;
                return (
                  <li
                    key={`${entry.teamId}-${entry.isFoul ? 'foul' : 'buzz'}-${idx}`}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs sm:text-sm border ${
                      entry.isFoul
                        ? 'border-rose-200 bg-rose-50 text-rose-800'
                        : entry.rank === 1
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-950 font-semibold'
                          : 'border-neutral-200 bg-white text-neutral-700'
                    }`}
                  >
                    <span dir="auto" className="min-w-0 break-words">
                      {entry.rank !== null && (
                        <span dir="ltr" className="me-1.5 font-mono font-bold tabular-nums">
                          #{entry.rank}
                        </span>
                      )}
                      {formatTeamDisplayName(team)}
                    </span>
                    <span dir="ltr" className="font-mono text-xs font-bold tabular-nums shrink-0">
                      {entry.isFoul
                        ? t('foulLogLabel')
                        : entry.rank === 1
                          ? t('firstDeltaLabel')
                          : t('deltaMs', { ms: entry.deltaMs })}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}

          <p dir="auto" className="text-xs text-neutral-500 pt-1 break-words">
            {t('keyboardHint', {
              keys: activeKeyLabels.join(' / '),
              action: earlyLockout ? t('hostActionArm') : t('hostActionReset'),
            })}
          </p>
        </div>
      </div>
    </div>
  );
}
