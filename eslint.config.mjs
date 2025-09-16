// @ts-check
import { createConfigForNuxt } from '@nuxt/eslint-config/flat';
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting';

// Run `npx @eslint/config-inspector` to inspect the resolved config interactively
export default createConfigForNuxt({
   features: {
      // Rules for module authors
      tooling: true,
      // Disable stylistic formatting
      stylistic: false,
   },
   dirs: {
      src: ['./playground'],
   },
})
   // your custom flat config here...
   .append(skipFormatting)
   .append({
      files: ['**/**'],
      rules: {
         '@typescript-eslint/no-explicit-any': 'off',
         '@typescript-eslint/no-empty-object-type': 'off',
      },
   });
