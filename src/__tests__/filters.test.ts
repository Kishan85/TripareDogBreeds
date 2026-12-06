import {filterBreeds, groupBreedsByGroup} from '../utils/filters';
import {getSizeBand} from '../utils/sizeBands';
import type {Breed, BreedFilters, Group} from '../types/breed';

function makeBreed(
  overrides: Partial<Breed> & {
    name: string;
    groupId?: string | null;
    weight?: number;
    hypo?: boolean;
    coatLength?: string;
    coatType?: string;
    otherNames?: string[];
    children?: number;
  },
): Breed {
  const weight = overrides.weight ?? 12;
  return {
    id: overrides.id ?? overrides.name,
    type: 'breed',
    groupId: overrides.groupId ?? 'g1',
    attributes: {
      name: overrides.name,
      description: 'desc',
      life: {min: 10, max: 12},
      male_weight: {min: weight - 1, max: weight + 1},
      female_weight: {min: weight - 1, max: weight + 1},
      hypoallergenic: overrides.hypo ?? false,
      coat: {
        length: overrides.coatLength ?? 'short',
        type: overrides.coatType ?? 'double',
      },
      traits: {
        energy: 3,
        barking: 3,
        drooling: 1,
        grooming: 2,
        shedding: 2,
        temperament: ['friendly'],
        trainability: 3,
        good_with_dogs: 3,
        exercise_minutes: 40,
        apartment_friendly: 3,
        good_with_children: overrides.children ?? 3,
        good_with_strangers: 3,
      },
      other_names: overrides.otherNames ?? [],
      images: [],
    },
  };
}

const baseFilters: BreedFilters = {
  search: '',
  groupIds: [],
  sizeBands: [],
  coatLengths: [],
  hypoallergenic: null,
  traitKey: null,
  traitMin: 3,
};

describe('size bands', () => {
  it('classifies weight into expected buckets', () => {
    expect(getSizeBand(makeBreed({name: 'tiny', weight: 5}))).toBe('small');
    expect(getSizeBand(makeBreed({name: 'mid', weight: 18}))).toBe('medium');
    expect(getSizeBand(makeBreed({name: 'big', weight: 32}))).toBe('large');
    expect(getSizeBand(makeBreed({name: 'huge', weight: 50}))).toBe('giant');
  });
});

describe('filterBreeds', () => {
  const breeds = [
    makeBreed({
      name: 'Affenpinscher',
      otherNames: ['Monkey Terrier'],
      hypo: true,
      coatType: 'wire',
      coatLength: 'short',
      weight: 5,
      children: 4,
      groupId: 'toy',
    }),
    makeBreed({
      name: 'Afghan Hound',
      coatLength: 'long',
      weight: 25,
      children: 2,
      groupId: 'hound',
    }),
  ];

  it('searches by name and other_names', () => {
    expect(
      filterBreeds(breeds, {...baseFilters, search: 'monkey'}).map(
        b => b.attributes.name,
      ),
    ).toEqual(['Affenpinscher']);
  });

  it('filters by group, size, coat, hypoallergenic, and trait threshold', () => {
    const result = filterBreeds(breeds, {
      ...baseFilters,
      groupIds: ['toy'],
      sizeBands: ['small'],
      coatLengths: ['wire'],
      hypoallergenic: true,
      traitKey: 'good_with_children',
      traitMin: 4,
    });
    expect(result).toHaveLength(1);
    expect(result[0].attributes.name).toBe('Affenpinscher');
  });
});

describe('groupBreedsByGroup', () => {
  it('groups and sorts breeds under group titles', () => {
    const groups: Group[] = [
      {id: 'toy', type: 'group', name: 'Toy Group'},
      {id: 'hound', type: 'group', name: 'Hound Group'},
    ];
    const breeds = [
      makeBreed({name: 'Beagle', groupId: 'hound'}),
      makeBreed({name: 'Affenpinscher', groupId: 'toy'}),
      makeBreed({name: 'Afghan Hound', groupId: 'hound'}),
    ];
    const sections = groupBreedsByGroup(breeds, groups);
    expect(sections.map(s => s.title)).toEqual(['Hound Group', 'Toy Group']);
    expect(sections[0].data.map(b => b.attributes.name)).toEqual([
      'Afghan Hound',
      'Beagle',
    ]);
  });
});
