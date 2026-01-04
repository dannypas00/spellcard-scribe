<template>
  <div class="relative">
    <div
      class="w-96 h-134 rounded-xl ratio-2.5-3.5 bg-blue-700 p-2 flex flex-col gap-6"
      :id="`spell-card-${props.spell.index}`"
    >
      <span
        class="bg-white text-xl text-blue-700 font-black text-center rounded-t-lg rounded-b-xs w-full"
      >
        {{ spell.name }}
      </span>

      <span class="text-white -my-6 p-1 w-full text-center">
        <template v-if="spell.level === 0">{{ spell.school.name }} cantrip</template>
        <template v-else>Level {{ spell.level }} {{ spell.school.name }} spell</template>
      </span>

      <div
        class="grid grid-cols-2 grid-rows-2 gap-1 *:bg-white *:rounded-xs *:px-2 *:pb-1 *:text-center"
      >
        <p>
          <span class="text-blue-500 font-bold tracking-wide">CASTING TIME</span>
          <br />
          <span>{{ spell.casting_time }}</span>
        </p>

        <p>
          <span class="text-blue-500 font-bold tracking-wide">RANGE</span>
          <br />
          <span>{{ spell.range }}</span>
        </p>

        <p>
          <span class="text-blue-500 font-bold tracking-wide">COMPONENTS</span>
          <br />
          <span>
            {{ spell.components.join(', ') }}
          </span>
        </p>

        <p>
          <span class="text-blue-500 font-bold tracking-wide">DURATION</span>
          <br />
          <span>{{ spell.duration }}</span>
        </p>
      </div>

      <span class="text-white -my-6 p-1 w-full">{{ spell.material }}</span>

      <p
        class="bg-white p-2 flex-col gap-2 flex rounded-t-xs rounded-b-lg grow text-xs overflow-hidden"
      >
        <template v-for="line in spell.desc" :key="line">{{ line }}<br /></template>
      </p>

      <span class="-mt-6 p-1 text-white">{{ classList }}</span>
    </div>

    <div class="absolute bottom-0.5 -right-2" @click="() => downloadCard(spell.index)">
      <Button variant="ghost" class="cursor-pointer" title="Download card as PNG">
        <DownloadIcon />
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Spell } from '@/types/Spell';
import Button from './ui/button/Button.vue';
import { DownloadIcon } from 'lucide-vue-next';
import { useSpellsStore } from '@/stores/spells';

const props = defineProps<{
  spell: Spell;
}>();

const { downloadCard } = useSpellsStore();

const classList = props.spell.classes.map((entry) => entry.name).join(', ');
</script>
