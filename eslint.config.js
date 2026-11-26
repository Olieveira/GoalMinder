// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier');

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  {
    ignores: ['dist/*', 'web-build/*', '.expo/*'],
  },
  {
    // Codigo legado em JS: os padroes de efeito apontados por estas regras sao
    // reescritos nas etapas 2 e 3. Ate la ficam como aviso; o codigo novo em TS
    // continua com as regras como erro.
    files: ['App.js', 'src/**/*.js'],
    rules: {
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/immutability': 'warn',
    },
  },
]);
