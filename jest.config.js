// O calculo de datas usa o fuso local. Fixar o fuso deixa os testes iguais em
// qualquer maquina; os testes de horario de verao trocam o fuso localmente.
process.env.TZ = 'America/Sao_Paulo';

/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['<rootDir>/src/test/setup.ts'],
  testMatch: ['<rootDir>/src/**/*.test.ts?(x)'],
};
