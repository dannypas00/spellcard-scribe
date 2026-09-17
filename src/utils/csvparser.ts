import type { SpellCardData } from '@/components/SpellCard.vue';
import papaparse from 'papaparse';
import _ from 'lodash';

export async function splitCsv(file: File): Promise<string[]> {
  return papaparse.parse(file, {});
}

export function rowToSpellData(row: Array<string>): SpellCardData {
  console.log(row);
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
    description: (description as string).replace(/^(\(.*?\))/u, '').split('<br>'),
    name: name as string,
    level: Number(level ?? 0),
    classification: classification as string,
    casting_time: casting_time as string,
    range: range as string,
    components: components as string,
    duration: duration as string,
    class_list: class_list as string,
  };
}
