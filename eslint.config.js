// Lint rules for taskboard-api (ep04): catch missing semicolons before the tests even start
module.exports = [
  {
    files: ['**/*.js'],
    languageOptions: { sourceType: 'commonjs' },
    rules: { semi: ['error', 'always'] },
  },
];
