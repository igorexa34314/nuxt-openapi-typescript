export default defineNuxtConfig({
   modules: ['../src/module'],
   openapiTS: {
      schemaPath: './openapi/schema.json',
      // schemaPath: 'https://petstore3.swagger.io/api/v3/openapi.json',
      client: {
         // baseUrl: 'https://petstore3.swagger.io/api/v3/',
      },
   },
   runtimeConfig: {
      public: {
         openapiTS: {
            client: {
               baseUrl: 'https://petstore3.swagger.io/api/v3/',
            },
         },
      },
   },
   devtools: { enabled: true },
   compatibilityDate: '2024-11-20',
});
