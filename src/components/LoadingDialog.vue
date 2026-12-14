<template>
  <Dialog v-model:open="loading">
    <DialogPortal>
      <DialogOverlay />
      <div
        v-if="loading"
        class="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 active:reset fixed top-[50%] left-[50%] z-50 mt-2 w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] rounded-lg p-6 text-center text-2xl font-bold text-white duration-200 select-none sm:max-w-xl"
      >
        <LoaderCircleIcon class="mr-1 mb-2 inline-block animate-spin" />
        Peparing file for download, please wait...
      </div>
    </DialogPortal>
  </Dialog>
</template>

<script setup lang="ts">
import { LoaderCircleIcon } from 'lucide-vue-next';
import { Dialog, DialogOverlay } from '@/components/ui/dialog';
import { DialogPortal } from 'reka-ui';

const loading = defineModel({ type: Boolean, required: true });
</script>
