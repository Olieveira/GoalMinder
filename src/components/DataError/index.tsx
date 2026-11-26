import { StyleSheet, Text, View } from 'react-native';

import THEME from '../../theme';

/**
 * Mostrada quando os dados gravados nao podem ser lidos. Nada e regravado nesse
 * caso, entao o conteudo no aparelho (inclusive as chaves antigas) fica intacto.
 */
export default function DataError({ error }: { error: Error | null }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Não foi possível ler seus dados</Text>
      <Text style={styles.body}>
        Nada foi apagado. Feche e abra o app de novo; se continuar, entre em contato com o
        desenvolvedor.
      </Text>
      {error ? <Text style={styles.detail}>{error.message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: THEME.COLORS.BACKGROUND,
  },
  title: {
    color: THEME.COLORS.ALERT900,
    fontFamily: THEME.FONTS.BOLD,
    fontSize: 20,
    marginBottom: 12,
    textAlign: 'center',
  },
  body: {
    color: '#ffffff',
    fontFamily: THEME.FONTS.REGULAR,
    fontSize: 16,
    textAlign: 'center',
  },
  detail: {
    color: THEME.COLORS.TEXT,
    fontFamily: THEME.FONTS.REGULAR,
    fontSize: 12,
    marginTop: 16,
    textAlign: 'center',
  },
});
