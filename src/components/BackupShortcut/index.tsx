import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import THEME from '../../theme';

/** Atalho no canto da Home para a tela de backup. */
export default function BackupShortcut() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <Pressable
      onPress={() => router.push('/backup')}
      accessibilityRole="button"
      accessibilityLabel="Backup dos dados"
      hitSlop={12}
      style={({ pressed }) => [styles.button, { top: insets.top + 12 }, pressed && styles.pressed]}
    >
      <MaterialIcons name="settings-backup-restore" size={28} color={THEME.COLORS.ALERT900} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 16,
    // acima dos blocos da Home, que usam zIndex 1000
    zIndex: 1100,
    elevation: 4,
    padding: 6,
    borderRadius: 24,
    backgroundColor: THEME.COLORS.PRIMARY900,
  },
  pressed: {
    opacity: 0.6,
  },
});
