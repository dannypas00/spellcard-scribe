<template>
  <div class="container mx-auto my-24">
    <div class="flex w-full justify-between">
      <form @submit.prevent="searchSpell" class="mb-8">
        <Input placeholder="Search for spell" class="w-xs mr-1" v-model="spellQuery" />
        <Button submit variant="default">Search</Button>
      </form>

      <div @click="downloadAllSpells">
        <Button
          v-if="Object.values(loadedSpells).length > 0"
          class="cursor-pointer"
          title="Download card as PNG"
        >
          <DownloadIcon />
          Download all cards
        </Button>
      </div>
    </div>

    <div class="grid grid-cols-4 gap-4">
      <SpellCard
        v-for="spell in loadedSpells"
        :ref="`cards-${spell.index}`"
        :key="spell.index"
        :spell
      />
    </div>
  </div>

  <Toaster rich-colors />
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';
import SpellCard from './components/SpellCard.vue';
import Button from './components/ui/button/Button.vue';
import Input from './components/ui/input/Input.vue';
import { useSpellsStore } from './stores/spells';
import { Toaster } from './components/ui/sonner';
import { DownloadIcon } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

const { loadedSpells, loadSpell, downloadCard } = useSpellsStore();

const spellQuery = ref('fire-bolt');

async function searchSpell() {
  await loadSpell(spellQuery.value);
}

function downloadAllSpells() {
  console.log('Downloading all spells');
  Object.keys(loadedSpells).forEach((key) => {
    downloadCard(key, false);
  });

  toast.success('Finished downloading all cards');
}
</script>
