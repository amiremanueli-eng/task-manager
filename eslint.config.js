import js from '@eslint/js';
import globals from 'globals';
import prettierConfig from 'eslint-config-prettier/flat';
import { defineConfig, globalIgnores } from 'eslint/config';

/**
 * ESLint "flat config".
 *
 * The array is evaluated top to bottom and later entries override earlier ones
 * for any file they match. That ordering matters in two places:
 *   1. The `server` and `client` blocks narrow the base rules to a set of files.
 *   2. `prettierConfig` is last, so it can switch off every stylistic rule that
 *      would otherwise fight with Prettier.
 */
export default defineConfig([
  globalIgnores(['**/node_modules/**', '**/dist/**', '**/build/**', '**/coverage/**']),

  // Baseline correctness rules for every JavaScript file in the monorepo.
  js.configs.recommended,

  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
    rules: {
      // Allow deliberately unused values when prefixed with `_`.
      'no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
      // `==` is allowed only against null, which is the one genuinely useful case.
      eqeqeq: ['error', 'smart'],
      'no-var': 'error',
      'prefer-const': 'error',
      'object-shorthand': 'warn',
    },
  },

  // Backend: Node.js globals (process, Buffer, ...). No DOM here.
  {
    files: ['server/**/*.js'],
    languageOptions: {
      globals: globals.node,
    },
  },

  // Frontend: browser globals (window, document, fetch) and JSX syntax.
  // React-specific plugins are added in Milestone 3, when there is React to lint.
  {
    files: ['client/**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
  },

  // Root-level tooling files run in Node.
  {
    files: ['*.js', '*.config.js'],
    languageOptions: {
      globals: globals.node,
    },
  },

  prettierConfig,
]);
