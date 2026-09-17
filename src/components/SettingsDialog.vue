<template>
  <Dialog>
    <DialogTrigger>
      <Button variant="outline" class="cursor-pointer">
        <SettingsIcon />
      </Button>
    </DialogTrigger>

    <DialogContent>
      <DialogHeader>
        <DialogTitle>Change settings</DialogTitle>
        <DialogDescription>
          Change how the spell cards are exported to PDF and printed
        </DialogDescription>
      </DialogHeader>

      <div class="flex flex-col gap-4 *:cursor-pointer">
        <Label>
          <Switch v-model="settings.cardRounding" />
          <span>
            Round card corners
            <br />
            <span class="text-primary/70">Looks better but difficult to cut out</span>
          </span>
        </Label>

        <Label>
          <Switch v-model="settings.contentRounding" />
          <span>
            Card content rounding
            <br />
            <span class="text-primary/70">
              Recommended if you're rounding corners with a corner punch or card rounding setting
            </span>
          </span>
        </Label>

        <Label>
          <Switch v-model="settings.cropLines" />
          <span>
            Add crop lines to PDF
            <br />
            <span class="text-primary/70">
              This makes cutting on a cutting machine much easier
            </span>
          </span>
        </Label>

        <Label>
          <Switch v-model="settings.includeBack" />
          <span>
            Include card backs
            <br />
            <span class="text-primary/70">
              These will print on a separate sheet that will need to be glued to the back of the
              card fronts sheet
            </span>
          </span>
        </Label>

        <Multiselect :options="CardColorOptions" v-model="settings.cardColor">
          <template #option="{ option }">
            <div class="inline-block h-3 w-4.5 rounded-xs" :class="colorClass(option).bg" />
            {{ CardColor[option] }}
          </template>

          <template #singleLabel="{ option }">
            <div class="inline-block h-3 w-4.5 rounded-xs" :class="colorClass(option).bg" />
            {{ CardColor[option] }}
          </template>
        </Multiselect>
      </div>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { SettingsIcon } from '@lucide/vue';
import { Button } from './ui/button/index.ts';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogHeader,
  DialogDescription,
} from './ui/dialog/index.ts';
import { useSettingsStore } from '@/stores/settings';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import Multiselect from 'vue-multiselect';
import { CardColor, CardColorOptions, colorClass } from '@/utils/colors';

const settings = useSettingsStore();
</script>
