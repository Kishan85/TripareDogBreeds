export type Range = {
  min: number;
  max: number;
};

export type BreedOrigin = {
  era?: string;
  region?: string;
  country?: string;
};

export type BreedCoat = {
  type?: string;
  colors?: string[];
  length?: string;
};

export type BreedTraits = {
  energy: number;
  barking: number;
  drooling: number;
  grooming: number;
  shedding: number;
  temperament: string[];
  trainability: number;
  good_with_dogs: number;
  exercise_minutes: number;
  apartment_friendly: number;
  good_with_children: number;
  good_with_strangers: number;
};

export type ImageAttribution = {
  author?: string;
  license?: string;
  license_url?: string;
  source?: string;
  source_url?: string;
};

export type BreedImage = {
  id: string;
  url: string;
  thumb: string;
  medium: string;
  large: string;
  attribution?: ImageAttribution;
};

export type BreedSource = {
  url: string;
  title: string;
};

export type BreedAttributes = {
  name: string;
  description: string;
  life: Range;
  male_weight: Range;
  female_weight: Range;
  hypoallergenic: boolean;
  male_height?: Range;
  female_height?: Range;
  origin?: BreedOrigin;
  coat?: BreedCoat;
  traits: BreedTraits;
  other_names?: string[];
  recognized_by?: string[];
  sources?: BreedSource[];
  images?: BreedImage[];
};

export type Breed = {
  id: string;
  type: 'breed';
  attributes: BreedAttributes;
  groupId: string | null;
};

export type Group = {
  id: string;
  type: 'group';
  name: string;
};

export type SizeBand = 'small' | 'medium' | 'large' | 'giant';

export type CoatLengthFilter = 'short' | 'medium' | 'long' | 'wire';

export type TraitKey =
  | 'good_with_children'
  | 'good_with_dogs'
  | 'good_with_strangers'
  | 'energy'
  | 'trainability'
  | 'apartment_friendly';

export type BreedFilters = {
  search: string;
  groupIds: string[];
  sizeBands: SizeBand[];
  coatLengths: CoatLengthFilter[];
  hypoallergenic: boolean | null;
  traitKey: TraitKey | null;
  traitMin: number;
};
