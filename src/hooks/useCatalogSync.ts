import {useCallback, useEffect, useMemo, useRef} from 'react';
import {useQuery, useQueryClient} from '@tanstack/react-query';
import NetInfo from '@react-native-community/netinfo';
import {fetchAllBreeds} from '../api/breeds';
import {fetchGroups} from '../api/groups';
import {
  loadPersistedSnapshot,
  persistSuccessfulSync,
} from '../storage/persist';
import {useBreedStore} from '../store/breedStore';
import type {Breed, Group} from '../types/breed';

export const CATALOG_QUERY_KEY = ['catalog'] as const;

async function syncCatalog() {
  const [breeds, groups] = await Promise.all([
    fetchAllBreeds(),
    fetchGroups(),
  ]);
  const syncedAt = Date.now();
  await persistSuccessfulSync(breeds, groups);
  useBreedStore.getState().setCatalog(breeds, groups, syncedAt);
  return {breeds, groups, syncedAt};
}

export function useHydrateCatalog() {
  const setHydrated = useBreedStore(state => state.setHydrated);
  const isHydrated = useBreedStore(state => state.isHydrated);
  const hydratedOnce = useRef(false);

  useEffect(() => {
    if (hydratedOnce.current) {
      return;
    }
    hydratedOnce.current = true;

    let cancelled = false;
    (async () => {
      const snapshot = await loadPersistedSnapshot();
      if (!cancelled) {
        setHydrated(snapshot);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [setHydrated]);

  return isHydrated;
}

export function useCatalogSync() {
  const queryClient = useQueryClient();
  const isHydrated = useHydrateCatalog();
  const setSyncError = useBreedStore(state => state.setSyncError);
  const breedIds = useBreedStore(state => state.breedIds);
  const breedsById = useBreedStore(state => state.breedsById);
  const groupIds = useBreedStore(state => state.groupIds);
  const groupsById = useBreedStore(state => state.groupsById);
  const lastSyncedAt = useBreedStore(state => state.lastSyncedAt);
  const syncError = useBreedStore(state => state.syncError);
  const wasOnline = useRef<boolean | null>(null);
  const lastErrorRef = useRef<string | null>(null);

  const breeds = useMemo(
    () =>
      breedIds
        .map(id => breedsById[id])
        .filter((breed): breed is Breed => Boolean(breed)),
    [breedIds, breedsById],
  );

  const groups = useMemo(
    () =>
      groupIds
        .map(id => groupsById[id])
        .filter((group): group is Group => Boolean(group)),
    [groupIds, groupsById],
  );

  const hasCache = breeds.length > 0;

  const query = useQuery({
    queryKey: CATALOG_QUERY_KEY,
    queryFn: syncCatalog,
    enabled: isHydrated,
    staleTime: 1000 * 60 * 30,
    retry: 2,
    refetchOnReconnect: true,
  });

  useEffect(() => {
    if (query.isError) {
      const message =
        query.error instanceof Error
          ? query.error.message
          : 'Failed to sync breed catalog';
      if (lastErrorRef.current !== message) {
        lastErrorRef.current = message;
        setSyncError(message);
      }
      return;
    }

    if (query.isSuccess && lastErrorRef.current !== null) {
      lastErrorRef.current = null;
      setSyncError(null);
    }
  }, [query.isError, query.isSuccess, query.error, setSyncError]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const online = Boolean(state.isConnected);
      const becameOnline = wasOnline.current === false && online;
      wasOnline.current = online;

      if (becameOnline && isHydrated) {
        queryClient.invalidateQueries({queryKey: CATALOG_QUERY_KEY});
      }
    });
    return unsubscribe;
  }, [isHydrated, queryClient]);

  const refresh = useCallback(async () => {
    try {
      await queryClient.fetchQuery({
        queryKey: CATALOG_QUERY_KEY,
        queryFn: syncCatalog,
      });
      lastErrorRef.current = null;
      setSyncError(null);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Refresh failed';
      lastErrorRef.current = message;
      setSyncError(message);
    }
  }, [queryClient, setSyncError]);

  return {
    isHydrated,
    breeds,
    groups,
    lastSyncedAt,
    syncError,
    isSyncing: query.isFetching,
    hasCache,
    isInitialLoading: isHydrated && !hasCache && query.isFetching,
    refresh,
  };
}
