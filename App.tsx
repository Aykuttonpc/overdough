import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, AppState, BackHandler, Easing, Platform, Pressable, StyleSheet, useWindowDimensions, View, type GestureResponderEvent } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badges, Dots, Near } from './src/Badges';
import { BADGES, giftOf, nag, noted, prizeOf, WANTS } from './src/badges';
import { newBlob } from './src/blob';
import { CARD, claim, gotOn, onCard, stamped, stepOf, waiting, wantOf, type Badge } from './src/climb';
import { dayOf } from './src/days';
import { buzz, NATIVE } from './src/feel';
import { freeTry } from './src/deal';
import { GOODS, grant, hasGood, lend, SACKS, untried } from './src/goods';
import { Offer } from './src/Offer';
import { usesBite, canGrow, collect, costOf, EATS, fed, grow, HOURS, isDone, isFull, newJar, newLook, newSave, placeIn, PLACES, plan, prod, readSave, risen, short, topOf, weight, type Save } from './src/grow';
import { useKeep } from './src/keep';
import { askNudges, setNudges } from './src/remind';
import { newRound, poke, score, SPILLS, step, times, type Round } from './src/round';
import { COLORS, Eaten, Looks, Page, Shop } from './src/Screens';
import { play, playStep } from './src/sound';
import { StageView } from './src/stage';
import { AQUA, Bits, Btn, Dot, Fat, Float, Icon, INK, Pill, PINK, Pop, Rise, T, WHITE, YELL, FONT } from './src/ui';
import { useTill } from './src/useTill';
import { brag, More, ShareMark } from './src/More';
import { goodMoment } from './src/review';

type Phase = 'load' | 'home' | 'feed' | 'end' | 'looks' | 'eaten' | 'badges' | 'shop';
type Word = { id: number; text: string; x: number; y: number; size: number; color: string };
type End = { held: boolean; points: number; flour: number; best: boolean; streak: number; gift: number };
type News = { title: string; line: string; big: boolean };
const FONTS: Record<string, number> = Platform.OS === 'web' ? { LilitaOne_400Regular: require('@expo-google-fonts/lilita-one/400Regular/LilitaOne_400Regular.ttf') } : {};

export default function App() {
  return <SafeAreaProvider><StatusBar style="light" /><Game /></SafeAreaProvider>;
}
function Game() {
  const [font] = useFonts(FONTS), win = useWindowDimensions(), edge = useSafeAreaInsets(), width = Math.min(win.width, 480), height = win.height, left = (win.width - width) / 2;
  const [phase, setPhase] = useState<Phase>('load'), at = useRef<Phase>('load'), from = useRef<Phase>('home');
  const [words, setWords] = useState<Word[]>([]), [end, setEnd] = useState<End | null>(null), [news, setNews] = useState<News | null>(null), [won, setWon] = useState(''), [lent, setLent] = useState<string | null>(null), [, tick] = useState(0);
  const blob = useMemo(newBlob, []), round = useRef<Round | null>(null), eating = useRef(false), freeze = useRef(0), ids = useRef(0), roll = useRef(new Animated.Value(0)).current, busy = useRef(false);
  const { save, now, keep, sure, ready, sound, flipSound } = useKeep<Save>(newSave, readSave, () => go('home'));
  const till = useTill(ready, async (sku, asked, id) => {
    const next = grant(now.current, sku, id);
    if (next !== now.current) keep(asked ? lend(next, sku) : next);
    await sure();
    if (asked) { play('buy'); buzz('good'); const sack = SACKS.find((g) => g.sku === sku); setWon(sack ? `${sack.bites} free bites` : GOODS.find((g) => g.sku === sku)?.name ?? ''); }
  });
  const go = (p: Phase) => { at.current = p; setPhase(p); };
  const redraw = () => tick((n) => n + 1);
  const say = (text: string, x: number, y: number, size = 26, color = WHITE) => { const id = ++ids.current; setWords((w) => [...w.slice(-5), { id, text, x, y, size, color }]); setTimeout(() => setWords((w) => w.filter((v) => v.id !== id)), 850); };

  const worn = lent && (phase === 'feed' || phase === 'end') ? lend(save, lent) : save;
  // Where the dough sits and how big it is; it grows through a place, then the next place is seen from further away.
  const top = edge.top, foot = edge.bottom + 246, place = placeIn(save), inside = save.level - place * 6;
  const head = save.feeds ? 178 : 128;
  const cx = width / 2, feeding = phase === 'feed' || phase === 'end', homeY = top + head + (height - foot - top - head) * 0.5, feedY = top + 96 + (height - edge.bottom - top - 96) * 0.47;
  const room = Math.min(width * 0.36, (height - foot - top - head) * 0.46), size = phase === 'end' ? Math.min(width * 0.34, height * 0.14) : feeding ? Math.min(width * 0.4, height * 0.27) : room * (0.62 + 0.38 * Math.min(1, inside / 6));
  const cy = phase === 'end' ? top + 92 + size : feeding ? feedY : homeY;
  if (ready) { blob.size(width, height, cx, cy); blob.dress(worn.skin, worn.face); if (!eating.current) { blob.build(place); blob.grow(size, phase === 'load'); } blob.feeding(phase === 'feed'); blob.offer(isDone(save) || feeding || eating.current ? -1 : save.level, width - 56, homeY + room * 0.72, 84); }

  /** A drop of batter covers the screen and runs off again. */
  const cut = (run: () => void) => {
    if (busy.current) return;
    busy.current = true;
    const move = (toValue: number, easing: (n: number) => number) => Animated.timing(roll, { toValue, duration: 180, easing, useNativeDriver: NATIVE });
    move(1, Easing.in(Easing.quad)).start(() => { run(); requestAnimationFrame(() => { busy.current = false; move(2, Easing.out(Easing.quad)).start(({ finished }) => { if (finished) roll.setValue(0); }); }); });
  };
  const open = (p: Phase) => { if (eating.current) return; play('tap'); from.current = at.current; cut(() => go(p)); };
  const close = () => { play('tap'); const to = at.current === 'shop' && from.current !== 'shop' && from.current !== 'feed' && from.current !== 'end' ? from.current : 'home'; from.current = 'home'; cut(() => { round.current = null; go(to); }); };

  function feed(sku: string | null = null) { if (sku) keep({ ...now.current, tried: [...now.current.tried, sku] }); setLent(sku); round.current = newRound(now.current.feeds === 0); freeze.current = 0; setEnd(null); setWords([]); go('feed'); }
  const enter = () => { if (eating.current) return; play('start'); cut(() => feed()); };
  const tryOut = (sku: string) => { play('start'); cut(() => feed(sku)); };
  const over = (r: Round, held: boolean) => {
    const points = score(r), f = fed(now.current, points), n = noted(f.save, r, dayOf(new Date()));
    keep(n.save); play(held ? 'held' : 'lost'); buzz(held ? 'good' : 'bad');
    if (held) blob.cheer(30);
    setEnd({ held, points, flour: f.flour, best: f.best, streak: r.best, gift: n.gift }); if (n.gift) setTimeout(() => play('gold'), 500); go('end');
    if (held && f.best) goodMoment(() => at.current === 'end' && round.current === r);
  };
  const frame = (dt: number) => {
    const r = round.current;
    if (r && at.current === 'feed' && !busy.current) {
      if (freeze.current > 0) freeze.current -= dt;
      else {
        const was = Math.floor(r.t * 5);
        for (const n of step(r, dt, Math.random)) {
          if (n.is === 'spill') { const [x, y] = blob.where(n.lump.slot); blob.spilled(n.lump.slot, false); play('spill'); buzz('heavy'); say('SPILL!', x, y, 30, '#FF9DBF'); freeze.current = 0.08; }
          else if (n.is === 'end') { over(r, n.held); return; }
        }
        if (Math.floor(r.t * 5) !== was) redraw();
      }
    }
    blob.frame(dt, at.current === 'feed' ? r : null, gulped);
  };
  const touch = (e: GestureResponderEvent) => {
    for (const t of e.nativeEvent.changedTouches) {
      const x = t.pageX - left, y = t.pageY, r = round.current;
      if (at.current === 'home') {
        if (Math.hypot(x - cx, y - cy) > blob.radius() * 1.15 || eating.current) continue;
        blob.poke(x, y); buzz('light');
        const p = prod(now.current); keep(p.save);
        if (p.burp) { play('burp'); say(`+${short(p.burp)} BURP`, cx, cy - blob.radius(), 26, YELL); } else play('boing', 0.8);
      } else if (r && at.current === 'feed' && !r.over) {
        const slot = blob.hit(r, x, y); if (slot < 0) continue;
        const streak = r.streak, p = poke(r, slot); if (!p) continue;
        const [px, py] = blob.where(slot);
        if (p.gas) { blob.spilled(slot, true); play('gas'); buzz('bad'); say('THAT WAS GAS', px, py, 24, '#D9B3FF'); freeze.current = 0.08; if (p.end) { over(r, false); return; } }
        else {
          blob.popped(slot, p.lump.kind, p.close); buzz(p.lump.kind === 'gold' ? 'good' : 'light'); playStep(streak % 10 > 7 ? 7 : streak % 10);
          if (p.lump.kind === 'gold') { play('gold'); say(`+${p.points}`, px, py, 34, YELL); } else if (p.close) { play('close'); say('JUST IN TIME!', px, py, 24, '#7DF9FF'); } else say(`+${p.points}`, px, py, 22);
          if (times(r.streak) > times(streak)) say(`x${times(r.streak)}!`, cx, cy, 60, YELL);
        }
        redraw();
      }
    }
  };
  const eat = () => {
    if (eating.current || !canGrow(now.current)) return;
    eating.current = true; play('hop'); buzz('light'); blob.eat(); redraw();
  };
  const gulped = () => {
    const was = now.current, s = grow(was), level = s.level, moved = placeIn(s) !== placeIn(was), look = newLook(level), done = isDone(s);
    const finish = () => { eating.current = false; keep(s); };
    play('gulp'); buzz('heavy'); say(`${EATS[was.level].toUpperCase()}: EATEN`, cx, cy - blob.radius() - 6, 26, YELL);
    if (moved || done) setTimeout(() => { play('place'); buzz('good'); setNews({ big: true, title: PLACES[placeIn(was)].lost, line: done ? 'Everything here is eaten.' : `Next: ${PLACES[placeIn(s)].name}` }); finish(); blob.cheer(30); }, 550);
    else { finish(); if (look) setTimeout(() => { play('gold'); setNews({ big: false, title: `New look: ${look.name}`, line: 'Try it in Looks' }); }, 500); }
  };
  const pick = () => { const s = now.current, n = risen(s, Date.now()); if (n < 1) { play('wrong', 0.5); return; } keep(collect(s, Date.now())); play('coins'); buzz('good'); say(`+${short(n)}`, 76, homeY + room * 0.5, 34, YELL); };
  const take = (b: Badge<Save>) => { const was = now.current, s = claim(was, b); if (s === was) { play('wrong', 0.4); return; } keep({ ...s, flour: s.flour + prizeOf(was, stepOf(was, b).tier) }); play('gold'); buzz('good'); };
  const jar = () => { play('place'); buzz('good'); cut(() => { keep(newJar(now.current, Date.now())); setNews({ big: true, title: `Jar ${now.current.jars + 1}`, line: '10% more flour, for good' }); }); };

  useEffect(() => {
    if (!ready) return;
    const tell = () => { setNudges(plan(now.current, new Date(), (i, at) => nag(now.current, i, at))).catch(() => {}); };
    tell();
    const sub = AppState.addEventListener('change', (s) => { if (s !== 'active') tell(); });
    return () => sub.remove();
  }, [ready, save.nudge, save.since, save.feeds]);
  useEffect(() => { if (phase !== 'home') return; const id = setInterval(redraw, 1000); return () => clearInterval(id); }, [phase]);
  useEffect(() => { if (!news || news.big) return; const id = setTimeout(() => setNews(null), 2000); return () => clearTimeout(id); }, [news]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (news) { setNews(null); return true; } if (at.current === 'home' || at.current === 'load') return false; close(); return true; });
    return () => sub.remove();
  });
  if (Platform.OS === 'web') Object.assign((globalThis as any).__dough ??= {}, { now, keep, go, at, round, blob });
  if (!ready || (!font && Platform.OS === 'web')) return <View style={{ flex: 1, backgroundColor: '#7A4EAB' }} />;

  const deal = phase !== 'end' ? undefined : GOODS.find((g) => g.sku === (lent ? (hasGood(save, g) ? '' : lent) : freeTry(save.feeds, untried(save))));
  const box = { top, bottom: edge.bottom }, r = round.current, up = risen(save, Date.now()), full = isFull(save, Date.now()), can = canGrow(save), done = isDone(save), cost = done ? 0 : costOf(save.level);
  const day = dayOf(new Date()), want = wantOf(WANTS, day), won7 = stamped(save.today, day), ripe = waiting(save, BADGES);
  const flour = <Pill color={WHITE}><Icon is="flour" size={24} /><T size={20}>{short(save.flour)}</T></Pill>, wear = (part: Partial<Save>) => { play('boing'); buzz('light'); keep({ ...now.current, ...part }); };
  return (
    <View style={{ flex: 1, backgroundColor: INK, alignItems: 'center' }}>
      <View style={{ width, flex: 1, overflow: 'hidden' }}>
        <StageView stage={blob.stage} onFrame={frame} />
        <View accessibilityLabel="The dough" style={StyleSheet.absoluteFill} onStartShouldSetResponder={() => true} onResponderStart={touch} />
        {phase === 'home' && (
          <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { paddingTop: top + 8, paddingBottom: edge.bottom + 14, paddingHorizontal: 14, justifyContent: 'space-between' }]}>
            <View pointerEvents="box-none">
              <View pointerEvents="box-none" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><View style={{ flexDirection: 'row', gap: 8 }}><Dot is={sound ? 'sound' : 'mute'} label="Sound" onPress={flipSound} /><More font={{ fontFamily: FONT }} look={{ width: 44, height: 44, borderRadius: 22, borderWidth: 4, borderColor: INK, backgroundColor: PINK }} onTap={() => play('tap')} /></View><Pill color={AQUA}><T size={18}>{save.jars ? `Jar ${save.jars + 1}: ${PLACES[place].name}` : PLACES[place].name}</T></Pill>{flour}</View>
              <View pointerEvents="none" style={{ alignItems: 'center', marginTop: 4 }}><Fat size={38}>OVERDOUGH</Fat><Fat size={19}>{weight(save.level)}</Fat></View>
              {save.feeds > 0 && <View pointerEvents="none" accessible accessibilityLabel={won7 ? 'Craving done for today' : `${want.text}, ${gotOn(save.today, day)} of ${want.need}`} style={{ height: 46, marginTop: 4, borderRadius: 18, borderWidth: 4, borderColor: INK, backgroundColor: WHITE, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, gap: 8 }}>
                <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${won7 ? 100 : (gotOn(save.today, day) / want.need) * 100}%`, backgroundColor: won7 ? AQUA : '#FFD3E6' }} />
                <View style={{ flex: 1 }}><T size={16} style={{ textAlign: 'left' }}>{won7 ? 'Craving done. A new one tomorrow.' : want.text}</T><T size={12} style={{ textAlign: 'left' }}>{won7 ? `${onCard(save.today)} of ${CARD} stamps` : `${gotOn(save.today, day)}/${want.need}, prize +${short(giftOf(save, save.today.stamps + 1))} flour`}</T></View>
                <Dots n={onCard(save.today)} full={won7} />
              </View>}
            </View>
            <View pointerEvents="box-none" style={{ gap: 14 }}>
              <View pointerEvents="box-none" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <Rise by={full ? 0.08 : 0}><Pressable accessibilityRole="button" accessibilityLabel={`Collect ${up} flour`} onPress={pick} style={{ width: 118, height: 52, borderRadius: 18, borderWidth: 4, borderColor: INK, backgroundColor: WHITE, overflow: 'hidden', justifyContent: 'center' }}>
                  <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.min(100, Math.max(4, ((Date.now() - save.since) / (HOURS * 36e5)) * 100))}%`, backgroundColor: full ? PINK : YELL }} />
                  <T size={17}>{full ? `FULL! +${short(up)}` : up ? `Collect +${short(up)}` : 'Rising...'}</T>
                </Pressable></Rise>
                {save.nudge === 'new' && save.feeds > 2 && <Pressable accessibilityRole="button" accessibilityLabel="Tell me when the dough is full" onPress={() => { play('tap'); askNudges().then((ok) => keep({ ...now.current, nudge: ok ? 'on' : 'off' })).catch(() => keep({ ...now.current, nudge: 'off' })); }} style={{ width: 52, height: 52, marginRight: 86, borderRadius: 26, borderWidth: 4, borderColor: INK, backgroundColor: '#FFC3DD', alignItems: 'center', justifyContent: 'center' }}><Icon is="bell" size={28} /></Pressable>}
              </View>
              {done ? <Rise><Btn label="Start a new jar" h={62} color={AQUA} onPress={jar}><T size={24}>NEW JAR, +10% FLOUR</T></Btn></Rise>
                : <Rise by={can ? 0.035 : 0} ms={360}><Btn label={`Eat the ${EATS[save.level]} for ${usesBite(save) ? 'a free bite' : `${cost} flour`}`} h={62} color={can ? AQUA : '#CDBDF0'} onPress={() => (can ? eat() : (play('wrong', 0.6), buzz('light')))}><T size={24} style={{ flexShrink: 1 }}>{`EAT ${EATS[save.level].toUpperCase()}`}</T>{usesBite(save) ? <T size={18}>{save.bites === 1 ? 'FREE' : `${save.bites} FREE`}</T> : <><Icon is="flour" size={26} /><T size={24} color={can ? INK : '#6A4AA8'}>{short(cost)}</T></>}</Btn></Rise>}
              <Rise by={can ? 0 : 0.03} ms={420}><Btn label="Feed it" h={70} color={PINK} onPress={enter}><T size={36} color={WHITE}>FEED IT</T></Btn></Rise>
              <View style={{ flexDirection: 'row', gap: 10 }}>{(['looks', 'eaten', 'badges', 'shop'] as const).map((x) => <Btn key={x} label={x[0].toUpperCase() + x.slice(1)} h={54} color={done && !save.packs.includes('moon') && x === 'shop' ? YELL : WHITE} style={{ flex: 1 }} onPress={() => open(x)}><View style={{ alignItems: 'center' }}><Icon is={x} size={26} /><T size={13}>{x[0].toUpperCase() + x.slice(1)}</T></View>{x === 'badges' && ripe > 0 && <View style={{ position: 'absolute', right: -2, top: -10, minWidth: 24, height: 24, borderRadius: 12, borderWidth: 3, borderColor: INK, backgroundColor: PINK, alignItems: 'center', justifyContent: 'center' }}><T size={13} color={WHITE}>{`${ripe}`}</T></View>}</Btn>)}</View>
            </View>
          </View>
        )}
        {feeding && r && (
          <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { paddingTop: top + 8, paddingHorizontal: 14 }]}>
            <View pointerEvents="box-none" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <Dot is="back" label="Quit" onPress={close} />
              <View style={{ flex: 1, height: 26, borderRadius: 13, borderWidth: 4, borderColor: INK, backgroundColor: WHITE, overflow: 'hidden' }}><View style={{ height: '100%', width: `${Math.min(100, (r.t / r.long) * 100)}%`, backgroundColor: AQUA }} /></View>
              <View style={{ minWidth: 74, alignItems: 'flex-end' }}><Fat size={26}>{`${r.points}`}</Fat></View>
            </View>
            <View pointerEvents="none" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 40, marginTop: 2 }}>
              <View accessible accessibilityLabel={`${SPILLS - r.spills} spills left`} style={{ flexDirection: 'row' }}>{Array.from({ length: SPILLS }, (_, i) => <Icon key={i} is={i < SPILLS - r.spills ? 'drop' : 'gone'} size={30} />)}</View>
              {times(r.streak) > 1 && <Pop key={times(r.streak)}><Pill h={34} color={YELL}><T size={20}>{`x${times(r.streak)}`}</T></Pill></Pop>}
            </View>
            {phase === 'feed' && r.t < 3.5 && <Pop tilt={-3} style={{ alignItems: 'center', marginTop: 10 }}><Fat size={30}>{r.first ? 'POKE THE LUMPS!' : save.feeds < 4 ? 'SKIP THE PURPLE GAS' : 'HOLD IT IN!'}</Fat></Pop>}
          </View>
        )}
        {words.map((w) => <Float key={w.id} x={Math.max(96, Math.min(width - 96, w.x))} y={w.y}><Fat size={w.size} color={w.color}>{w.text}</Fat></Float>)}
        {phase === 'end' && end && (
          <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'flex-end', paddingBottom: edge.bottom + 18, paddingHorizontal: 16 }]}>
            <Pop tilt={-3}><Fat size={end.held ? 44 : 33} color={end.held ? YELL : '#FF9DBF'}>{end.held ? 'IT HELD!' : 'DOUGH EVERYWHERE'}</Fat></Pop>
            <Pop wait={80} style={{ width: '100%' }}><View style={{ borderRadius: 28, borderWidth: 4, borderColor: INK, backgroundColor: WHITE, padding: 12, gap: 6, marginVertical: 10 }}>
              <T size={18}>{end.best ? `New record: ${end.points}` : save.best > end.points && save.best - end.points < save.best * 0.15 ? `${save.best - end.points} short of your record` : `${end.points} points, best row ${end.streak}`}</T>
              <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 }}><Icon is="flour" size={40} /><T size={40} color={PINK}>{`+${short(end.flour)}`}</T></View>
              {!done && <View style={{ height: 30, borderRadius: 15, borderWidth: 4, borderColor: INK, backgroundColor: '#E3D4FF', overflow: 'hidden', justifyContent: 'center' }}><View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.min(100, (save.flour / cost) * 100)}%`, backgroundColor: can ? AQUA : YELL }} /><T size={15}>{can ? `${EATS[save.level]} is ready to eat` : `${short(cost - save.flour)} to ${EATS[save.level]}`}</T></View>}
              {end.gift > 0 ? <T size={16} color="#0B6B45">{`${onCard(save.today) === CARD ? 'Card full!' : 'Craving done!'} +${short(end.gift)} flour, stamp ${onCard(save.today)}/${CARD}`}</T> : !won7 && <T size={15}>{`Today: ${gotOn(save.today, day)}/${want.need} ${want.short}`}</T>}
              {deal ? <Offer good={deal} keep={!!lent} till={till} onTry={() => tryOut(deal.sku)} /> : <Near save={save} onPress={() => open('badges')} />}
            </View></Pop>
            <View style={{ flexDirection: 'row', gap: 12, width: '100%' }}>
              <Btn label="Home" h={66} color={can || done ? PINK : WHITE} style={{ flex: can ? 1.3 : 1 }} onPress={close}><T size={can ? 22 : 24} color={can || done ? WHITE : INK}>{can ? 'GROW IT' : 'HOME'}</T></Btn>
              <Btn label="Share" h={66} color={YELL} style={{ width: 60 }} onPress={() => { play('tap'); brag(`🍞 My dough scored ${short(end.points)} in Overdough and it is still growing. Beat that.`); }}><ShareMark /></Btn>
              <Btn label="Again" h={66} color={can || done ? WHITE : PINK} style={{ flex: can ? 1 : 1.5 }} onPress={enter}><T size={can ? 22 : 26} color={can || done ? INK : WHITE}>AGAIN</T></Btn>
            </View>
          </View>
        )}
        {phase === 'looks' && <Page title="LOOKS" color={COLORS.looks} {...box} onClose={close}><Looks save={save} width={width} onFace={(face) => wear({ face })} onSkin={(skin) => wear({ skin })} onShop={() => open('shop')} /></Page>}
        {phase === 'badges' && <Page title="BADGES" color={COLORS.badges} right={flour} {...box} onClose={close}><Badges save={save} onTake={take} /></Page>}
        {phase === 'eaten' && <Page title={`EATEN ${save.seen}/${topOf(save)}`} color={COLORS.eaten} {...box} onClose={close}><Eaten save={save} width={width} onShop={() => open('shop')} /></Page>}
        {phase === 'shop' && <Page title="SHOP" color={COLORS.shop} {...box} onClose={close}><Shop save={save} till={till} /></Page>}
        {news && phase === 'home' && (news.big
          ? <Pressable accessibilityRole="button" accessibilityLabel="Continue" onPress={() => setNews(null)} style={[StyleSheet.absoluteFill, s.veil]}><Bits /><Pop tilt={-2} style={{ width: '88%' }}><View style={s.card}><T size={30} lines={2}>{news.title}</T><T size={20} color={PINK} style={{ marginTop: 8 }}>{news.line}</T>{done && !save.packs.includes('moon') && <T size={16} lines={2} style={{ marginTop: 8 }}>Start a new jar, or go to the moon in the shop</T>}</View></Pop></Pressable>
          : <View pointerEvents="none" style={{ position: 'absolute', left: 20, right: 20, top: top + head, alignItems: 'center' }}><Pop tilt={-2}><View style={[s.card, { paddingVertical: 10 }]}><T size={22}>{news.title}</T><T size={15} color={PINK}>{news.line}</T></View></Pop></View>)}
        {phase === 'end' && !!end?.gift && <Bits />}
        {!!won && <Pressable accessibilityRole="button" accessibilityLabel="Continue" onPress={() => setWon('')} style={[StyleSheet.absoluteFill, s.veil]}><Bits /><Pop tilt={-3} style={{ width: '88%' }}><View style={s.card}><T size={32}>{won}</T><T size={20} color={PINK}>{won.endsWith('bites') ? 'are waiting on your eat button' : 'is yours forever'}</T></View></Pop></Pressable>}
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -width * 0.3, top: -height * 0.2, width: width * 1.6, height: height * 1.4, borderRadius: width * 0.5, backgroundColor: '#FFCB57', borderWidth: 14, borderColor: '#F29A2E', transform: [{ translateY: roll.interpolate({ inputRange: [0, 1, 2], outputRange: [-height * 1.5, 0, height * 1.5] }) }] }} />
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  veil: { backgroundColor: 'rgba(43,22,69,0.72)', alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: 30, borderWidth: 5, borderColor: INK, backgroundColor: WHITE, padding: 22, alignItems: 'center' },
});
