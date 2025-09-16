import { useNuxtApp } from '#imports';
import type { Client as OpenapiClient } from 'openapi-fetch';
import type { MediaType } from 'openapi-typescript-helpers';
// @ts-expect-error virtual module
import type { paths } from '#openapi-typescript/generated';

export function useOpenapiClient<
   Paths extends {} = paths,
   Media extends MediaType = MediaType,
>(): OpenapiClient<Paths, Media> {
   return useNuxtApp().$openapi.client;
}

declare module '#app' {
   interface NuxtApp {
      $openapi: { client: OpenapiClient<paths, MediaType> };
   }
}
