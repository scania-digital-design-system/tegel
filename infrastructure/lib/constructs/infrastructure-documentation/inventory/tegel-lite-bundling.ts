/** esbuild options that let widget Lambdas import Tegel Lite stylesheets (`lambdas/shared/tegel-lite.ts`). */
export const tegelLiteBundling = {
  loader: { '.css': 'text' },
} as const;
