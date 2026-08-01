import js from '@eslint/js';
import globals from 'globals';
import prettierConfig from 'eslint-config-prettier/flat';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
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

  // Frontend: browser globals (window, document, fetch), JSX syntax, and the
  // three React-aware rule sets. All of it is scoped to `client/` — the server
  // has no JSX and gains nothing but slower lint runs from these plugins.
  //
  // The rule sets are composed by spreading each plugin's recommended `rules`
  // rather than the whole config object, so that everything this block enables
  // is visible in one place instead of arriving through a merge.
  {
    files: ['client/**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      react,
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y,
    },
    settings: {
      // Pinned, NOT "detect", and this is load-bearing. eslint-plugin-react
      // 7.37.5 predates ESLint 10 and its version-detection path is the one
      // place it still calls the removed `context.getFilename()`. Setting
      // "detect" here crashes the entire lint run. Bump this when React does.
      react: { version: '19.2' },
    },
    rules: {
      // Correct JSX: no undefined components, no duplicate props, keys in lists.
      ...react.configs.flat.recommended.rules,

      // Accessibility defects that are visible in the source — a control with
      // no accessible name, a label pointing at nothing, a click handler on a
      // div. It cannot audit contrast or focus order; those need a real browser.
      ...jsxA11y.flatConfigs.recommended.rules,

      // Rules of Hooks. Correctness, not style: a conditionally called hook
      // breaks the call-order contract React relies on, and a stale dependency
      // array silently serves outdated values. v7 adds the React Compiler's
      // purity and immutability checks on top.
      ...reactHooks.configs.recommended.rules,

      // React 17+ compiles JSX without React needing to be in scope, and
      // Vite's plugin uses that transform, so neither rule describes reality.
      'react/react-in-jsx-scope': 'off',
      'react/jsx-uses-react': 'off',

      // `prop-types` is a runtime validation library we deliberately have not
      // installed: ADR-002 chose JSDoc over a type system, and every component
      // here documents its props that way. Switching the rule off is the honest
      // option — the alternative is a dependency whose checks only fire in
      // development and which the React team no longer recommends.
      'react/prop-types': 'off',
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
