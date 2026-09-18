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

        <div @click="downloadAllCards">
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
import { PrinterIcon, TrashIcon } from '@lucide/vue';

const store = useSpellsStore();
const settings = useSettingsStore();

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

  createPdf(cards, settings.cropLines, backs);

  toast.success('Finished downloading printable PDF');
}
</script>
