import { defineStore } from 'pinia';
import { useFetch } from '@vueuse/core';
import type { IndexSpell, Spell } from '@/types/Spell';
import { onMounted, ref, type Ref, type ShallowRef } from 'vue';
import { toast } from 'vue-sonner';
import { toPng } from 'html-to-image';
import download from 'downloadjs';

const apiBaseUrl = 'https://www.dnd5eapi.co/api/2014';

export const useSpellsStore = defineStore(
  'spells',
  () => {
    const allSpells: Ref<IndexSpell[]> = ref([]);

    async function init() {
      const allSpellsResponse = await useFetch(`${apiBaseUrl}/spells`).get().json();

      if (allSpellsResponse.error.value) {
        toast.error(allSpellsResponse.error.value);
        return;
      }

      allSpells.value = allSpellsResponse.data.value!.results as IndexSpell[];
      toast.success('All spells loaded');
    }

    onMounted(() => {
      init();
    });

    const loadedSpells: Ref<Record<string, Spell>> = ref({});

    async function loadSpell(index: string) {
      // We already know this spell
      if (loadedSpells.value[index]) {
        toast.info(`${loadedSpells.value[index].name} is already loaded`);
        return;
      }

      // Spells haven't finished loading yet
      if (allSpells.value.length === 0) {
        toast.warning("Spell list hasn't finished loading yet, please try again later");
        return;
      }

      // Spell does not exist
      if (!allSpells.value.find((spell: IndexSpell) => spell.index === index)) {
        toast.error(`Unknown spell index "${index}"`);
        return;
      }

      const spellResponse = await useFetch(`${apiBaseUrl}/spells/${index}`).get().json();

      if (spellResponse.error.value) {
        console.error(spellResponse.error.value);
        return 'Something went wrong loading the spell! See console for error';
      }

      const spell = spellResponse.data.value as Spell;

      loadedSpells.value[index] = spell;

      toast.success(`Spell ${spell.name} loaded!`);
    }

    async function downloadCard(index: string, showToast: boolean = true) {
      const element = document.getElementById(`spell-card-${index}`);
      if (!element) {
        toast.error(`Failed to find card element for "${index}"`);
        return;
      }

      const png = await toPng(element);
      const fileName = `spellcard-${index}.png`;

      if (showToast) toast.info(`Downloading spell "${fileName}"`);

      download(png, fileName);
    }

    function removeCard(index: string) {
      delete loadedSpells.value[index];
    }

    function removeAllCards() {
      loadedSpells.value = {};
    }

    async function loadFromFile(file: File): Promise<void> {
      // TODO: Read CSV
      const text = await file.text();
      console.log(text.length);
    }

    return {
      allSpells,
      loadedSpells,
      loadSpell,
      downloadCard,
      removeCard,
      removeAllCards,
      loadFromFile,
    };
  },
  {
    persist: {
      storage: localStorage,
    },
  },
);
