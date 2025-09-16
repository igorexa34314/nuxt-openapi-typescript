import { defineNuxtPlugin, useRuntimeConfig } from '#imports';
import createClient, { type Client as OpenapiClient } from 'openapi-fetch';
// @ts-expect-error virtual module
import type { paths } from '#openapi-typescript/generated';

export default defineNuxtPlugin({
   name: 'openapi-typescript:client',
   setup() {
      const clientOptions = useRuntimeConfig().public.openapiTS.client;

      const client = createClient<paths>(
         typeof clientOptions === 'boolean' ? {} : clientOptions
      );

      return {
         provide: {
            openapi: {
               client: client as OpenapiClient<paths>,
            },
         },
      };
   },
});
