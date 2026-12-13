<template>
  <div class="container mx-auto mt-8 mb-24">
    <header class="mb-6 flex items-center justify-between px-4">
      <span>
        <h1 class="-mb-1 text-3xl font-bold">Spellscribe</h1>
        <small class="text-neutral-600">By dannypas00</small>
      </span>

      <a
        href="https://github.com/dannypas00/spellcard-scribe"
        class="w-blue-800 ml-4"
        target="_blank"
      >
        <!-- GitHub icon (simpleicons.org) -->
        <svg
          fill="#181717"
          role="img"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
          class="mr-0.5 inline w-4 align-baseline"
        >
          <title>GitHub</title>
          <path
            d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
          />
        </svg>
        Check me out on GitHub
      </a>
    </header>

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

        <div v-if="Object.values(store.loadedSpells).length > 0" @click="store.removeAllCards">
          <Button variant="destructive" class="cursor-pointer" title="Download card as PNG">
            <TrashIcon />
            Clear selection
          </Button>
        </div>

        <div v-if="Object.values(store.loadedSpells).length > 0" @click="startDownload">
          <Button class="cursor-pointer" title="Download cards as PDF">
            <PrinterIcon />
            Download printable PDF
          </Button>
        </div>
      </div>
    </div>

    <div
      class="-mx-12 flex flex-row flex-wrap justify-center gap-4"
      v-if="Object.values(store.loadedSpells).length > 0"
    >
      <div
        class="flex flex-row flex-wrap justify-center gap-1 md:flex-nowrap"
        v-for="spell in store.loadedSpells"
        :key="spell.index"
      >
        <SpellCard :spell side="front" />
        <SpellCard v-if="settings.includeBack" :spell side="back" />
      </div>
    </div>

    <Empty v-else class="mx-4 border border-solid">
      <EmptyHeader>
        <EmptyTitle>No spells selected yet</EmptyTitle>
      </EmptyHeader>
      <EmptyDescription>
        Use the drop down in the top left to select which spells to print.
      </EmptyDescription>
    </Empty>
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
import Multiselect from 'vue-multiselect';
import FileUploadDialog from './components/FileUploadDialog.vue';
import { createPdf } from '@/utils/pdfgenerator';
import { useSettingsStore } from './stores/settings';
import SettingsDialog from './components/SettingsDialog.vue';
import { LoaderCircleIcon, PrinterIcon, TrashIcon } from '@lucide/vue';
import { ref } from 'vue';
import { Dialog, DialogOverlay } from './components/ui/dialog';
import { DialogPortal } from 'reka-ui';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';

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
