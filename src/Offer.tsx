import { View } from 'react-native';
import { AQUA, Btn, INK, PINK, T, WHITE, YELL } from './ui';
import type { Good } from './goods';
import type { Till } from './useTill';

/** One line on the result card: a free round with something new, or a way to keep what was just tried. */
export function Offer({ good, keep, till, onTry }: { good: Good; keep: boolean; till: Till; onTry: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 18, borderWidth: 4, borderColor: INK, backgroundColor: YELL, height: 58, paddingLeft: 10, paddingRight: 6 }}>
      <View style={{ flex: 1 }}><T size={17}>{keep ? `Keep ${good.name}?` : good.name}</T><T size={12}>{till.note || (keep ? good.line : 'Yours for one round, free')}</T></View>
      <Btn label={keep ? (till.busy === good.sku ? '...' : till.price(good.sku, good.usd)) : 'Try it'} color={keep ? PINK : AQUA} text={keep ? WHITE : INK} size={17} h={40} style={{ width: 96 }} off={!!till.busy} onPress={() => (keep ? till.pay(good.sku) : onTry())} />
    </View>
  );
}
