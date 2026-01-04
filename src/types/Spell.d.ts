export enum Component {
  Verbal = 'V',
  Somatic = 'S',
  Material = 'M',
}

export type Spell = IndexSpell & {
  desc: string[];
  higher_level: string[];
  range: string;
  components: Component[];
  material: string;
  area_of_effect: {
    size: number;
    type: Array<'sphere' | 'cone' | 'cylinder' | 'line' | 'cube'>;
  };
  ritual: boolean;
  duration: string;
  concentration: boolean;
  casting_time: string;
  level: number;
  attack_type: string;
  damage: {
    damage_type: {
      index: string;
      name: string;
      url: string;
    };
    damage_at_character_level: Record<number, string>;
    damage_at_slot_level: Record<number, string>;
  };
  school: {
    index: string;
    name: string;
    url: string;
  };
  classes: {
    index: string;
    name: string;
    url: string;
  }[];
  subclasses: {
    index: string;
    name: string;
    url: string;
  }[];
};

export type IndexSpell = {
  index: string;
  name: string;
  url: string;
  updated_at: string;
};
