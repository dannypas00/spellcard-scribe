import { defineStore } from 'pinia';
import { useFetch } from '@vueuse/core';
import type { IndexSpell, Spell } from '@/types/Spell';
import { onMounted, ref, type Ref } from 'vue';
import { toast } from 'vue-sonner';
import { toPng, toSvg } from 'html-to-image';
import download from 'downloadjs';
import type { SpellCardData } from '@/components/SpellCard.vue';
import _ from 'lodash';
import papaparse from 'papaparse';
import { rowToSpellData } from '@/utils/csvparser';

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

    function spellToSpellData(spell: Spell): SpellCardData {
      return {
        index: spell.index,
        name: spell.name,
        level: spell.level,
        classification:
          spell.level === 0
            ? `${spell.school.name} cantrip`
            : `Level ${spell.level} ${spell.school.name}`,
        casting_time: spell.casting_time,
        range: spell.range,
        components: spell.components.join(', '),
        duration: spell.duration,
        material: spell.material,
        description: spell.desc,
        class_list: _.map(spell.classes, 'name').join(', '),
      };
    }

    const loadedSpells: Ref<Record<string, SpellCardData>> = ref({});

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

      loadedSpells.value[index] = spellToSpellData(spell);

      toast.success(`Spell ${spell.name} loaded!`);
    }

    async function getPng(index: string): Promise<string | null> {
      const element = document.getElementById(`spell-card-${index}`);
      if (!element) {
        return null;
      }

      return await toPng(element, { pixelRatio: 5 });
    }

    async function getSvg(index: string): Promise<string | null> {
      const element = document.getElementById(`spell-card-${index}`);
      if (!element) {
        return null;
      }

      return await toSvg(element);
    }

    async function downloadCard(index: string, showToast: boolean = true) {
      const png = await getPng(index);
      if (!png) {
        toast.error(`Failed to find card element for "${index}"`);
        return;
      }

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
      papaparse.parse(file, {
        skipEmptyLines: true,
        step: function (results) {
          if (!Array.isArray(results.data) || results.data.length < 9) {
            return;
          }

          const spell = rowToSpellData(results.data as string[]);
          loadedSpells.value[spell.index] = spell;
        },
      });
    }

    return {
      allSpells,
      loadedSpells,
      loadSpell,
      getPng,
      getSvg,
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
