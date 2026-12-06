import AsyncStorage from '@react-native-async-storage/async-storage';
import type {Breed, Group} from '../types/breed';

const KEYS = {
  breeds: '@tripare/breeds_v1',
  groups: '@tripare/groups_v1',
  lastSyncedAt: '@tripare/last_synced_at_v1',
} as const;

export type PersistedSnapshot = {
  breeds: Breed[];
  groups: Group[];
  lastSyncedAt: number | null;
};

export async function loadPersistedSnapshot(): Promise<PersistedSnapshot> {
  const [breedsRaw, groupsRaw, lastSyncedRaw] = await Promise.all([
    AsyncStorage.getItem(KEYS.breeds),
    AsyncStorage.getItem(KEYS.groups),
    AsyncStorage.getItem(KEYS.lastSyncedAt),
  ]);

  let breeds: Breed[] = [];
  let groups: Group[] = [];

  if (breedsRaw) {
    try {
      const parsed: unknown = JSON.parse(breedsRaw);
      if (Array.isArray(parsed)) {
        breeds = parsed as Breed[];
      }
    } catch {
      breeds = [];
    }
  }

  if (groupsRaw) {
    try {
      const parsed: unknown = JSON.parse(groupsRaw);
      if (Array.isArray(parsed)) {
        groups = parsed as Group[];
      }
    } catch {
      groups = [];
    }
  }

  const lastSyncedAt = lastSyncedRaw ? Number(lastSyncedRaw) : null;

  return {
    breeds,
    groups,
    lastSyncedAt:
      lastSyncedAt !== null && Number.isFinite(lastSyncedAt)
        ? lastSyncedAt
        : null,
  };
}

export async function saveBreeds(breeds: Breed[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.breeds, JSON.stringify(breeds));
}

export async function saveGroups(groups: Group[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.groups, JSON.stringify(groups));
}

export async function saveLastSyncedAt(timestamp: number): Promise<void> {
  await AsyncStorage.setItem(KEYS.lastSyncedAt, String(timestamp));
}

export async function persistSuccessfulSync(
  breeds: Breed[],
  groups: Group[],
): Promise<void> {
  const now = Date.now();
  await Promise.all([
    saveBreeds(breeds),
    saveGroups(groups),
    saveLastSyncedAt(now),
  ]);
}
