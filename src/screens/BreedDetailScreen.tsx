import React, {useMemo, useRef, useState} from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ViewToken,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import FastImage from 'react-native-fast-image';
import {TraitBar} from '../components/TraitBar';
import {useBreedDetail} from '../hooks/useBreedDetail';
import type {RootStackParamList} from '../navigation/types';
import {useBreedStore} from '../store/breedStore';
import {useThemeColors} from '../theme/colors';
import type {BreedImage, BreedTraits} from '../types/breed';
import {formatRange, formatTemperament} from '../utils/format';

type Props = NativeStackScreenProps<RootStackParamList, 'BreedDetail'>;
type TabKey = 'overview' | 'traits' | 'gallery';
type NumericTraitKey = Exclude<keyof BreedTraits, 'temperament'>;

const {width: SCREEN_WIDTH} = Dimensions.get('window');

const TRAIT_LABELS: {key: NumericTraitKey; label: string; max?: number}[] = [
  {key: 'energy', label: 'Energy'},
  {key: 'barking', label: 'Barking'},
  {key: 'drooling', label: 'Drooling'},
  {key: 'grooming', label: 'Grooming'},
  {key: 'shedding', label: 'Shedding'},
  {key: 'trainability', label: 'Trainability'},
  {key: 'good_with_dogs', label: 'Good with dogs'},
  {key: 'good_with_children', label: 'Good with children'},
  {key: 'good_with_strangers', label: 'Good with strangers'},
  {key: 'apartment_friendly', label: 'Apartment friendly'},
  {key: 'exercise_minutes', label: 'Exercise (minutes)', max: 120},
];

export function BreedDetailScreen({route}: Props) {
  const {breedId} = route.params;
  const colors = useThemeColors();
  const [tab, setTab] = useState<TabKey>('overview');
  const [galleryIndex, setGalleryIndex] = useState(0);
  const {breed, isRefreshing} = useBreedDetail(breedId);
  const groupName = useBreedStore(state =>
    breed?.groupId ? state.groupsById[breed.groupId]?.name : undefined,
  );

  const images = breed?.attributes.images ?? [];

  const onViewableItemsChanged = useRef(
    ({viewableItems}: {viewableItems: ViewToken[]}) => {
      if (viewableItems[0]?.index != null) {
        setGalleryIndex(viewableItems[0].index);
      }
    },
  ).current;

  const viewabilityConfig = useMemo(
    () => ({viewAreaCoveragePercentThreshold: 60}),
    [],
  );

  if (!breed) {
    return (
      <View style={[styles.centered, {backgroundColor: colors.background}]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const attrs = breed.attributes;

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      {images[0]?.medium ? (
        <FastImage
          source={{
            uri: images[0].medium,
            priority: FastImage.priority.high,
          }}
          style={styles.hero}
          resizeMode={FastImage.resizeMode.cover}
        />
      ) : (
        <View style={[styles.hero, {backgroundColor: colors.surfaceAlt}]} />
      )}
      <View style={[styles.metaBlock, {backgroundColor: colors.surface}]}>
        <Text style={[styles.heroTitle, {color: colors.text}]}>{attrs.name}</Text>
        <Text style={{color: colors.textSecondary, marginTop: 2}}>
          {groupName ?? 'Ungrouped'}
          {isRefreshing ? ' (refreshing)' : ''}
        </Text>
      </View>

      <View style={[styles.tabs, {borderBottomColor: colors.border}]}>
        {(['overview', 'traits', 'gallery'] as TabKey[]).map(key => (
          <Pressable
            key={key}
            onPress={() => setTab(key)}
            style={[
              styles.tab,
              tab === key && {borderBottomColor: colors.primary, borderBottomWidth: 2},
            ]}>
            <Text
              style={{
                color: tab === key ? colors.primary : colors.textSecondary,
                textTransform: 'capitalize',
              }}>
              {key}
            </Text>
          </Pressable>
        ))}
      </View>

      {tab === 'overview' && (
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={[styles.body, {color: colors.text}]}>{attrs.description}</Text>

          <InfoCard
            title="Life & size"
            lines={[
              `Lifespan: ${formatRange(attrs.life, 'years')}`,
              `Male weight: ${formatRange(attrs.male_weight, 'kg')}`,
              `Female weight: ${formatRange(attrs.female_weight, 'kg')}`,
              `Male height: ${formatRange(attrs.male_height, 'cm')}`,
              `Female height: ${formatRange(attrs.female_height, 'cm')}`,
            ]}
          />

          <InfoCard
            title="Origin"
            lines={[
              attrs.origin?.country ? `Country: ${attrs.origin.country}` : null,
              attrs.origin?.region ? `Region: ${attrs.origin.region}` : null,
              attrs.origin?.era ? `Era: ${attrs.origin.era}` : null,
            ].filter((line): line is string => Boolean(line))}
          />

          {(attrs.other_names?.length ?? 0) > 0 && (
            <InfoCard
              title="Other names"
              lines={[attrs.other_names!.join(', ')]}
            />
          )}

          {(attrs.recognized_by?.length ?? 0) > 0 && (
            <InfoCard
              title="Recognizing kennel clubs"
              lines={[attrs.recognized_by!.join(' · ')]}
            />
          )}

          {attrs.coat && (
            <InfoCard
              title="Coat"
              lines={[
                attrs.coat.length ? `Length: ${attrs.coat.length}` : null,
                attrs.coat.type ? `Type: ${attrs.coat.type}` : null,
                attrs.coat.colors?.length
                  ? `Colors: ${attrs.coat.colors.join(', ')}`
                  : null,
                `Hypoallergenic: ${attrs.hypoallergenic ? 'Yes' : 'No'}`,
              ].filter((line): line is string => Boolean(line))}
            />
          )}
        </ScrollView>
      )}

      {tab === 'traits' && (
        <ScrollView contentContainerStyle={styles.scroll}>
          {attrs.traits.temperament?.length > 0 && (
            <View
              style={[
                styles.card,
                {backgroundColor: colors.surface, borderColor: colors.border},
              ]}>
              <Text style={[styles.cardTitle, {color: colors.text}]}>
                Temperament
              </Text>
              <Text style={{color: colors.textSecondary, lineHeight: 20}}>
                {formatTemperament(attrs.traits.temperament)}
              </Text>
            </View>
          )}
          <View
            style={[
              styles.card,
              {backgroundColor: colors.surface, borderColor: colors.border},
            ]}>
            {TRAIT_LABELS.map(trait => {
              const value = attrs.traits[trait.key];
              if (typeof value !== 'number') {
                return null;
              }
              return (
                <TraitBar
                  key={trait.key}
                  label={trait.label}
                  value={value}
                  max={trait.max ?? 5}
                />
              );
            })}
          </View>
        </ScrollView>
      )}

      {tab === 'gallery' && (
        <View style={styles.galleryWrap}>
          {images.length === 0 ? (
            <View style={styles.centered}>
              <Text style={{color: colors.textSecondary}}>No images available</Text>
            </View>
          ) : (
            <>
              <FlatList
                data={images}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                keyExtractor={item => item.id}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={viewabilityConfig}
                onMomentumScrollEnd={(
                  event: NativeSyntheticEvent<NativeScrollEvent>,
                ) => {
                  const index = Math.round(
                    event.nativeEvent.contentOffset.x / SCREEN_WIDTH,
                  );
                  setGalleryIndex(index);
                }}
                renderItem={({item}: {item: BreedImage}) => (
                  <View style={{width: SCREEN_WIDTH}}>
                    <FastImage
                      source={{
                        uri: item.large || item.medium || item.url,
                        priority: FastImage.priority.normal,
                      }}
                      style={styles.galleryImage}
                      resizeMode={FastImage.resizeMode.contain}
                    />
                  </View>
                )}
              />
              <Text style={[styles.pager, {color: colors.textSecondary}]}>
                {galleryIndex + 1} / {images.length}
              </Text>
              <AttributionCard image={images[galleryIndex]} />
            </>
          )}
        </View>
      )}
    </View>
  );
}

function InfoCard({title, lines}: {title: string; lines: string[]}) {
  const colors = useThemeColors();
  if (lines.length === 0) {
    return null;
  }
  return (
    <View
      style={[
        styles.card,
        {backgroundColor: colors.surface, borderColor: colors.border},
      ]}>
      <Text style={[styles.cardTitle, {color: colors.text}]}>{title}</Text>
      {lines.map(line => (
        <Text key={line} style={[styles.cardLine, {color: colors.textSecondary}]}>
          {line}
        </Text>
      ))}
    </View>
  );
}

function AttributionCard({image}: {image?: BreedImage}) {
  const colors = useThemeColors();
  if (!image?.attribution) {
    return null;
  }
  const {author, license, license_url, source, source_url} = image.attribution;

  return (
    <View
      style={[
        styles.attribution,
        {backgroundColor: colors.surface, borderColor: colors.border},
      ]}>
      <Text style={[styles.cardTitle, {color: colors.text}]}>Attribution</Text>
      {author ? (
        <Text style={{color: colors.textSecondary}}>Author: {author}</Text>
      ) : null}
      {license ? (
        <Pressable
          onPress={() => license_url && Linking.openURL(license_url)}
          disabled={!license_url}>
          <Text style={{color: colors.primary}}>License: {license}</Text>
        </Pressable>
      ) : null}
      {source ? (
        <Pressable
          onPress={() => source_url && Linking.openURL(source_url)}
          disabled={!source_url}>
          <Text style={{color: colors.primary}}>Source: {source}</Text>
        </Pressable>
      ) : null}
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
  hero: {
    width: '100%',
    height: 180,
  },
  metaBlock: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
  },
  scroll: {
    padding: 12,
    paddingBottom: 40,
  },
  body: {
    fontSize: 15,
    lineHeight: 21,
    marginBottom: 12,
  },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    padding: 12,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 6,
  },
  cardLine: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 2,
  },
  galleryWrap: {
    flex: 1,
  },
  galleryImage: {
    width: SCREEN_WIDTH,
    height: 260,
    backgroundColor: '#eee',
  },
  pager: {
    textAlign: 'center',
    marginTop: 8,
  },
  attribution: {
    margin: 12,
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
