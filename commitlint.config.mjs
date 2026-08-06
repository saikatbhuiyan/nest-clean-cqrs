/** @type {import('@commitlint/types').UserConfig} */
export default {
  extends: ['@commitlint/config-conventional'],

  parserPreset: {
    parserOpts: {
      headerPattern: /^(\w*)(?:\(([\w\-\s]+)\))?!?: (.+)$/,
      headerCorrespondence: ['type', 'scope', 'subject'],
    },
  },

  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'docs',
        'style',
        'refactor',
        'perf',
        'test',
        'build',
        'ci',
        'chore',
        'revert',
      ],
    ],

    'type-case': [2, 'always', 'lower-case'],
    'type-empty': [2, 'never'],

    'scope-empty': [1, 'never'],
    'scope-case': [2, 'always', 'kebab-case'],

    'subject-empty': [2, 'never'],
    'subject-case': [2, 'never', ['pascal-case', 'upper-case']],
    'subject-full-stop': [2, 'never', '.'],
    'subject-max-length': [2, 'always', 100],

    'header-max-length': [2, 'always', 120],

    'body-leading-blank': [1, 'always'],
    'body-max-line-length': [2, 'always', 120],

    'footer-leading-blank': [1, 'always'],

    'breaking-change-exclamation-mark': [2, 'always'],
  },

  prompt: {
    settings: {},
    questions: {
      type: {
        description: 'Select the type of change you are committing:',
      },
      scope: {
        description: 'Denote the scope of this change (module or file name):',
      },
      subject: {
        description: 'Write a short, imperative description of the change:',
      },
      body: {
        description: 'Provide a longer description of the change:',
      },
      isBreaking: {
        description: 'Are there any breaking changes?',
      },
      footer: {
        description: 'List any issues closed by this change:',
      },
    },
  },
};
