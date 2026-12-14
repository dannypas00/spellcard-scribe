<template>
  <div>
    <DropdownMenu>
      <DropdownMenuTrigger as-child>
        <Button class="cursor-pointer"><DownloadIcon /> Download</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent class="*:cursor-pointer" align="start">
        <DropdownMenuItem @click="downloadPdf"><PrinterIcon /> Printable PDF</DropdownMenuItem>
        <DropdownMenuItem @click="downloadCsv"><FileIcon /> Importable CSV</DropdownMenuItem>
        <DropdownMenuItem @click="downloadPngs"><ImageIcon /> Separate PNGs</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>

    <LoadingDialog v-model="loading" />
  </div>
</template>

<script setup lang="ts">
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DownloadIcon, FileIcon, ImageIcon, PrinterIcon } from 'lucide-vue-next';
import { Button } from './ui/button';
import LoadingDialog from './LoadingDialog.vue';
import { ref } from 'vue';
import { useSpellsStore } from '@/stores/spells';
import { useSettingsStore } from '@/stores/settings';
import { createPdf } from '@/utils/pdfgenerator';
import Zip from 'jszip';
import download from 'downloadjs';
import { spellDataToRow } from '@/utils/csvparser';
import papaparse from 'papaparse';

const store = useSpellsStore();
const settings = useSettingsStore();
const loading = ref(false);

async function gatherCardPngs(): Promise<{
  cards: Record<string, string>;
  backs: Record<string, string> | null;
}> {
  const cards: Record<string, string> = {};
  const backs: Record<string, string> | null = settings.includeBack ? {} : null;

  for (const key in store.loadedSpells) {
    const card = await store.getPng(key, false);

    if (!card) break;

    cards[key] = card;

    if (backs) {
      const back = await store.getPng(key, true);

      if (back) {
        backs[key] = back;
      }
    }
  }

  return { cards, backs };
}

async function downloadPdf() {
  loading.value = true;
  const { cards, backs } = await gatherCardPngs();
  await createPdf(Object.values(cards), settings.cropLines, backs ? Object.values(backs) : null);
  loading.value = false;
}

async function downloadCsv() {
  loading.value = true;

  const rows = Object.values(store.loadedSpells).map(spellDataToRow);
  const csv = papaparse.unparse(rows, { quotes: true, delimiter: ';' });
  download(csv, 'spellcards.csv');

  loading.value = false;
}

async function downloadPngs() {
  loading.value = true;
  const { cards, backs } = await gatherCardPngs();

  const zip = new Zip();

  for (const key in cards) {
    if (!Object.hasOwn(cards, key)) continue;

    const png: Blob = await (await fetch(cards[key]!)).blob();

    zip.file(`${key}_front.png`, png);
  }

  for (const key in backs) {
    if (!Object.hasOwn(backs, key)) continue;

    const png: Blob = await (await fetch(backs[key]!)).blob();

    zip.file(`${key}_back.png`, png);
  }

  download(await zip.generateAsync({ type: 'blob' }), 'spellcards.zip');

  loading.value = false;
}
</script>
