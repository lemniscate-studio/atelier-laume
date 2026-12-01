/** Spec §8.4, FE-002. Les blocs (composants .astro) n'utilisent que des jetons. */
const noRawValues = {
  'color-no-hex': true,
  'color-named': 'never',
  'function-disallowed-list': ['rgb', 'rgba', 'hsl', 'hsla', 'oklch', 'lab', 'lch'],
  'declaration-property-unit-disallowed-list': {
    '/^(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left|font-size)/': [
      'px',
      'rem',
      'em',
    ],
  },
};

export default {
  extends: ['stylelint-config-standard'],
  rules: {
    'declaration-no-important': true,
    'media-feature-name-disallowed-list': ['width', 'min-width', 'max-width'],
    'selector-class-pattern': null,
    'custom-property-pattern': null,
    'custom-property-empty-line-before': null,
  },
  overrides: [
    { files: ['**/*.astro'], customSyntax: 'postcss-html', rules: noRawValues },
    {
      files: ['src/styles/reset.css', 'src/styles/utilities.css'],
      rules: { 'declaration-no-important': null },
    },
  ],
};
