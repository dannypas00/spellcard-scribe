import type { SpellCardData } from '@/components/SpellCard.vue';
import _ from 'lodash';

export function rowToSpellData(row: Array<string>): SpellCardData {
  const [
    level,
    name,
    classification,
    casting_time,
    range,
    components,
    duration,
    description,
    class_list,
  ] = row;

  return {
    index: _.snakeCase(name),
    material: (description as string).match(/^\((.*?)\)/u)?.[1] ?? null,
    // Split on br tags and delete all other tags from text
    description: (description as string)
      .replace(/^(\(.*?\))/u, '')
      .split('<br>')
      .map((line) => line.replace(/<\/?[^>]+>/gi, '')),
    name: name as string,
    level: Number(level ?? 0),
    classification: classification as string,
    casting_time: casting_time as string,
    range: range as string,
    components: components as string,
    duration: duration as string,
    class_list: class_list?.replace(/\s*\(.*?\)/g, '') as string,
  };
}

export function spellDataToRow(spell: SpellCardData): Array<string> {
  return [
    spell.level,
    spell.name,
    spell.classification,
    spell.casting_time,
    spell.range,
    spell.components,
    spell.duration,
    spell.description,
    spell.class_list,
  ].map(String);
}
