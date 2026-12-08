'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** 各语言优先使用的地区口音，找不到时用同一语言的其他口音 */
const PREFERRED_LANGS: Record<string, string[]> = {
  en: ['en-US', 'en-GB'],
  zh: ['zh-CN', 'cmn-Hans-CN'],
  'zh-Hant': ['zh-TW', 'cmn-Hant-TW'],
  pt: ['pt-BR', 'pt-PT'],
  es: ['es-ES', 'es-MX', 'es-US'],
  fr: ['fr-FR', 'fr-CA'],
};
/** 粤语语音读不了普通话、国语句子 */
const CANTONESE = /^(yue|zh-(Hant-)?HK)/i;
const START_TIMEOUT_MS = 6000;

function findVoice(locale: string): SpeechSynthesisVoice | null {
  const language = locale.split('-')[0];
  const codes = language === 'zh' ? ['zh', 'cmn'] : [language];
  const langOf = (voice: SpeechSynthesisVoice) => voice.lang.replace(/_/g, '-');
  const matches = window.speechSynthesis
    .getVoices()
    .filter((voice) => codes.includes(langOf(voice).split('-')[0].toLowerCase()))
    .filter((voice) => !CANTONESE.test(langOf(voice)));

  const score = (voice: SpeechSynthesisVoice) => {
    const preferred = PREFERRED_LANGS[locale] ?? [];
    const rank = preferred.findIndex((lang) => lang.toLowerCase() === langOf(voice).toLowerCase());
    // 先看口音，再优先设备自带的语音和系统默认语音
    return (
      (rank < 0 ? 0 : preferred.length - rank) * 4 +
      (voice.localService ? 2 : 0) +
      (voice.default ? 1 : 0)
    );
  };
  return matches.sort((a, b) => score(b) - score(a))[0] ?? null;
}

/** 用浏览器自带的 speechSynthesis 朗读；没有对应语言的语音时 status 为 unavailable */
export function useSpeech(locale: string) {
  const [status, setStatus] = useState<'checking' | 'ready' | 'unavailable'>('checking');
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  // 保留引用：部分浏览器会在朗读途中回收 utterance，导致收不到结束事件
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const startTimer = useRef<number>();

  const stop = useCallback(() => {
    window.clearTimeout(startTimer.current);
    utteranceRef.current = null;
    setSpeakingKey(null);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }, []);

  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setStatus('unavailable');
      return;
    }
    const synth = window.speechSynthesis;
    const update = () => {
      if (findVoice(locale)) setStatus('ready');
      else if (synth.getVoices().length > 0) setStatus('unavailable');
    };
    update();
    // 部分浏览器异步加载语音列表；一直为空则视为不可用
    synth.addEventListener?.('voiceschanged', update);
    const fallback = window.setTimeout(
      () => setStatus(findVoice(locale) ? 'ready' : 'unavailable'),
      2500
    );
    return () => {
      synth.removeEventListener?.('voiceschanged', update);
      window.clearTimeout(fallback);
      window.clearTimeout(startTimer.current);
      utteranceRef.current = null;
      synth.cancel();
    };
  }, [locale]);

  /** 朗读；正在读同一句时改为停止 */
  const toggle = (key: string, text: string, rate: number) => {
    const isSame = speakingKey === key;
    stop();
    if (isSame) return;
    setHasFailed(false);

    const voice = findVoice(locale);
    if (!voice) {
      setStatus('unavailable');
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = rate;

    const finish = (failed: boolean) => {
      // 已停止或已换成别的句子
      if (utteranceRef.current !== utterance) return;
      window.clearTimeout(startTimer.current);
      utteranceRef.current = null;
      setSpeakingKey(null);
      setHasFailed(failed);
    };
    utterance.onstart = () => {
      if (utteranceRef.current === utterance) window.clearTimeout(startTimer.current);
    };
    utterance.onend = () => finish(false);
    utterance.onerror = () => finish(true);

    utteranceRef.current = utterance;
    setSpeakingKey(key);
    startTimer.current = window.setTimeout(() => {
      finish(true);
      window.speechSynthesis.cancel();
    }, START_TIMEOUT_MS);
    window.speechSynthesis.speak(utterance);
  };

  return { status, speakingKey, hasFailed, toggle, stop };
}
