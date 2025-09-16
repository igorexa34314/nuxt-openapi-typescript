import { reactive, computed, toValue, type MaybeRefOrGetter } from 'vue';
import { isPlainObject } from '@vue/shared';
import { hash } from 'ohash';
import type {
   ErrorResponse,
   HttpMethod,
   MediaType,
   ResponseObjectMap,
   SuccessResponse,
} from 'openapi-typescript-helpers';
import { useOpenapiClient } from './client';
import type { MaybeOptionalInit, ParseAsResponse } from 'openapi-fetch';
import {
   useAsyncData,
   type AsyncData,
   type AsyncDataOptions,
   type NuxtError,
} from '#app';
// @ts-expect-error virtual module
import type { paths } from '#openapi-typescript/generated';

type InitParam<Init> =
   NonNullable<Init> extends never
      ? { [key: string]: unknown }
      : Init & { [key: string]: unknown };

type ParseSuccessResponse<
   T extends Record<string | number, any>,
   Options,
   Media extends MediaType,
> = ParseAsResponse<SuccessResponse<ResponseObjectMap<T>, Media>, Options>;

type ParseErrorResponse<
   T extends Record<string | number, any>,
   Media extends MediaType,
> = ErrorResponse<ResponseObjectMap<T>, Media>;

type PickFrom<T, K extends Array<string>> =
   T extends Array<any>
      ? T
      : T extends Record<string, any>
        ? keyof T extends K[number]
           ? T // Exact same keys as the target, skip Pick
           : K[number] extends never
             ? T
             : Pick<T, K[number]>
        : T;

type KeysOf<T> = Array<
   T extends T // Include all keys of union types, not just common keys
      ? keyof T extends string
         ? keyof T
         : never
      : never
>;

type ExtractAvailableMethods<
   Paths extends Record<string | number, any>,
   Path extends keyof Paths,
> = {
   [P in Extract<keyof Paths[Path], HttpMethod>]: NonNullable<
      Paths[Path][P]
   > extends never
      ? never
      : P;
}[Extract<keyof Paths[Path], HttpMethod>];

type UseOpenapiFetchOptions<
   Paths extends Record<string | number, any>,
   Media extends MediaType,
   Path extends keyof Paths,
   Method extends ExtractAvailableMethods<Paths, Path>,
   Init extends MaybeOptionalInit<Paths[Path], Method>,
   ResT = ParseSuccessResponse<Paths[Path][Method], Init, Media>,
   DataT = ResT,
   PickKeys extends KeysOf<DataT> = KeysOf<DataT>,
   DefaultT = undefined,
> = AsyncDataOptions<ResT, DataT, PickKeys, DefaultT> &
   InitParam<Init> & {
      key?: MaybeRefOrGetter<string>;
      method?: Method;
      watch?:
         | AsyncDataOptions<ResT, DataT, PickKeys, DefaultT>['watch']
         | false;
   };

export function useOpenapiFetch<
   Paths extends Record<string | number, any> = paths,
   Media extends MediaType = MediaType,
   Path extends keyof Paths = keyof Paths,
   Method extends ExtractAvailableMethods<Paths, Path> = Extract<
      ExtractAvailableMethods<Paths, Path>,
      'get'
   >,
   Init extends MaybeOptionalInit<Paths[Path], Method> = MaybeOptionalInit<
      Paths[Path],
      Method
   >,
   ResT = ParseSuccessResponse<Paths[Path][Method], Init, Media>,
   ErrorT = ParseErrorResponse<Paths[Path][Method], Media>,
   DataT = ResT,
   PickKeys extends KeysOf<DataT> = KeysOf<DataT>,
   DefaultT = undefined,
>(
   url: MaybeRefOrGetter<Path>,
   options?: UseOpenapiFetchOptions<
      Paths,
      Media,
      Path,
      Method,
      Init,
      ResT,
      DataT,
      PickKeys,
      DefaultT
   >
): AsyncData<
   PickFrom<DataT, PickKeys> | DefaultT,
   | (ErrorT extends Error | NuxtError ? ErrorT : NuxtError<ErrorT>)
   | null
   | undefined
> {
   const client = useOpenapiClient();

   options ||= {} as UseOpenapiFetchOptions<
      Paths,
      Media,
      Path,
      Method,
      Init,
      ResT,
      DataT,
      PickKeys,
      DefaultT
   >;

   const key = computed(
      () =>
         toValue(options.key) ||
         hash([toValue(url), ...generateOptionSegments(options)])
   );

   const {
      server,
      lazy,
      default: defaultFn,
      transform,
      pick,
      watch: watchSources,
      immediate,
      getCachedData,
      deep,
      dedupe,
      ...fetchOptions
   } = options;

   const _asyncDataOptions: AsyncDataOptions<ResT, DataT, PickKeys, DefaultT> =
      {
         server,
         lazy,
         default: defaultFn,
         transform,
         pick,
         immediate,
         getCachedData,
         deep,
         dedupe,
         watch:
            watchSources === false
               ? []
               : [...(watchSources || []), reactive(fetchOptions)],
      };

   const method = (
      typeof toValue(fetchOptions.method) === 'string'
         ? toValue(fetchOptions.method)!.toLowerCase()
         : 'get'
   ) as HttpMethod;

   return useAsyncData<ResT, ErrorT, DataT, PickKeys, DefaultT>(
      watchSources === false ? key.value : key,
      async () => {
         const { data, error } = await client.request(
            toValue(method),
            toValue(url),
            fetchOptions
         );

         if (error) {
            throw error;
         }

         return data as ResT;
      },
      _asyncDataOptions
   );
}

function generateOptionSegments<
   Paths extends Record<string | number, any>,
   Media extends MediaType,
   Path extends keyof Paths,
   Method extends ExtractAvailableMethods<Paths, Path>,
   Init extends MaybeOptionalInit<Paths[Path], Method>,
   ResT = ParseSuccessResponse<Paths[Path][Method], Init, Media>,
   DataT = ResT,
   PickKeys extends KeysOf<DataT> = KeysOf<DataT>,
   DefaultT = undefined,
>(
   opts: UseOpenapiFetchOptions<
      Paths,
      Media,
      Path,
      Method,
      Init,
      ResT,
      DataT,
      PickKeys,
      DefaultT
   >
) {
   const segments: Array<string | undefined | Record<string, string>> = [
      toValue(
         opts.method as MaybeRefOrGetter<string | undefined>
      )?.toUpperCase() || 'GET',
      toValue(opts.baseURL as MaybeRefOrGetter<string | undefined>),
   ];
   for (const _obj of [opts.params || opts.query]) {
      const obj = toValue(_obj);
      if (!obj) {
         continue;
      }

      const unwrapped: Record<string, string> = {};
      for (const [key, value] of Object.entries(obj)) {
         unwrapped[toValue(key)] = toValue(value) as string;
      }
      segments.push(unwrapped);
   }
   if (opts.body) {
      const value = toValue(opts.body);
      if (!value) {
         segments.push(hash(value));
      } else if (value instanceof ArrayBuffer) {
         segments.push(
            hash(
               Object.fromEntries(
                  [...new Uint8Array(value).entries()].map(([k, v]) => [
                     k,
                     v.toString(),
                  ])
               )
            )
         );
      } else if (value instanceof FormData) {
         const obj: Record<string, string> = {};
         for (const entry of value.entries()) {
            const [key, val] = entry;
            obj[key] = val instanceof File ? val.name : val;
         }
         segments.push(hash(obj));
      } else if (isPlainObject(value)) {
         segments.push(hash(reactive(value)));
      } else {
         try {
            segments.push(hash(value));
         } catch {
            console.warn('[useFetch] Failed to hash body to get key', value);
         }
      }
   }
   return segments;
}
