import {create} from 'zustand';
import type {
  BreedFilters,
  CoatLengthFilter,
  SizeBand,
  TraitKey,
} from '../types/breed';

const defaultFilters: BreedFilters = {
  search: '',
  groupIds: [],
  sizeBands: [],
  coatLengths: [],
  hypoallergenic: null,
  traitKey: null,
  traitMin: 3,
};

type FilterState = BreedFilters & {
  setSearch: (search: string) => void;
  toggleGroup: (groupId: string) => void;
  toggleSizeBand: (band: SizeBand) => void;
  toggleCoatLength: (coat: CoatLengthFilter) => void;
  setHypoallergenic: (value: boolean | null) => void;
  setTraitFilter: (key: TraitKey | null, min?: number) => void;
  resetFilters: () => void;
};

function toggleInList<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter(item => item !== value)
    : [...list, value];
}

export const useFilterStore = create<FilterState>(set => ({
  ...defaultFilters,
  setSearch: search => set({search}),
  toggleGroup: groupId =>
    set(state => ({groupIds: toggleInList(state.groupIds, groupId)})),
  toggleSizeBand: band =>
    set(state => ({sizeBands: toggleInList(state.sizeBands, band)})),
  toggleCoatLength: coat =>
    set(state => ({coatLengths: toggleInList(state.coatLengths, coat)})),
  setHypoallergenic: value => set({hypoallergenic: value}),
  setTraitFilter: (key, min = 3) =>
    set({traitKey: key, traitMin: min}),
  resetFilters: () => set({...defaultFilters}),
}));
