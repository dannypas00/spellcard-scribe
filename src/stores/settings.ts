import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useSettingsStore = defineStore(
  'settings',
  () => {
    const cardRounding = ref(false);
    const contentRounding = ref(false);
    const cropLines = ref(true);

    return {
      cardRounding,
      contentRounding,
      cropLines,
    };
  },
  {
    persist: {
      storage: localStorage,
    },
  },
);
