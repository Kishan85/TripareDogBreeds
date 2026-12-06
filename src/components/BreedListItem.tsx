import React, {memo} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import FastImage from 'react-native-fast-image';
import type {Breed} from '../types/breed';
import {useThemeColors} from '../theme/colors';
import {getSizeBand} from '../utils/sizeBands';
import {formatRange} from '../utils/format';

type Props = {
  breed: Breed;
  groupName?: string;
  onPress: (breed: Breed) => void;
};

function BreedListItemComponent({breed, groupName, onPress}: Props) {
  const colors = useThemeColors();
  const thumb = breed.attributes.images?.[0]?.thumb;
  const size = getSizeBand(breed);

  return (
    <Pressable
      onPress={() => onPress(breed)}
      style={[styles.row, {borderBottomColor: colors.border, backgroundColor: colors.surface}]}
      accessibilityRole="button"
      accessibilityLabel={breed.attributes.name}>
      {thumb ? (
        <FastImage
          source={{uri: thumb, priority: FastImage.priority.normal}}
          style={styles.thumb}
          resizeMode={FastImage.resizeMode.cover}
        />
      ) : (
        <View style={[styles.thumb, {backgroundColor: colors.surfaceAlt}]} />
      )}
      <View style={styles.meta}>
        <Text style={[styles.name, {color: colors.text}]} numberOfLines={1}>
          {breed.attributes.name}
        </Text>
        <Text style={{color: colors.textSecondary, fontSize: 13}} numberOfLines={1}>
          {groupName ?? 'Ungrouped'} · {size}
        </Text>
        <Text style={{color: colors.textSecondary, fontSize: 12}} numberOfLines={1}>
          {formatRange(breed.attributes.life, 'yrs')} ·{' '}
          {formatRange(breed.attributes.male_weight, 'kg')}
        </Text>
      </View>
      <Text style={{color: colors.textSecondary, fontSize: 18}}>›</Text>
    </Pressable>
  );
}

export const BreedListItem = memo(BreedListItemComponent);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  thumb: {
    width: 48,
    height: 48,
    marginRight: 10,
    backgroundColor: '#ddd',
  },
  meta: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    marginBottom: 2,
  },
});
