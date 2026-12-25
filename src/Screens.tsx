import { useEffect, useState, type ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GOODS, hasGood, SACKS, sellsSacks, SITE } from './goods';
import { hasLook, PLACES, type Save } from './grow';
import { FACES, FLOURS, type Look } from './looks';
import { SNACKS } from './snacks';
import { AQUA, Art, Btn, Dot, Dough, Fat, Icon, INK, PINK, Pop, Rise, T, VIOLET, WHITE, YELL } from './ui';
import type { Till } from './useTill';

export function Page({ title, color, top, bottom, right, onClose, children }: { title: string; color: string; top: number; bottom: number; right?: ReactNode; onClose: () => void; children: ReactNode }) {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: color, paddingTop: top + 8, paddingBottom: bottom + 10, paddingHorizontal: 12 }]}>
      <View style={{ height: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Dot is="back" label="Back" onPress={onClose} /><View style={{ flex: 1, alignItems: 'center' }}><Fat size={30}>{title}</Fat></View><View style={{ minWidth: 44, alignItems: 'flex-end' }}>{right}</View></View>
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}
export function Looks({ save, width, onFace, onSkin, onShop }: { save: Save; width: number; onFace: (id: string) => void; onSkin: (id: string) => void; onShop: () => void }) {
  const [tab, setTab] = useState<'face' | 'skin'>('face'), list: Look[] = tab === 'face' ? FACES : FLOURS, on = tab === 'face' ? save.face : save.skin, cell = (width - 24 - 24) / 4;
  return (
    <View style={{ flex: 1, justifyContent: 'space-between' }}>
      <View style={{ flex: 1, minHeight: 90, alignItems: 'center', justifyContent: 'center' }}><Rise by={0.05} ms={700}><Dough face={save.face} skin={save.skin} size={useWindowDimensions().height > 740 ? 210 : 128} /></Rise></View>
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>{(['face', 'skin'] as const).map((x) => <Btn key={x} label={x === 'face' ? 'Faces' : 'Flours'} h={46} size={20} color={tab === x ? YELL : WHITE} style={{ flex: 1 }} onPress={() => setTab(x)} />)}</View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {list.map((x) => {
          const mine = hasLook(save, x), wear = x.id === on;
          return (
            <Pressable key={x.id} accessibilityRole="button" accessibilityLabel={`${x.name}${mine ? (wear ? ', on' : '') : x.pack ? ', in the shop' : `, after ${x.at} snacks`}`} onPress={() => (mine ? (tab === 'face' ? onFace : onSkin)(x.id) : x.pack ? onShop() : undefined)} style={{ width: cell, height: cell * 1.12, borderRadius: 18, borderWidth: 4, borderColor: INK, backgroundColor: wear ? YELL : mine ? WHITE : '#E3D4FF', alignItems: 'center', justifyContent: 'center' }}>
              <Dough face={tab === 'face' ? x.id : save.face} skin={tab === 'skin' ? x.id : save.skin} size={cell * 0.62} blank={tab === 'skin'} />
              <T size={13} style={{ paddingHorizontal: 3, marginTop: 1 }}>{mine || x.pack ? x.name : `${x.at} snacks`}</T>
              {!mine && <View style={{ position: 'absolute', right: 2, top: 2 }}><Icon is="lock" size={22} /></View>}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
export function Eaten({ save, width, onShop }: { save: Save; width: number; onShop: () => void }) {
  const cell = (width - 24 - 20 - 25) / 6, open = save.packs.includes('moon');
  return (
    <View style={{ flex: 1, justifyContent: 'space-between' }}>
      {PLACES.map((pl, i) => {
        const shut = i > 4 && !open;
        return (
          <Pressable key={pl.name} disabled={!shut} accessibilityRole={shut ? 'button' : 'text'} accessibilityLabel={shut ? `${pl.name}, in the shop` : pl.name} onPress={onShop} style={{ borderRadius: 16, borderWidth: 4, borderColor: INK, backgroundColor: ['#FF8FC7', '#8DE0FF', '#FFD662', '#C6AFFF', '#7BE8A8', '#FFC085', '#7FAEFF', '#7D6BD6'][i], paddingHorizontal: 6, paddingBottom: 3 }}>
            <T size={13} style={{ textAlign: 'left', marginLeft: 4 }}>{`${pl.name}  ${Math.max(0, Math.min(6, save.seen - i * 6))}/6`}</T>
            <View style={{ flexDirection: 'row', gap: 5 }}>{pl.eats.map((name, j) => { const got = save.seen > i * 6 + j; return <View key={name} accessible accessibilityLabel={got ? name : 'Not eaten yet'} style={{ width: cell, alignItems: 'center' }}><Art marks={SNACKS[i * 6 + j]} size={Math.min(cell, 40)} flat={got ? undefined : 'rgba(43,22,69,0.35)'} /></View>; })}</View>
            {shut && <View style={{ position: 'absolute', right: 5, top: 1, flexDirection: 'row' }}><Icon is="lock" size={20} /></View>}
          </Pressable>
        );
      })}
    </View>
  );
}
const PICS: Record<string, ReactNode> = {
  all_you_can_eat: <Dough face="rich" skin="rainbow" size={84} />, to_the_moon: <Art marks={SNACKS[44]} size={80} />, weird_flours: <Dough face="silly" skin="galaxy" size={84} />, dough_moods: <Dough face="spy" skin="berry" size={84} />,
};
export function Shop({ save, till }: { save: Save; till: Till }) {
  const off = till.off(GOODS[0], GOODS.slice(1).filter((g) => !hasGood(save, g))), sacks = sellsSacks(save), more = till.off({ sku: SACKS[1].sku, usd: SACKS[1].usd }, [SACKS[0], SACKS[0], SACKS[0]]);
  useEffect(() => { till.look(); }, []);
  const links: [string, () => void][] = [[till.busy === 'restore' ? 'Restoring...' : 'Restore purchases', till.bringBack], ['Privacy', () => { Linking.openURL(`${SITE}privacy.html`).catch(() => {}); }], ['Support', () => { Linking.openURL(SITE).catch(() => {}); }]];
  return (
    <View style={{ flex: 1, justifyContent: 'space-evenly' }}>
      {GOODS.map((g, i) => (
        <Pop key={g.sku} wait={i * 60}><View style={{ flexDirection: 'row', alignItems: 'center', height: sacks ? 96 : 112, borderRadius: 26, borderWidth: 4, borderColor: INK, backgroundColor: [YELL, '#BBD0FF', '#A9F5C9', '#FFC3DD'][i], padding: 8, gap: 8 }}>
          <View style={{ width: 88, alignItems: 'center' }}>{PICS[g.sku]}</View>
          <View style={{ flex: 1 }}><T size={21}>{g.name}</T><T size={14} style={{ marginBottom: 4 }}>{g.line}</T>
            {hasGood(save, g) ? <T size={18} color="#0B6B45" style={{ marginTop: 8 }}>Yours forever</T> : <Btn label={till.busy === g.sku ? '...' : till.price(g.sku, g.usd)} color={PINK} text={WHITE} size={20} h={40} style={{ marginRight: 6 }} off={!!till.busy} onPress={() => till.pay(g.sku)} />}
          </View>
          {i === 0 && off > 0 && !hasGood(save, g) && <View style={{ position: 'absolute', left: 0, top: -9, transform: [{ rotate: '-7deg' }], backgroundColor: PINK, borderRadius: 12, borderWidth: 3, borderColor: INK, paddingHorizontal: 8 }}><T size={14} color={WHITE}>{`SAVE ${off}%`}</T></View>}
        </View></Pop>
      ))}
      {sacks && <Pop wait={240} style={{ flexDirection: 'row', gap: 10 }}>{SACKS.map((g, i) => (
        <View key={g.sku} style={{ flex: 1, height: 100, borderRadius: 26, borderWidth: 4, borderColor: INK, backgroundColor: AQUA, paddingHorizontal: 10, paddingVertical: 6, justifyContent: 'space-between' }}>
          <View><T size={18}>{g.name}</T><T size={13}>{`Next ${g.bites} bites free`}</T></View>
          <Btn label={till.busy === g.sku ? '...' : till.price(g.sku, g.usd)} color={PINK} text={WHITE} size={18} h={38} off={!!till.busy} onPress={() => till.pay(g.sku)} />
          {i === 1 && more > 0 && <View style={{ position: 'absolute', right: -5, top: -18, transform: [{ rotate: '5deg' }], backgroundColor: PINK, borderRadius: 12, borderWidth: 3, borderColor: INK, paddingHorizontal: 8 }}><T size={14} color={WHITE}>{`SAVE ${more}%`}</T></View>}
        </View>
      ))}</Pop>}
      <T size={15} color={WHITE}>{sacks ? 'No ads, no subscription. Free bites never run out.' : 'One payment. No ads, no subscription.'}</T>
      {till.note ? <Pressable accessibilityRole="button" onPress={till.hush} hitSlop={8} style={s.links}><T size={15} color={YELL}>{till.note}</T></Pressable>
        : <View style={s.links}>{links.map(([name, go]) => <Pressable key={name} accessibilityRole="link" accessibilityLabel={name} onPress={go} hitSlop={{ top: 8, bottom: 10, left: 6, right: 6 }}><T size={15} color={WHITE} style={{ textDecorationLine: 'underline' }}>{name}</T></Pressable>)}</View>}
    </View>
  );
}
export const COLORS = { looks: VIOLET, eaten: '#D92E78', badges: '#FF6A2B', shop: '#0B7FAF', aqua: AQUA };
const s = StyleSheet.create({ links: { height: 24, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 22 } });
