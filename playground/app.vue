<template>
   <div>Fully typed API response</div>
   <pre>{{ data }}</pre>
</template>

<script lang="ts" setup>
import type {
   paths,
   components,
   operations,
   PathParams,
} from '#openapi-typescript/generated';

const { data, error } = useOpenapiFetch('/store/inventory', {});

// const client = useOpenapiClient();
// const { data } = await client.request('get', '/pet/findByTags', {});

// const address: Schema<'Address'> = {
//    city: 'New York',
//    street: 'Mountain View',
//    zip: '10001',
// };
</script>
