import { type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { BADGES, prizeOf } from './badges';
import { CARD, closest, stepOf, waiting, type Badge } from './climb';
import { short, type Save } from './grow';
import { SNACKS } from './snacks';
import { AQUA, Art, Dough, Icon, INK, PINK, Pop, Rise, T, WHITE, YELL } from './ui';

const METAL = ['#E9DEFF', '#E79A5B', '#D5DEEA', '#FFD83B'];
const PICS: Record<string, ReactNode> = {
  lumps: <Icon is="drop" size={30} />, golds: <Icon is="flour" size={30} />, closes: <Art marks={SNACKS[16]} size={30} />, holds: <Art marks={SNACKS[5]} size={30} />, row: <Icon is="looks" size={30} />,
  best: <Dough face="silly" skin="plain" size={32} />, seen: <Icon is="eaten" size={30} />, jars: <Art marks={SNACKS[2]} size={30} />, days: <Icon is="bell" size={30} />,
};
/** The stamp card, small enough for the home screen. */
export const Dots = ({ n, full }: { n: number; full: boolean }) => <View style={{ flexDirection: 'row', gap: 2 }}>{Array.from({ length: CARD }, (_, i) => <View key={i} style={{ width: i === CARD - 1 ? 18 : 12, height: i === CARD - 1 ? 18 : 12, alignSelf: 'center', borderRadius: 9, borderWidth: 3, borderColor: INK, backgroundColor: i < n ? (full ? YELL : PINK) : WHITE }} />)}</View>;

function Bar({ part, text, h = 20, color = YELL }: { part: number; text: string; h?: number; color?: string }) {
  return <View style={{ height: h, borderRadius: h, borderWidth: 3, borderColor: INK, backgroundColor: '#E3D4FF', overflow: 'hidden', justifyContent: 'center' }}><View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${part * 100}%`, backgroundColor: color }} /><T size={h * 0.58}>{text}</T></View>;
}
export function Badges({ save, onTake }: { save: Save; onTake: (b: Badge<Save>) => void }) {
  return (
    <View style={{ flex: 1, gap: 6, paddingTop: 4 }}>
      {BADGES.map((b, i) => {
        const n = stepOf(save, b);
        return (
          <Pop key={b.id} wait={i * 30} style={{ flex: 1, maxHeight: 86 }}><Pressable accessibilityRole="button" accessibilityLabel={`${b.name}, ${b.what(n.need)}, ${n.all ? 'finished' : n.ready ? 'collect' : `${n.have} of ${n.need}`}`} onPress={() => onTake(b)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, borderRadius: 18, borderWidth: 4, borderColor: INK, backgroundColor: n.ready ? YELL : WHITE }}>
            <View style={{ width: 46, height: 46, borderRadius: 23, borderWidth: 4, borderColor: INK, backgroundColor: METAL[n.tier], alignItems: 'center', justifyContent: 'center' }}>{PICS[b.id]}</View>
            <View style={{ flex: 1, gap: 2 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><T size={16} style={{ flexShrink: 1 }}>{b.name}</T>{b.at.map((_, j) => <View key={j} style={{ width: 11, height: 11, borderRadius: 6, borderWidth: 2, borderColor: INK, backgroundColor: j < n.tier ? METAL[j + 1] : '#FFFFFF' }} />)}</View><Bar part={n.part} text={n.all ? 'All three collected' : n.ready ? b.what(n.need) : `${b.what(n.need)}: ${n.have}`} color={n.all ? AQUA : n.ready ? PINK : '#B9A2FF'} /></View>
            <View style={{ width: 74, alignItems: 'center' }}>{n.all ? <T size={15} color="#0B6B45">DONE</T> : n.ready ? <Rise by={0.1} ms={300}><View style={{ borderRadius: 14, borderWidth: 3, borderColor: INK, backgroundColor: PINK, paddingHorizontal: 8, paddingVertical: 3 }}><T size={15} color={WHITE}>{`+${short(prizeOf(save, n.tier))}`}</T></View></Rise> : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}><Icon is="flour" size={18} /><T size={14}>{`+${short(prizeOf(save, n.tier))}`}</T></View>}</View>
          </Pressable></Pop>
        );
      })}
    </View>
  );
}
/** After a round: a badge to collect, or the one that is nearest. */
export function Near({ save, onPress }: { save: Save; onPress: () => void }) {
  const ready = waiting(save, BADGES), near = closest(save, BADGES);
  if (!ready && !near) return null;
  return <Pressable accessibilityRole="button" accessibilityLabel="Badges" onPress={onPress}>{ready ? <Bar h={30} part={1} color={YELL} text={ready > 1 ? `${ready} badges to collect` : 'A badge to collect'} /> : near && <Bar h={26} part={near.step.part} color="#B9A2FF" text={`${near.badge.name}: ${near.step.have}/${near.step.need}`} />}</Pressable>;
}
