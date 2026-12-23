import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { play, setSound, startSound } from './sound';

const SAVE = 'save', SOUND = 'sound';
/** The saved game. `now` is always the newest copy, also inside a frame. */
export function useKeep<S>(fresh: () => S, read: (text: string | null) => S, onReady: (s: S) => void) {
  const [save, set] = useState(fresh), now = useRef(save), [ready, setReady] = useState(false), [sound, setOn] = useState(true);
  const keep = (s: S) => { now.current = s; set(s); AsyncStorage.setItem(SAVE, JSON.stringify(s)).catch(() => {}); };
  /** Fails loudly: a receipt may only be finished once the goods are really saved. */
  const sure = () => AsyncStorage.setItem(SAVE, JSON.stringify(now.current));
  useEffect(() => {
    startSound();
    AsyncStorage.getItem(SOUND).then((v) => { if (v === 'off') { setOn(false); setSound(false); } }).catch(() => {});
    AsyncStorage.getItem(SAVE).catch(() => null).then((text) => { const s = read(text); now.current = s; set(s); setReady(true); onReady(s); });
  }, []);
  const flipSound = () => { const v = !sound; setOn(v); setSound(v); AsyncStorage.setItem(SOUND, v ? 'on' : 'off').catch(() => {}); if (v) play('tap'); };
  return { save, now, keep, sure, ready, sound, flipSound };
}
