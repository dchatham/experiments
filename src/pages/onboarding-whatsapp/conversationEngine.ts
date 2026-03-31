import { useState, useCallback, useRef, useEffect } from 'react';
import { useOnboardingStore } from '../onboarding/store';
import { computeWaMainSteps, type WaMainStepId } from './computeWaSteps';
import { waStepDefs } from './waStepDefinitions';
import { type ChatMessage, type WaExchange, type WaInputDef } from './types';

let msgCounter = 0;
const nextId = () => `msg-${++msgCounter}`;

const timeBase = 40; // start at 10:40
const fmtTime = (i: number) => {
  const m = timeBase + i;
  return `${m >= 60 ? 11 : 10}:${String(m % 60).padStart(2, '0')}`;
};

export function useConversation() {
  const { formData, updateFormData, language } = useOnboardingStore();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [exchIdx, setExchIdx] = useState(0);
  const [typing, setTyping] = useState(false);
  const [inputMode, setInputMode] = useState<WaInputDef | null>(null);
  const [done, setDone] = useState(false);
  const timeRef = useRef(0);
  const initRef = useRef(false);

  const steps = computeWaMainSteps(formData);
  const currentStepId = steps[stepIdx] ?? 'wa-complete';

  const addMsg = useCallback((
    sender: 'candosa' | 'user' | 'system',
    text: string,
    isTemplate?: boolean,
  ) => {
    const msg: ChatMessage = {
      id: nextId(),
      sender,
      text,
      timestamp: fmtTime(timeRef.current++),
      isTemplate,
    };
    setMessages(prev => [...prev, msg]);
  }, []);

  const presentExchange = useCallback((exch: WaExchange) => {
    setInputMode(null);
    setTyping(true);
    const delay = Math.min(1200, 400 + (exch.messages[0]?.length ?? 0) * 12);
    setTimeout(() => {
      setTyping(false);
      for (const text of exch.messages) {
        addMsg('candosa', text, exch.messageType === 'template');
      }
      setInputMode(exch.input);
    }, delay);
  }, [addMsg]);

  const findNextExchange = useCallback((
    exchanges: WaExchange[],
    startIdx: number,
    fd: typeof formData,
  ): number => {
    for (let i = startIdx; i < exchanges.length; i++) {
      if (!exchanges[i].shouldSkip?.(fd)) return i;
    }
    return -1;
  }, []);

  const advanceStep = useCallback((newStepIdx: number) => {
    const latestFd = useOnboardingStore.getState().formData;
    const newSteps = computeWaMainSteps(latestFd);

    if (newStepIdx >= newSteps.length) {
      setDone(true);
      return;
    }

    const nextStepId = newSteps[newStepIdx] as WaMainStepId;
    const def = waStepDefs.find(d => d.id === nextStepId);

    if (!def) {
      advanceStep(newStepIdx + 1);
      return;
    }

    const exchanges = def.getExchanges(latestFd, useOnboardingStore.getState().language);
    const firstIdx = findNextExchange(exchanges, 0, latestFd);

    if (firstIdx === -1) {
      advanceStep(newStepIdx + 1);
      return;
    }

    setStepIdx(newStepIdx);
    setExchIdx(firstIdx);
    presentExchange(exchanges[firstIdx]);
  }, [findNextExchange, presentExchange]);

  const handleAnswer = useCallback((answer: string) => {
    const latestFd = useOnboardingStore.getState().formData;
    const lang = useOnboardingStore.getState().language;
    const currentSteps = computeWaMainSteps(latestFd);
    const sid = currentSteps[stepIdx] as WaMainStepId;
    const def = waStepDefs.find(d => d.id === sid);
    if (!def) return;

    const exchanges = def.getExchanges(latestFd, lang);
    const exch = exchanges[exchIdx];
    if (!exch) return;

    const displayText = exch.formatAnswer?.(answer, lang) ?? answer;
    addMsg('user', displayText);

    exch.onAnswer(answer, updateFormData);

    const updatedFd = useOnboardingStore.getState().formData;
    const updatedExchanges = def.getExchanges(updatedFd, lang);
    const nextExchIdx = findNextExchange(updatedExchanges, exchIdx + 1, updatedFd);

    if (nextExchIdx !== -1) {
      setExchIdx(nextExchIdx);
      presentExchange(updatedExchanges[nextExchIdx]);
    } else {
      const newSteps = computeWaMainSteps(updatedFd);
      const currentPosInNew = newSteps.indexOf(sid);
      advanceStep(currentPosInNew + 1);
    }
  }, [stepIdx, exchIdx, addMsg, updateFormData, findNextExchange, presentExchange, advanceStep]);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    addMsg('system', language === 'es' ? 'Hoy' : 'Today');

    setTimeout(() => {
      const fd = useOnboardingStore.getState().formData;
      const lang = useOnboardingStore.getState().language;
      const initialSteps = computeWaMainSteps(fd);
      const firstId = initialSteps[0] as WaMainStepId;
      const def = waStepDefs.find(d => d.id === firstId);
      if (!def) return;

      const exchanges = def.getExchanges(fd, lang);
      const firstIdx = findNextExchange(exchanges, 0, fd);
      if (firstIdx !== -1) {
        setExchIdx(firstIdx);
        presentExchange(exchanges[firstIdx]);
      }
    }, 300);
  }, [language, addMsg, findNextExchange, presentExchange]);

  const nonTerminalSteps = steps.filter(s =>
    s !== 'wa-complete' && s !== 'wa-region-refused' && s !== 'wa-plan-refused'
  );

  return {
    messages,
    typing,
    inputMode,
    handleAnswer,
    currentStepId,
    done,
    progress: {
      current: stepIdx + 1,
      total: nonTerminalSteps.length,
    },
  };
}
