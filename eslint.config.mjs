import { lintConfig } from 'tsm-utils/lint';

const newConfig = lintConfig.map(rule => ({
  ...rule,
  ignores: ['src/**/migrations/**'],
}));

export default [
  ...newConfig,
  {
    rules: {
      'no-console': 'off',
    },
  },
];
