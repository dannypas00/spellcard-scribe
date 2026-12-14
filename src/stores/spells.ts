import { defineStore } from 'pinia';
import { ref, type Ref } from 'vue';
import { toast } from 'vue-sonner';
import { toPng } from 'html-to-image';
import download from 'downloadjs';
import type { SpellCardData } from '@/components/SpellCard.vue';
import _ from 'lodash';
import papaparse from 'papaparse';
import { rowToSpellData } from '@/utils/csvparser';

export const useSpellsStore = defineStore(
  'spells',
  () => {
    const allSpells: Ref<Record<string, SpellCardData>> = ref({});

    const loadedSpells: Ref<Record<string, SpellCardData>> = ref({});

    function selectSpell(spell: SpellCardData): void {
      loadedSpells.value[spell.index] = spell;
    }

    async function getPng(index: string, back: boolean): Promise<string | null> {
      const element = document.getElementById(
        back ? `spell-card-${index}-back` : `spell-card-${index}`,
      );

      if (!element) {
        return null;
      }

      return await toPng(element, { pixelRatio: 5 });
    }

    async function downloadCard(index: string, showToast: boolean = true) {
      const png = await getPng(index, false);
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

          if (allSpells.value[spell.index] === undefined) {
            allSpells.value[spell.index] = spell;
            return;
          }

          const existing = (allSpells.value[spell.index]!.class_list ?? '').split(', ');
          existing.push(spell.class_list);
          spell.class_list = existing.sort().join(', ');

          allSpells.value[spell.index] = spell;
        },
      });
    }

    return {
      allSpells,
      loadedSpells,
      selectSpell,
      getPng,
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
