# `nuxt-openapi-typescript`

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![License][license-src]][license-href]
[![Nuxt][nuxt-src]][nuxt-href]

(OpenAPI TypeScript)[https://openapi-ts.dev/] integration for Nuxt

My new Nuxt module for doing amazing things.

- [✨ &nbsp;Release Notes](/CHANGELOG.md)
   <!-- - [🏀 Online playground](https://stackblitz.com/github/your-org/my-module?file=playground%2Fapp.vue) -->
   <!-- - [📖 &nbsp;Documentation](https://example.com) -->

## Features

- ⚙️&nbsp;Automatic generation of TypeScript declarations from OpenAPI v3 schema using `openapi-typescript`
- 🌐&nbsp;SSR-freindly openapi client with full type support
- 🔒&nbsp;Type-safe data fetching using `useOpenapiFetch()`

## Quick Setup

Install the module to your Nuxt application with one command:

```bash
npx nuxi module add nuxt-openapi-typescript
```

## Manual Installation

Or if you prefer to install the module manually:

```bash
npm i nuxt-openapi-typescript
```

## Usage

If not present in the modules, Add 'nuxt-openapi-typescript' to the modules section of your Nuxt config.
Then provide the path to your OpenAPI schema file in like in the example below.

```ts
// nuxt.config.ts
export default defineNuxtConfig({
   modules: ['nuxt-openapi-typescript'],
   openapiTS: {
      // Path to your OpenAPI schema file
      schemaPath: './openapi/schema.json',
   },
});
```

The URL to your remote schema endpoint is also possible.

```ts
// nuxt.config.ts
export default defineNuxtConfig({
   modules: ['nuxt-openapi-typescript'],
   openapiTS: {
      // Or a URL to your OpenAPI schema endpoint
      schemaPath: 'https://petstore3.swagger.io/api/v3/openapi.json',
   },
});
```

That's all! Now you can use generated type declarations in your application.

```ts
import type {
   paths,
   components,
   operations,
} from '#openapi-typescript/generated';
```

## Contribution

<details>
  <summary>Local development</summary>
  
  ```bash
  # Install dependencies
  npm install
  
  # Generate type stubs
  npm run dev:prepare
  
  # Develop with the playground
  npm run dev
  
  # Build the playground
  npm run dev:build
  
  # Run ESLint
  npm run lint
  
  # Run Vitest
  npm run test
  npm run test:watch
  
  # Release new version
  npm run release
  ```

</details>

<!-- Badges -->

[npm-version-src]: https://img.shields.io/npm/v/my-module/latest.svg?style=flat&colorA=020420&colorB=00DC82
[npm-version-href]: https://npmjs.com/package/my-module
[npm-downloads-src]: https://img.shields.io/npm/dm/my-module.svg?style=flat&colorA=020420&colorB=00DC82
[npm-downloads-href]: https://npm.chart.dev/my-module
[license-src]: https://img.shields.io/npm/l/my-module.svg?style=flat&colorA=020420&colorB=00DC82
[license-href]: https://npmjs.com/package/my-module
[nuxt-src]: https://img.shields.io/badge/Nuxt-020420?logo=nuxt.js
[nuxt-href]: https://nuxt.com
