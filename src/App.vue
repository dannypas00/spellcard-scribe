<template>
  <div class="container mx-auto my-24">
    <div class="mb-6 flex w-full items-center justify-between">
      <Multiselect
        :options="store.allSpells"
        track-by="index"
        label="name"
        multiple
        class="max-w-sm"
        @select="searchSpell"
      />

      <div class="flex gap-1">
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
            Remove all cards
          </Button>
        </div>

        <div @click="downloadAllCards">
          <Button
            v-if="Object.values(store.loadedSpells).length > 0"
            class="cursor-pointer"
            title="Download cards as PDF"
          >
            <DownloadIcon />
            Print all cards
          </Button>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-4 gap-4">
      <SpellCard
        v-for="spell in store.loadedSpells"
        :ref="`cards-${spell.index}`"
        :key="spell.index"
        :spell
      />
    </div>
  </div>

  <Toaster rich-colors />
</template>

<script setup lang="ts">
import SpellCard from './components/SpellCard.vue';
import Button from './components/ui/button/Button.vue';
import { useSpellsStore } from './stores/spells';
import { Toaster } from './components/ui/sonner';
import { DownloadIcon, TrashIcon } from 'lucide-vue-next';
import { toast } from 'vue-sonner';
import Multiselect from 'vue-multiselect';
import type { IndexSpell } from './types/Spell';
import FileUploadDialog from './components/FileUploadDialog.vue';
import { createPdf } from '@/utils/pdfgenerator';
import { useSettingsStore } from './stores/settings';
import SettingsDialog from './components/SettingsDialog.vue';

const store = useSpellsStore();
const settings = useSettingsStore();

async function searchSpell(spell: IndexSpell) {
  await store.loadSpell(spell.index);
}

async function downloadAllCards() {
  const cards: string[] = [];

  for (const key in store.loadedSpells) {
    const card = await store.getPng(key);
    if (card) {
      console.log(card);

      cards.push(card);
    }
  }

  createPdf(cards, settings.cropLines);

  toast.success('Finished downloading all cards');
}
</script>
