import { lintConfig } from 'tsm-utils/lint';

export default [
  ...lintConfig,
  {
    ignores: ['src/**/migrations/**'],
  },
  {
    rules: {
      'no-console': 'off',
    },
  },
];
