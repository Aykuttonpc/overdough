import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export const NATIVE = Platform.OS !== 'web';
let last = 0;
export function buzz(kind: 'light' | 'heavy' | 'good' | 'bad') {
  const now = Date.now(), note = kind === 'good' || kind === 'bad';
  if (!NATIVE || (!note && now - last < 55)) return;
  last = now;
  (note ? Haptics.notificationAsync(kind === 'good' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error)
    : Haptics.impactAsync(kind === 'light' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Heavy)).catch(() => {});
}
