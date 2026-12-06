import {create} from 'zustand';
import type {Breed, Group} from '../types/breed';

type BreedState = {
  breedsById: Record<string, Breed>;
  breedIds: string[];
  groupsById: Record<string, Group>;
  groupIds: string[];
  lastSyncedAt: number | null;
  isHydrated: boolean;
  syncError: string | null;
  isSyncing: boolean;
  setHydrated: (payload: {
    breeds: Breed[];
    groups: Group[];
    lastSyncedAt: number | null;
  }) => void;
  setCatalog: (breeds: Breed[], groups: Group[], syncedAt: number) => void;
  upsertBreed: (breed: Breed) => void;
  setSyncing: (isSyncing: boolean) => void;
  setSyncError: (error: string | null) => void;
};

function normalizeBreeds(breeds: Breed[]) {
  const breedsById: Record<string, Breed> = {};
  const breedIds: string[] = [];
  for (const breed of breeds) {
    breedsById[breed.id] = breed;
    breedIds.push(breed.id);
  }
  return {breedsById, breedIds};
}

function normalizeGroups(groups: Group[]) {
  const groupsById: Record<string, Group> = {};
  const groupIds: string[] = [];
  for (const group of groups) {
    groupsById[group.id] = group;
    groupIds.push(group.id);
  }
  return {groupsById, groupIds};
}

export const useBreedStore = create<BreedState>((set, get) => ({
  breedsById: {},
  breedIds: [],
  groupsById: {},
  groupIds: [],
  lastSyncedAt: null,
  isHydrated: false,
  syncError: null,
  isSyncing: false,
  setHydrated: ({breeds, groups, lastSyncedAt}) =>
    set({
      ...normalizeBreeds(breeds),
      ...normalizeGroups(groups),
      lastSyncedAt,
      isHydrated: true,
    }),
  setCatalog: (breeds, groups, syncedAt) =>
    set({
      ...normalizeBreeds(breeds),
      ...normalizeGroups(groups),
      lastSyncedAt: syncedAt,
      syncError: null,
      isSyncing: false,
    }),
  upsertBreed: breed =>
    set(state => {
      const exists = Boolean(state.breedsById[breed.id]);
      return {
        breedsById: {...state.breedsById, [breed.id]: breed},
        breedIds: exists ? state.breedIds : [...state.breedIds, breed.id],
      };
    }),
  setSyncing: isSyncing => {
    if (get().isSyncing === isSyncing) {
      return;
    }
    set({isSyncing});
  },
  setSyncError: syncError => {
    const current = get();
    if (current.syncError === syncError && current.isSyncing === false) {
      return;
    }
    set({syncError, isSyncing: false});
  },
}));

export function selectBreedList(state: BreedState): Breed[] {
  return state.breedIds
    .map(id => state.breedsById[id])
    .filter((breed): breed is Breed => Boolean(breed));
}

export function selectGroupList(state: BreedState): Group[] {
  return state.groupIds
    .map(id => state.groupsById[id])
    .filter((group): group is Group => Boolean(group));
}
