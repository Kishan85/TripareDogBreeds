/**
 * @format
 */

import {filterBreeds} from '../src/utils/filters';
import type {Breed, BreedFilters} from '../src/types/breed';

const filters: BreedFilters = {
  search: 'affen',
  groupIds: [],
  sizeBands: [],
  coatLengths: [],
  hypoallergenic: null,
  traitKey: null,
  traitMin: 3,
};

const breed: Breed = {
  id: '1',
  type: 'breed',
  groupId: 'toy',
  attributes: {
    name: 'Affenpinscher',
    description: 'Small dog',
    life: {min: 14, max: 16},
    male_weight: {min: 4, max: 6},
    female_weight: {min: 4, max: 6},
    hypoallergenic: true,
    traits: {
      energy: 3,
      barking: 3,
      drooling: 1,
      grooming: 3,
      shedding: 2,
      temperament: ['playful'],
      trainability: 3,
      good_with_dogs: 3,
      exercise_minutes: 30,
      apartment_friendly: 5,
      good_with_children: 3,
      good_with_strangers: 2,
    },
    other_names: ['Monkey Terrier'],
  },
};

test('catalog filter smoke path works', () => {
  expect(filterBreeds([breed], filters)).toHaveLength(1);
});
