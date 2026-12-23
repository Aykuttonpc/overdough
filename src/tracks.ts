export const MUSIC: number = require('../assets/sounds/music.wav');
export const LADDER: number[] = [
  require('../assets/sounds/note1.m4a'), require('../assets/sounds/note2.m4a'), require('../assets/sounds/note3.m4a'), require('../assets/sounds/note4.m4a'),
  require('../assets/sounds/note5.m4a'), require('../assets/sounds/note6.m4a'), require('../assets/sounds/note7.m4a'), require('../assets/sounds/note8.m4a'),
];
export type Effect = 'tap' | 'boing' | 'gold' | 'close' | 'spill' | 'gas' | 'hop' | 'gulp' | 'burp' | 'coins' | 'place' | 'held' | 'lost' | 'start' | 'wrong' | 'buy';
export const EFFECTS: Record<Effect, number[]> = {
  tap: [require('../assets/sounds/tap.m4a')], boing: [require('../assets/sounds/boing1.m4a'), require('../assets/sounds/boing2.m4a'), require('../assets/sounds/boing3.m4a')],
  gold: [require('../assets/sounds/gold.m4a')], close: [require('../assets/sounds/close.m4a')], spill: [require('../assets/sounds/spill1.m4a'), require('../assets/sounds/spill2.m4a')],
  gas: [require('../assets/sounds/gas.m4a')], hop: [require('../assets/sounds/hop.m4a')], gulp: [require('../assets/sounds/gulp.m4a')], burp: [require('../assets/sounds/burp1.m4a'), require('../assets/sounds/burp2.m4a')],
  coins: [require('../assets/sounds/coins.m4a')], place: [require('../assets/sounds/place.m4a')], held: [require('../assets/sounds/held.m4a')], lost: [require('../assets/sounds/lost.m4a')],
  start: [require('../assets/sounds/start.m4a')], wrong: [require('../assets/sounds/wrong.m4a')], buy: [require('../assets/sounds/buy.m4a')],
};
