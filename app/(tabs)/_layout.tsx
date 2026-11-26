import { MaterialIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import { Platform } from 'react-native';

import THEME from '../../src/theme';

const TITLES: Record<string, string> = { index: 'HOME', goals: 'METAS', habits: 'METAS' };

/**
 * As tres abas, com as mesmas opcoes de antes (inclusive o titulo "METAS" na
 * aba Habitos, que aparece no titulo da pagina no web).
 */
export default function TabsLayout() {
  return (
    <Tabs
      // No web o React Navigation usava o titulo da aba focada como titulo da pagina.
      screenListeners={({ route }) => ({
        focus: () => {
          if (Platform.OS === 'web') document.title = TITLES[route.name] ?? route.name;
        },
      })}
      screenOptions={{
        headerShown: false,
        tabBarActiveBackgroundColor: THEME.COLORS.BACKGROUND,
        tabBarInactiveBackgroundColor: THEME.COLORS.BACKGROUND,
        // O app antigo usava THEME.COLORS.ALERT, que nao existe: a aba ativa fica
        // com a cor padrao. Corrigido na etapa de regras e acabamento.
        tabBarActiveTintColor: undefined,
        tabBarInactiveTintColor: THEME.COLORS.PRIMARY600,
        tabBarStyle: { backgroundColor: THEME.COLORS.BACKGROUND },
        tabBarShowLabel: false,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: TITLES.index,
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="home" color={color as string} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          title: TITLES.goals,
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="add-task" color={color as string} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="habits"
        options={{
          title: TITLES.habits,
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="menu-book" color={color as string} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
