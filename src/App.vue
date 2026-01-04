<template>
  <div class="container mx-auto my-24">
    <form @submit.prevent="searchSpell" class="mb-8">
      <Input placeholder="Search for spell" class="w-xs mr-1" v-model="spellQuery" />
      <Button submit variant="default">Search</Button>
    </form>

    <div class="grid grid-cols-4 gap-4">
      <SpellCard v-for="spell in loadedSpells" :key="spell.index" :spell />
    </div>
  </div>

  <Toaster rich-colors />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import SpellCard from './components/SpellCard.vue';
import Button from './components/ui/button/Button.vue';
import Input from './components/ui/input/Input.vue';
import { useSpellsStore } from './stores/spells';
import { Toaster } from './components/ui/sonner';

const { allSpells, loadedSpells, loadSpell } = useSpellsStore();

const spellQuery = ref('fire-bolt');

async function searchSpell() {
  await loadSpell(spellQuery.value);
}
</script>
