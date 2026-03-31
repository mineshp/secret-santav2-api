export default {
  preset: 'ts-jest',
  testEnvironment: 'node',
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        tsconfig: 'tsconfig.test.json',
      },
    ],
  },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@services/(.*)$': '<rootDir>/src/services/$1',
    '^@repositories/(.*)$': '<rootDir>/src/repositories/$1',
    '^@mytypes/(.*)$': '<rootDir>/src/types/$1',
    '^@email/(.*)$': '<rootDir>/src/emails/$1',
    '^@adapters/(.*)$': '<rootDir>/src/adapters/$1',
  },
};
