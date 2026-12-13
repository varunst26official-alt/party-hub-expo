import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export function triggerImpact(style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Medium): void {
  if (Platform.OS === 'web') return;
  void Haptics.impactAsync(style).catch(() => {});
}

export function triggerNotification(
  type: Haptics.NotificationFeedbackType = Haptics.NotificationFeedbackType.Success
): void {
  if (Platform.OS === 'web') return;
  void Haptics.notificationAsync(type).catch(() => {});
}
