// O calculo de datas usa o fuso local, entao os testes rodam com fuso fixo.
// Os arquivos *.dst.test.ts registram o efeito do horario de verao e rodam numa
// segunda passada com o fuso de Nova York (o Brasil nao tem horario de verao
// hoje). O fuso precisa ser definido antes de o jest abrir os workers.
const dst = process.env.GOALMINDER_TZ === 'dst';
process.env.TZ = dst ? 'America/New_York' : 'America/Sao_Paulo';

/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['<rootDir>/src/test/setup.ts'],
  testMatch: dst ? ['<rootDir>/src/**/*.dst.test.ts'] : ['<rootDir>/src/**/*.test.ts?(x)'],
  testPathIgnorePatterns: dst ? ['/node_modules/'] : ['/node_modules/', '\\.dst\\.test\\.ts$'],
};
