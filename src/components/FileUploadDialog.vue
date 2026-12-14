<template>
  <Dialog v-model:open="dialogOpen">
    <DialogTrigger>
      <Button variant="outline" class="cursor-pointer"> <UploadIcon />Import from CSV </Button>
    </DialogTrigger>

    <DialogContent
      v-if="loading"
      class="h-100"
      disable-outside-pointer-events
      :show-close-button="false"
      @escape-key-down.prevent
      @interact-outside.prevent
      @pointer-down-outside.prevent
    >
      <DialogHeader>
        <DialogTitle>Spellbook upload in progress</DialogTitle>
        <DialogDescription>Your CSV files are being processed</DialogDescription>
      </DialogHeader>

      <div class="flex w-full flex-col items-center justify-center gap-4">
        <LoaderCircleIcon class="text-primary/70 size-16 animate-spin" />
        Importing CSV files, please wait...
      </div>
    </DialogContent>

    <DialogContent v-else>
      <DialogHeader>
        <DialogTitle>Upload a spellbook CSV</DialogTitle>
        <DialogDescription>
          Upload a CSV without headers in the format
          <code>
            level, name, spell_type, action, range, components, duration, description, class.
          </code>
          Download an example CSV file containing all cantrips and first level spells of the SRD
          <a class="text-neutral-700 underline" href="/example_spells.csv">here</a>.
        </DialogDescription>
      </DialogHeader>

      <div
        ref="dropzone"
        class="text-primary/80 h-24 w-full cursor-pointer content-center rounded-lg border-2 border-dashed text-center"
        :class="isOverDropZone ? 'border-blue-500 text-blue-500' : 'border-primary/90'"
        @click="openDialog"
      >
        <template v-if="isOverDropZone">Drop it on me!</template>
        <template v-else>Drop CSV file(s) here</template>
      </div>

      <ul v-if="files.length > 0" class="flex w-full flex-row flex-wrap gap-1">
        <li
          v-for="file in files"
          :key="file.name"
          class="relative w-26 truncate rounded-md border px-1.5 text-nowrap"
        >
          {{ file.name }}
        </li>
      </ul>

      <Label class="cursor-pointer">
        <Checkbox v-model="clearExisting" />
        Clear existing entries
      </Label>

      <DialogFooter class="flex justify-items-end">
        <Button variant="outline" type="submit" class="cursor-pointer" @click="submit"
          >Submit</Button
        >
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { LoaderCircleIcon, UploadIcon } from '@lucide/vue';
import { Button } from './ui/button';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogHeader,
  DialogFooter,
} from './ui/dialog';
import DialogDescription from './ui/dialog/DialogDescription.vue';
import { useDropZone, useFileDialog } from '@vueuse/core';
import { computed, ref, useTemplateRef, type ComputedRef } from 'vue';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';
import { useSpellsStore } from '@/stores/spells';

const store = useSpellsStore();
const dropzoneRef = useTemplateRef('dropzone');
const clearExisting = ref(false);
const loading = ref(false);
const dialogOpen = ref(false);

const { files: dropzoneFiles, isOverDropZone } = useDropZone(dropzoneRef, {
  multiple: true,
  dataTypes: ['text/csv'],
});

const {
  files: dialogFiles,
  open: openDialog,
  reset: resetDialog,
} = useFileDialog({
  accept: 'text/csv',
  directory: false,
  multiple: true,
});

const files: ComputedRef<File[]> = computed(() => {
  return [...(dropzoneFiles.value ?? []), ...(dialogFiles.value ?? [])];
});

async function submit() {
  if (clearExisting.value) {
    store.allSpells = {};
    store.removeAllCards();
  }

  const promises = files.value.map(
    (file) =>
      new Promise(async (resolve) => {
        resolve(await store.loadFromFile(file));
      }),
  );

  loading.value = true;
  await Promise.all(promises);
  loading.value = false;

  dialogOpen.value = false;

  // Reset modal state
  resetDialog();
  dropzoneFiles.value = [];
  clearExisting.value = false;
}
</script>
