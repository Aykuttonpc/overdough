import { memo, useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { draw } from './faces';
import { NATIVE } from './feel';
import { faceOf, flourOf } from './looks';
import { E, e, INK, k, l, P, p, R, S, star, type Mark } from './pen';

export { INK };
export const PINK = '#FF3D8B', YELL = '#FFE03B', AQUA = '#25D9D0', VIOLET = '#6B2BFF', WHITE = '#FFFFFF';
export const FONT = 'LilitaOne_400Regular';
export function T({ children, size = 18, color = INK, style, lines = 1 }: { children: ReactNode; size?: number; color?: string; style?: StyleProp<TextStyle>; lines?: number }) {
  return <Text numberOfLines={lines} adjustsFontSizeToFit={lines === 1} allowFontScaling={false} style={[{ fontFamily: FONT, fontSize: size, lineHeight: size * 1.18, color, textAlign: 'center' }, style]}>{children}</Text>;
}
/** White letters with a thick ink rim, like a sticker. */
export function Fat({ children, size = 40, color = WHITE, rim = Math.max(2, size * 0.07) }: { children: string; size?: number; color?: string; rim?: number }) {
  const at = Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4) * rim, Math.sin((i * Math.PI) / 4) * rim]);
  return (
    <View accessible accessibilityLabel={children} style={{ paddingHorizontal: rim, paddingBottom: rim * 2.4, paddingTop: rim }}>
      {[...at, [0, rim * 2], [rim * 0.7, rim * 1.8], [-rim * 0.7, rim * 1.8]].map(([x, y], i) => <T key={i} size={size} color={INK} style={{ position: 'absolute', left: rim + x, right: rim - x, top: rim + y }}>{children}</T>)}
      <T size={size} color={color}>{children}</T>
    </View>
  );
}
export const Art = memo(function Art({ marks, size, box = 100, flat }: { marks: Mark[]; size: number; box?: number; flat?: string }) {
  return (
    <Svg width={size} height={size} viewBox={box === 100 ? '-3 -3 106 106' : `${-box} ${-box} ${box * 2} ${box * 2}`}>
      {marks.map((m, i) => <Path key={i} d={`M${m.pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}${m.closed ? 'Z' : ''}`} fill={m.fill ? flat ?? m.fill : 'none'} stroke={m.line ? flat ?? m.line : 'none'} strokeWidth={m.width} strokeLinecap="round" strokeLinejoin="round" />)}
    </Svg>
  );
});
/** The dough as a picture, for the menus. */
export const Dough = memo(function Dough({ face, skin, size, blank }: { face: string; skin: string; size: number; blank?: boolean }) {
  const f = flourOf(skin), d = draw(faceOf(face)), body: Mark[] = [{ ...E(f.edge, 0, 4, 104, 98), width: 9 }, e(f.fill, -3, -5, 94, 86)];
  f.bands?.forEach((c, i, all) => body.push(e(c, -3, -5, 94 * (1 - (i + 1) / (all.length + 1)), 86 * (1 - (i + 1) / (all.length + 1)))));
  if (f.spots) for (let i = 0; i < 12; i += f.id === 'cow' ? 2 : 1) { const a = i * 2.399 + 0.6, q = f.id === 'cow' ? 62 + 9 * (i % 3) : 40 + 42 * ((i * 0.618) % 1), z = f.id === 'cow' ? 15 : f.id === 'galaxy' ? 3.4 : 6; body.push(e(f.spots[i % f.spots.length], Math.cos(a) * q, Math.sin(a) * q * 0.9, z * (f.id === 'cow' ? 1.3 : 1), z, i)); }
  return <Art box={114} size={size} marks={[...body, ...(blank ? [] : [...d.eyes, ...d.pupils, ...d.mouth, ...d.over])]} />;
});
const ICONS = {
  back: [k(INK, 15, 62, 20, 32, 50, 62, 80)], next: [k(INK, 15, 38, 20, 68, 50, 38, 80)],
  sound: [P(INK, 12, 38, 30, 38, 52, 18, 52, 82, 30, 62, 12, 62), l(INK, 8, 64, 36, 72, 50, 64, 64), l(INK, 8, 76, 24, 90, 50, 76, 76)], mute: [P(INK, 12, 38, 30, 38, 52, 18, 52, 82, 30, 62, 12, 62), k(INK, 9, 66, 38, 90, 62), k(INK, 9, 90, 38, 66, 62)],
  flour: [S('#F4E9FF', 24, 24, 50, 30, 76, 24, 86, 58, 78, 88, 50, 92, 22, 88, 14, 58), k(INK, 5, 30, 28, 70, 28), P(PINK, ...star(50, 60, 16, 7))],
  looks: [E('#FFCB57', 50, 52, 40), e(INK, 36, 46, 6, 8), e(INK, 64, 46, 6, 8), l(INK, 7, 32, 64, 50, 74, 68, 64)],
  eaten: [E(WHITE, 50, 54, 40, 34), E('#E7DCFF', 50, 54, 25, 20), k(INK, 5, 50, 12, 50, 20)],
  shop: [P(PINK, 16, 34, 84, 34, 92, 90, 8, 90), l(INK, 7, 34, 40, 36, 14, 64, 14, 66, 40), p(WHITE, ...star(50, 64, 15, 7))],
  badges: [P(PINK, 26, 8, 48, 8, 58, 46, 40, 50), P(VIOLET, 74, 8, 52, 8, 42, 46, 60, 50), E(YELL, 50, 64, 28), p(WHITE, ...star(50, 64, 17, 8))],
  lock: [l(INK, 9, 30, 48, 32, 18, 68, 18, 70, 48), R(YELL, 18, 44, 64, 46, 10), e(INK, 50, 66, 7)],
  bell: [S(YELL, 50, 10, 74, 30, 78, 60, 90, 76, 50, 80, 10, 76, 22, 60, 26, 30), E(PINK, 50, 86, 9, 7)],
  drop: [S('#FFCB57', 50, 8, 74, 46, 76, 74, 50, 92, 24, 74, 26, 46)], gone: [{ ...S('#8C7BC0', 50, 8, 74, 46, 76, 74, 50, 92, 24, 74, 26, 46) }],
} satisfies Record<string, Mark[]>;
export const Icon = ({ is, size = 26 }: { is: keyof typeof ICONS; size?: number }) => <Art marks={ICONS[is]} size={size} />;

/** A fat jelly button: sinks and spreads when pressed. */
export function Btn({ label, onPress, color = YELL, text = INK, size = 24, h = 60, style, off, children }: { label: string; onPress: () => void; color?: string; text?: string; size?: number; h?: number; style?: StyleProp<ViewStyle>; off?: boolean; children?: ReactNode }) {
  const v = useRef(new Animated.Value(0)).current, to = (toValue: number) => Animated.spring(v, { toValue, friction: 4, tension: 240, useNativeDriver: NATIVE }).start();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!off }} disabled={off} onPressIn={() => to(1)} onPressOut={() => to(0)} onPress={onPress} style={[{ height: h }, style, off && { opacity: 0.55 }]}>
      <View style={[StyleSheet.absoluteFill, { top: 7, bottom: -5, borderRadius: h / 2, backgroundColor: INK }]} />
      <Animated.View style={{ height: h, borderRadius: h / 2, borderWidth: 4, borderColor: INK, backgroundColor: color, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: h * 0.22, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, 6] }) }, { scaleX: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] }) }] }}>
        <View pointerEvents="none" style={{ position: 'absolute', left: h * 0.36, right: h * 0.36, top: h * 0.08, height: h * 0.12, borderRadius: h, backgroundColor: 'rgba(255,255,255,0.45)' }} />
        {children ?? <T size={size} color={text}>{label}</T>}
      </Animated.View>
    </Pressable>
  );
}
export const Dot = ({ is, label, onPress, size = 44, color = WHITE }: { is: keyof typeof ICONS; label: string; onPress: () => void; size?: number; color?: string }) => <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={8} onPress={onPress} style={{ width: size, height: size, borderRadius: size, backgroundColor: color, borderWidth: 4, borderColor: INK, alignItems: 'center', justifyContent: 'center' }}><Icon is={is} size={size * 0.52} /></Pressable>;
export const Pill = ({ children, color = WHITE, style, h = 40 }: { children: ReactNode; color?: string; style?: StyleProp<ViewStyle>; h?: number }) => <View style={[{ height: h, borderRadius: h, borderWidth: 4, borderColor: INK, backgroundColor: color, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 10 }, style]}>{children}</View>;

export function Pop({ children, wait = 0, tilt = 0, style }: { children: ReactNode; wait?: number; tilt?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.sequence([Animated.delay(wait), Animated.spring(v, { toValue: 1, friction: 4, tension: 120, useNativeDriver: NATIVE })]); a.start(); return () => a.stop(); }, []);
  return <Animated.View style={[style, { opacity: v.interpolate({ inputRange: [0, 0.2], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }, { rotate: `${tilt}deg` }] }]}>{children}</Animated.View>;
}
/** Breathes like dough: wide, then tall. */
export function Rise({ children, style, by = 0.03, ms = 520 }: { children: ReactNode; style?: StyleProp<ViewStyle>; by?: number; ms?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.loop(Animated.sequence([1, 0].map((toValue) => Animated.timing(v, { toValue, duration: ms, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE })))); a.start(); return () => a.stop(); }, [ms]);
  return <Animated.View style={[style, { transform: [{ scaleX: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1 + by] }) }, { scaleY: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1 - by] }) }] }]}>{children}</Animated.View>;
}
/** A word that jumps up and fades. */
export function Float({ children, x, y, ms = 800 }: { children: ReactNode; x: number; y: number; ms?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }); a.start(); return () => a.stop(); }, []);
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', left: x - 100, top: y - 30, width: 200, alignItems: 'center', opacity: v.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -56] }) }, { scale: v.interpolate({ inputRange: [0, 0.15, 0.3, 1], outputRange: [0.4, 1.2, 1, 1] }) }] }}>{children}</Animated.View>;
}
export function Bits({ n = 28 }: { n?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.timing(v, { toValue: 1, duration: 1300, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }); a.start(); return () => a.stop(); }, []);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2, far = 120 + ((i * 47) % 130), q = 10 + (i % 3) * 5;
        return <Animated.View key={i} style={{ position: 'absolute', width: q, height: q, borderRadius: q, backgroundColor: [PINK, AQUA, YELL, VIOLET, WHITE, '#3ED47E'][i % 6], opacity: v.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0] }), transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(a) * far] }) }, { translateY: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, Math.sin(a) * far, Math.sin(a) * far + 140] }) }] }} />;
      })}
    </View>
  );
}
