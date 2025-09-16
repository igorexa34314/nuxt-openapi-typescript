import openapiTS, {
   astToString,
   type OpenAPITSOptions,
} from 'openapi-typescript';
import { URL } from 'node:url';

export async function generateOpenapiTS(
   path: string,
   moduleName: string,
   opts?: OpenAPITSOptions
) {
   opts ||= {};

   const ast = await openapiTS(new URL(path), {
      pathParamsAsTypes: false,
      ...opts,
   });

   const contents = astToString(ast);

   return `declare module '${moduleName}' {
${contents
   .split('\n')
   .map(line => '  ' + line)
   .join('\n')}
   /* Manually added OpenAPI schema utils */

   // Schema Obj
   export type Schema<T extends keyof components['schemas']> = components['schemas'][T];
   // Path params
   export type PathParams<
      P extends keyof paths,
      M extends keyof paths[P] = 'get',
   > = paths[P][M] extends {
      parameters: infer P;
   }
      ? P extends { path?: infer Param }
         ? Param extends undefined
            ? Record<string, any>
            : Param & { [key: string]: any }
         : Record<string, any>
      : Record<string, any>; 

   // Query params
   export type QueryParams<P extends keyof paths, M extends keyof paths[P] = 'get'> = paths[P][M] extends {
      parameters: infer P;
   }
      ? P extends { query?: infer Q }
         ? Q extends undefined
         ? Record<string, any>
         : Q & { [key: string]: any }
      : Record<string, any>
   : Record<string, any>;
}`;
}
