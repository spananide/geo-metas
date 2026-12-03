export type Continent = 'europa' | 'amerika' | 'asien' | 'ozeanien' | 'afrika';
export type Coverage = 'offiziell' | 'teilweise' | 'nur-trekker' | 'unsicher';
export type Difficulty = 'einsteiger' | 'fortgeschritten' | 'profi';
export type Reliability = 'sicher' | 'meistens' | 'unsicher';

export interface Country {
  id: string;
  name: string;
  aliases: string[];
  continent: Continent;
  region: string;
  coverage: Coverage;
  phone: string;
  tld: string;
  drivingSide: 'rechts' | 'links';
  hemisphere: 'N' | 'S' | 'beide';
  languages: string[];
  script: string;
  specialChars: string[];
  pos: [number, number];
}

export interface Category {
  id: string;
  name: string;
  description: string;
  order: number;
  core: boolean;
}

export type LineStyle = 'durchgezogen' | 'gestrichelt' | 'doppelt' | 'keine';

export type Visual =
  | {
      type: 'plate';
      bg: string;
      text: string;
      band?: 'eu' | string;
      code?: string;
      sample?: string;
      rearBg?: string;
      shape?: 'lang' | 'kurz' | 'us';
      top?: string;
      topText?: string;
    }
  | {
      type: 'bollard';
      body: string;
      cap?: string;
      band?: string;
      reflector: string;
      shape?: 'rund' | 'eckig' | 'flach';
    }
  | {
      type: 'marking';
      center: { color: string; style: LineStyle };
      edge: { color: string; style: LineStyle };
    }
  | {
      type: 'sign';
      shape: 'dreieck' | 'kreis' | 'raute' | 'rechteck' | 'achteck';
      bg: string;
      border: string;
      label?: string;
    }
  | {
      type: 'chevron';
      bg: string;
      fg: string;
    };

export interface MetaImage {
  src: string;
  credit: string;
  license: string;
  page: string;
  clue?: [number, number, number, number];
  source?: 'mapillary' | 'commons';
}

export interface Meta {
  id: string;
  country: string;
  category: string;
  region?: string | null;
  difficulty: Difficulty;
  reliability: Reliability;
  title: string;
  text: string;
  mnemonic?: string;
  confusions?: { country: string; hint: string }[];
  visual?: Visual;
  image?: MetaImage | null;
  photos?: MetaImage[];
  source?: string; // URL of the guide/article the fact comes from
}

export const CONTINENT_LABEL: Record<Continent, string> = {
  europa: 'Europa',
  amerika: 'Amerika',
  asien: 'Asien',
  ozeanien: 'Ozeanien',
  afrika: 'Afrika',
};

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  einsteiger: 'Einsteiger',
  fortgeschritten: 'Fortgeschritten',
  profi: 'Profi',
};

export const RELIABILITY_LABEL: Record<Reliability, string> = {
  sicher: 'Sicher',
  meistens: 'Meistens',
  unsicher: 'Unsicher',
};

export const COVERAGE_LABEL: Record<Coverage, string> = {
  offiziell: 'Offiziell',
  teilweise: 'Teilweise',
  'nur-trekker': 'Nur Trekker',
  unsicher: 'Unsicher',
};
