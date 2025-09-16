import type { H3Event } from 'h3';
import createClient, { type Client as OpenapiClient } from 'openapi-fetch';
// @ts-expect-error virtual module
import type { paths } from '#openapi-typescript/generated';
import { useRuntimeConfig } from '#app';

export function getOpenapiClient(event: H3Event) {
   if (!event.context._openapiClient) {
      const clientOptions = useRuntimeConfig(event).public.openapiTS.client;

      event.context._openapiClient = createClient<paths>(
         typeof clientOptions === 'boolean' ? {} : clientOptions
      );
   }

   return event.context._openapiClient as OpenapiClient<paths>;
}

declare module 'h3' {
   interface H3EventContext {
      _openapiClient?: OpenapiClient<paths>;
   }
}
