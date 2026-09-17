<template>
  <div class="relative">
    <div
      class="ratio-2.5-3.5 flex h-134 w-96 flex-col gap-6 p-3"
      :class="[{ 'rounded-xl': settings.cardRounding }, color.bg]"
      :id="`spell-card-${props.spell.index}`"
    >
      <span
        class="w-full rounded-t-lg rounded-b-xs bg-white text-center text-xl font-black"
        :class="[settings.contentRounding ? 'rounded-t-lg' : 'rounded-t-xs', color.title]"
      >
        {{ spell.name }}
      </span>

      <span class="-my-6 h-4.5 w-full text-center text-xs text-white">
        {{ spell.classification }}
      </span>

      <div
        class="grid grid-cols-2 grid-rows-2 gap-1 *:rounded-xs *:bg-white *:px-0.5 *:py-1 *:pt-1 *:text-center *:leading-4 *:text-nowrap"
      >
        <p>
          <span class="font-bold tracking-wide" :class="color.text">CASTING TIME</span>
          <br />
          <span class="text-xs font-semibold">{{ spell.casting_time }}</span>
        </p>

        <p>
          <span class="font-bold tracking-wide" :class="color.text">RANGE</span>
          <br />
          <span class="text-xs font-semibold">{{ spell.range }}</span>
        </p>

        <p>
          <span class="font-bold tracking-wide" :class="color.text">COMPONENTS</span>
          <br />
          <span class="text-xs font-semibold">
            {{ spell.components }}
          </span>
        </p>

        <p>
          <span class="font-bold tracking-wide" :class="color.text">DURATION</span>
          <br />
          <span class="text-xs font-semibold">{{ spell.duration }}</span>
        </p>
      </div>

      <span class="-my-6 h-4.5 w-full text-xs text-white">
        {{ spell.material }}
      </span>

      <p
        class="flex grow flex-col gap-2 overflow-hidden rounded-t-xs bg-white p-2 text-xs"
        :class="settings.contentRounding ? 'rounded-b-lg' : 'rounded-b-xs'"
      >
        <template v-for="line in spell.description" :key="line">{{ line }}<br /></template>
      </p>

      <span class="text-md -mt-6 -mb-2 p-1 text-white">
        {{ spell.class_list }}
      </span>
    </div>

    <div
      class="absolute -right-2 bottom-0.5 text-white"
      @click="() => store.downloadCard(spell.index)"
    >
      <Button variant="ghost" class="cursor-pointer" title="Download card as PNG">
        <DownloadIcon />
      </Button>
    </div>

    <div class="absolute top-1 -right-2" @click="() => store.removeCard(spell.index)">
      <Button variant="ghost" class="text-destructive cursor-pointer" title="Download card as PNG">
        <TrashIcon />
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import Button from './ui/button/Button.vue';
import { DownloadIcon, TrashIcon } from 'lucide-vue-next';
import { useSpellsStore } from '@/stores/spells';
import { useSettingsStore } from '@/stores/settings';
import { computed } from 'vue';
import { colorClass } from '@/utils/colors';

export type SpellCardData = {
  index: string;
  name: string;
  level: number;
  classification: string;
  casting_time: string;
  range: string;
  components: string;
  duration: string;
  material: string | null;
  description: string[];
  class_list: string;
};

const props = defineProps<{
  spell: SpellCardData;
}>();

const store = useSpellsStore();
const settings = useSettingsStore();

const color = computed(() => colorClass(settings.cardColor));
</script>
