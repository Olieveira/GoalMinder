import { MaterialIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import { Platform } from 'react-native';

import { TAB_TITLES as TITLES } from '../../src/domain/labels';
import THEME from '../../src/theme';

/** As tres abas. O titulo aparece no titulo da pagina no web. */
export default function TabsLayout() {
  return (
    <Tabs
      // No web o React Navigation usava o titulo da aba focada como titulo da pagina.
      screenListeners={({ route }) => ({
        focus: () => {
          if (Platform.OS === 'web')
            document.title = TITLES[route.name as keyof typeof TITLES] ?? route.name;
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
