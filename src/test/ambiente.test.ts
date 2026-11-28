import AsyncStorage from '@react-native-async-storage/async-storage';

it('usa o mock do AsyncStorage e o fuso fixo', async () => {
  await AsyncStorage.setItem('k', 'v');
  expect(await AsyncStorage.getItem('k')).toBe('v');
  expect(new Date(2026, 0, 1).getTimezoneOffset()).toBe(180);
});
