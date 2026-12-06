import React, {useCallback, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {BreedListItem} from '../components/BreedListItem';
import {FilterSheet} from '../components/FilterSheet';
import {OfflineBanner} from '../components/OfflineBanner';
import {SearchBar} from '../components/SearchBar';
import {useCatalogSync} from '../hooks/useCatalogSync';
import {useDebouncedValue} from '../hooks/useDebouncedValue';
import type {RootStackParamList} from '../navigation/types';
import {useFilterStore} from '../store/filterStore';
import {useThemeColors} from '../theme/colors';
import type {Breed} from '../types/breed';
import {
  countActiveFilters,
  filterBreeds,
  groupBreedsByGroup,
} from '../utils/filters';

type Props = NativeStackScreenProps<RootStackParamList, 'BreedList'>;

export function BreedListScreen({navigation}: Props) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [pullRefreshing, setPullRefreshing] = useState(false);
  const {
    breeds,
    groups,
    lastSyncedAt,
    syncError,
    isSyncing,
    isHydrated,
    isInitialLoading,
    refresh,
  } = useCatalogSync();

  const onPullRefresh = useCallback(async () => {
    setPullRefreshing(true);
    try {
      await refresh();
    } finally {
      setPullRefreshing(false);
    }
  }, [refresh]);

  const search = useFilterStore(s => s.search);
  const setSearch = useFilterStore(s => s.setSearch);
  const groupIds = useFilterStore(s => s.groupIds);
  const sizeBands = useFilterStore(s => s.sizeBands);
  const coatLengths = useFilterStore(s => s.coatLengths);
  const hypoallergenic = useFilterStore(s => s.hypoallergenic);
  const traitKey = useFilterStore(s => s.traitKey);
  const traitMin = useFilterStore(s => s.traitMin);

  const debouncedSearch = useDebouncedValue(search, 300);

  const filters = useMemo(
    () => ({
      search: debouncedSearch,
      groupIds,
      sizeBands,
      coatLengths,
      hypoallergenic,
      traitKey,
      traitMin,
    }),
    [
      debouncedSearch,
      groupIds,
      sizeBands,
      coatLengths,
      hypoallergenic,
      traitKey,
      traitMin,
    ],
  );

  const activeFilterCount = countActiveFilters(filters);

  const sections = useMemo(() => {
    const filtered = filterBreeds(breeds, filters);
    return groupBreedsByGroup(filtered, groups);
  }, [breeds, filters, groups]);

  const totalVisible = useMemo(
    () => sections.reduce((sum, section) => sum + section.data.length, 0),
    [sections],
  );

  const groupNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const group of groups) {
      map.set(group.id, group.name);
    }
    return map;
  }, [groups]);

  const onPressBreed = useCallback(
    (breed: Breed) => {
      navigation.navigate('BreedDetail', {
        breedId: breed.id,
        breedName: breed.attributes.name,
      });
    },
    [navigation],
  );

  const renderItem = useCallback(
    ({item}: {item: Breed}) => (
      <BreedListItem
        breed={item}
        groupName={
          item.groupId ? groupNameById.get(item.groupId) : undefined
        }
        onPress={onPressBreed}
      />
    ),
    [groupNameById, onPressBreed],
  );

  if (!isHydrated || isInitialLoading) {
    return (
      <View
        style={[
          styles.centered,
          {backgroundColor: colors.background, paddingTop: insets.top},
        ]}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={[styles.loadingText, {color: colors.textSecondary}]}>
          Loading breeds…
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      <View style={{paddingTop: insets.top, backgroundColor: colors.surface}}>
        <View style={styles.header}>
          <Text style={[styles.title, {color: colors.text}]}>Dog Breeds</Text>
          <Pressable onPress={() => setFiltersOpen(true)}>
            <Text style={{color: colors.primary, fontSize: 16}}>
              Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </Text>
          </Pressable>
        </View>
        <SearchBar value={search} onChangeText={setSearch} />
        <OfflineBanner
          lastSyncedAt={lastSyncedAt}
          syncError={syncError}
          isSyncing={isSyncing}
        />
        <Text style={[styles.count, {color: colors.textSecondary}]}>
          {totalVisible} of {breeds.length} breeds
        </Text>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        renderSectionHeader={({section}) => (
          <View
            style={[
              styles.sectionHeader,
              {backgroundColor: colors.background},
            ]}>
            <Text style={[styles.sectionTitle, {color: colors.text}]}>
              {section.title}
            </Text>
            <Text style={{color: colors.textSecondary, fontSize: 12}}>
              {section.data.length}
            </Text>
          </View>
        )}
        stickySectionHeadersEnabled
        refreshing={pullRefreshing}
        onRefresh={onPullRefresh}
        initialNumToRender={12}
        maxToRenderPerBatch={10}
        windowSize={7}
        removeClippedSubviews
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[styles.emptyTitle, {color: colors.text}]}>
              No breeds match
            </Text>
            <Text style={{color: colors.textSecondary, textAlign: 'center'}}>
              Try clearing filters or searching a different name.
            </Text>
          </View>
        }
      />

      <FilterSheet
        visible={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        groups={groups}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
  },
  header: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  count: {
    paddingHorizontal: 12,
    paddingBottom: 6,
    fontSize: 12,
  },
  sectionHeader: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 24,
  },
  empty: {
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    marginBottom: 6,
  },
});
