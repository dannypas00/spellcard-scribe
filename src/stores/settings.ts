import { CardColor } from '@/utils/colors';
import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useSettingsStore = defineStore(
  'settings',
  () => {
    const cardRounding = ref(false);
    const contentRounding = ref(false);
    const cropLines = ref(true);
    const includeBack = ref(false);
    const cardColor = ref(CardColor.Red);

    return {
      cardRounding,
      contentRounding,
      cropLines,
      includeBack,
      cardColor,
    };
  },
  {
    persist: {
      storage: localStorage,
    },
  },
);
