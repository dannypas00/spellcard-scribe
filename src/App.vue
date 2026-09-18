<template>
  <div class="container mx-auto my-24">
    <div class="mb-6 flex w-full flex-wrap items-center justify-between gap-4 px-4">
      <Multiselect
        :close-on-select="false"
        :options="Object.values(store.allSpells)"
        track-by="index"
        label="name"
        multiple
        class="max-w-sm"
        :limit="3"
        :model-value="Object.values(store.loadedSpells)"
        @select="store.selectSpell"
      />

      <div class="flex flex-wrap gap-2">
        <SettingsDialog />

        <FileUploadDialog />

        <div @click="store.removeAllCards">
          <Button
            v-if="Object.values(store.loadedSpells).length > 0"
            variant="destructive"
            class="cursor-pointer"
            title="Download card as PNG"
          >
            <TrashIcon />
            Clear selection
          </Button>
        </div>

        <div @click="startDownload">
          <Button
            v-if="Object.values(store.loadedSpells).length > 0"
            class="cursor-pointer"
            title="Download cards as PDF"
          >
            <PrinterIcon />
            Download printable PDF
          </Button>
        </div>
      </div>
    </div>

    <div class="-mx-12 flex flex-row flex-wrap justify-center gap-4">
      <div
        class="flex flex-row flex-wrap justify-center gap-1 md:flex-nowrap"
        v-for="spell in store.loadedSpells"
        :key="spell.index"
      >
        <SpellCard :spell side="front" />
        <SpellCard v-if="settings.includeBack" :spell side="back" />
      </div>
    </div>
  </div>

  <Dialog v-model:open="loading">
    <DialogPortal>
      <DialogOverlay />
      <div
        v-if="loading"
        class="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 active:reset fixed top-[50%] left-[50%] z-50 mt-2 w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] rounded-lg p-6 text-center text-2xl font-bold text-white duration-200 select-none sm:max-w-xl"
      >
        <LoaderCircleIcon class="mr-1 mb-2 inline-block animate-spin" />
        Generating printable PDF, please wait...
      </div>
    </DialogPortal>
  </Dialog>

  <Toaster rich-colors />
</template>

<script setup lang="ts">
import SpellCard from './components/SpellCard.vue';
import Button from './components/ui/button/Button.vue';
import { useSpellsStore } from './stores/spells';
import { Toaster } from './components/ui/sonner';
import { toast } from 'vue-sonner';
import Multiselect from 'vue-multiselect';
import FileUploadDialog from './components/FileUploadDialog.vue';
import { createPdf } from '@/utils/pdfgenerator';
import { useSettingsStore } from './stores/settings';
import SettingsDialog from './components/SettingsDialog.vue';
import { LoaderCircleIcon, PrinterIcon, TrashIcon } from '@lucide/vue';
import { ref } from 'vue';
import { Dialog, DialogOverlay } from './components/ui/dialog';
import { DialogPortal } from 'reka-ui';
import { start } from 'repl';

const store = useSpellsStore();
const settings = useSettingsStore();
const loading = ref(false);

function startDownload() {
  loading.value = true;

  downloadAllCards().then(() => (loading.value = false));
}

async function downloadAllCards() {
  const cards: string[] = [];
  const backs: string[] | null = settings.includeBack ? [] : null;

  for (const key in store.loadedSpells) {
    const card = await store.getPng(key, false);

    if (!card) break;

    cards.push(card);

    if (Array.isArray(backs)) {
      const back = await store.getPng(key, true);

      if (back) backs.push(back);
    }
  }

  await createPdf(cards, settings.cropLines, backs);
}
</script>
