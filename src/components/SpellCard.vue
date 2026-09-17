<template>
  <div class="relative">
    <div
      class="ratio-2.5-3.5 flex h-134 w-96 flex-col gap-6 rounded-xl bg-blue-700 p-3"
      :id="`spell-card-${props.spell.index}`"
    >
      <span
        class="w-full rounded-t-lg rounded-b-xs bg-white text-center text-xl font-black text-blue-700"
      >
        {{ spell.name }}
      </span>

      <span class="-my-6 w-full p-1 text-center text-white">
        <template v-if="spell.level === 0">{{ spell.school.name }} cantrip</template>
        <template v-else>Level {{ spell.level }} {{ spell.school.name }} spell</template>
      </span>

      <div
        class="grid grid-cols-2 grid-rows-2 gap-1 *:rounded-xs *:bg-white *:px-2 *:pb-1 *:text-center"
      >
        <p>
          <span class="font-bold tracking-wide text-blue-500">CASTING TIME</span>
          <br />
          <span>{{ spell.casting_time }}</span>
        </p>

        <p>
          <span class="font-bold tracking-wide text-blue-500">RANGE</span>
          <br />
          <span>{{ spell.range }}</span>
        </p>

        <p>
          <span class="font-bold tracking-wide text-blue-500">COMPONENTS</span>
          <br />
          <span>
            {{ spell.components.join(', ') }}
          </span>
        </p>

        <p>
          <span class="font-bold tracking-wide text-blue-500">DURATION</span>
          <br />
          <span>{{ spell.duration }}</span>
        </p>
      </div>

      <span class="-my-6 w-full p-1 text-xs text-white">{{ spell.material }}</span>

      <p
        class="flex grow flex-col gap-2 overflow-hidden rounded-t-xs rounded-b-lg bg-white p-2 text-xs"
      >
        <template v-for="line in spell.desc" :key="line">{{ line }}<br /></template>
      </p>

      <span class="-mt-6 p-1 text-white">{{ classList }}</span>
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
import type { Spell } from '@/types/Spell';
import Button from './ui/button/Button.vue';
import { DownloadIcon, TrashIcon } from 'lucide-vue-next';
import { useSpellsStore } from '@/stores/spells';

const props = defineProps<{
  spell: Spell;
}>();

const store = useSpellsStore();

const classList = props.spell.classes.map((entry) => entry.name).join(', ');
</script>
