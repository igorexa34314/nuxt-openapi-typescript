import {
   defineNuxtModule,
   addTypeTemplate,
   useLogger,
   createResolver,
   findPath,
   extendViteConfig,
   addPlugin,
   addImports,
   addServerImports,
} from '@nuxt/kit';
import { defu } from 'defu';
import { generateOpenapiTS } from './generate';
import type { OpenAPITSOptions } from 'openapi-typescript';
import type { ClientOptions as OpenAPIFetchOptions } from 'openapi-fetch';
import { fileURLToPath } from 'node:url';

interface ClientOptions
   extends Pick<OpenAPIFetchOptions, 'baseUrl' | 'headers' | 'requestInitExt'>,
      Omit<RequestInit, 'headers' | 'body' | 'cache' | 'window'> {}

// Module options TypeScript interface definition
export interface ModuleOptions {
   /**
    * The path to the OpenAPI schema file. This can be a local path or a URL.
    *
    * @example './openapi/schema.json'
    * @example 'https://example.com/openapi/schema.json'
    *
    * @default './openapi/schema.json'
    */
   schemaPath?: string;
   /**
    * Options for the openapi-fetch client
    *
    * @example { baseURL: 'https://myapi.dev/v1/' }
    */
   client?: ClientOptions | boolean;
   /**
    * Additional configuration options for openapi-typescript
    */
   openAPITSConfig?: OpenAPITSOptions;
}

const virtualModuleName = '#openapi-typescript/generated';

export default defineNuxtModule<ModuleOptions>({
   meta: {
      name: 'nuxt-openapi-typescript',
      configKey: 'openapiTS',
      compatibility: {
         nuxt: '>=3.0.0',
      },
   },
   // Default configuration options of the Nuxt module
   defaults: {
      schemaPath: './openapi/schema.json',
      client: false,
   },
   async setup(options, nuxt) {
      const logger = useLogger('openapi-typescript');

      const moduleResolver = createResolver(import.meta.url);
      const rootResolver = createResolver(nuxt.options.rootDir);

      const runtimeDir = fileURLToPath(new URL('./runtime', import.meta.url));

      // Set up configuration
      nuxt.options.runtimeConfig = defu(nuxt.options.runtimeConfig, {
         public: {
            openapiTS: {
               schemaPath: options.schemaPath,
               client:
                  typeof options.client === 'object' &&
                  'apiBase' in options.client
                     ? {
                          apiBase: options.client?.apiBase,
                       }
                     : options.client,
            },
         },
      });

      const mergedPath = nuxt.options.runtimeConfig.public.openapiTS.schemaPath;
      const mergedClient = nuxt.options.runtimeConfig.public.openapiTS.client;

      const path =
         (await findPath(rootResolver.resolve(mergedPath))) || mergedPath;

      try {
         const contents = await generateOpenapiTS(
            path,
            virtualModuleName,
            options.openAPITSConfig
         );

         addTypeTemplate(
            {
               filename: 'types/nuxt-openapi-typescript.d.ts',
               getContents: () => contents,
            },
            { nitro: true, nuxt: true }
         );

         logger.success(
            `Successfully generated OpenAPI schema from ${options.schemaPath}`
         );

         if (mergedClient) {
            extendViteConfig(config => {
               config.optimizeDeps ||= {};
               config.optimizeDeps.exclude ||= [];
               config.optimizeDeps.exclude.push('openapi-fetch');
            });

            addPlugin({
               src: moduleResolver.resolve(runtimeDir, 'plugins', 'client'),
            });

            addImports([
               {
                  name: 'useOpenapiClient',
                  from: moduleResolver.resolve(
                     runtimeDir,
                     'composables',
                     'client'
                  ),
               },
               {
                  name: 'useOpenapiFetch',
                  from: moduleResolver.resolve(
                     runtimeDir,
                     'composables',
                     'fetch'
                  ),
               },
            ]);

            addServerImports([
               {
                  name: 'getOpenapiClient',
                  from: moduleResolver.resolve(
                     runtimeDir,
                     'server',
                     'utils',
                     'client'
                  ),
               },
            ]);
         }
      } catch {
         logger.error(`The provided file is not a valid OpenAPI v3 schema`);
      }
   },
});

declare module '@nuxt/schema' {
   interface PublicRuntimeConfig {
      openapiTS: {
         client?: Pick<ClientOptions, 'baseUrl'> | boolean;
         schemaPath: string;
      };
   }
}
