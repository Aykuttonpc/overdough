import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { AppState } from 'react-native';
import { EFFECTS, LADDER, MUSIC, type Effect } from './tracks';

const players: Partial<Record<Effect, AudioPlayer[]>> = {};
const turn: Partial<Record<Effect, number>> = {};
let ladder: AudioPlayer[] = [];
let tune: AudioPlayer | null = null;
let on = true, started = false;

/** A phone that refuses to play a sound must not stop the game. */
const quietly = (run: () => void) => { try { run(); } catch {} };

export function startSound() {
  // Most iPhones stay on silent, so the game's own switch decides; the player's own music keeps running.
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false })
    .catch(() => {})
    .then(() => {
      started = true;
      quietly(() => { for (const [name, list] of Object.entries(EFFECTS)) players[name as Effect] = (list as number[]).map((s) => createAudioPlayer(s)); });
      quietly(() => { ladder = LADDER.map((s) => createAudioPlayer(s)); });
      refresh();
    });
}
export function play(name: Effect, volume = 1) {
  const list = players[name];
  if (!on || !started || !list?.length) return;
  start(list[(turn[name] = ((turn[name] ?? -1) + 1) % list.length)], volume);
}
/** Each success in a row sounds one step higher. */
export function playStep(n: number, volume = 0.8) {
  if (on && started && ladder.length) start(ladder[Math.max(0, Math.min(ladder.length - 1, n))], volume);
}
function start(p: AudioPlayer, volume: number) {
  quietly(() => {
    p.volume = volume;
    if (!p.currentTime) { p.play(); return; }
    // Rewinding is asynchronous; playing before it lands leaves a finished effect silent.
    p.seekTo(0).then(() => { if (on) p.play(); }).catch(() => {});
  });
}
function refresh(active = AppState.currentState !== 'background') {
  if (!started) return;
  quietly(() => {
    if (!on || !active) { tune?.pause(); return; }
    tune ??= createAudioPlayer(MUSIC);
    tune.loop = true;
    tune.volume = 0.25;
    tune.play();
  });
}
export function setSound(value: boolean) { on = value; refresh(); }
AppState.addEventListener('change', (state) => refresh(state === 'active'));
