import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type {CoatLengthFilter, Group, SizeBand, TraitKey} from '../types/breed';
import {useFilterStore} from '../store/filterStore';
import {SIZE_BAND_LABELS} from '../utils/sizeBands';
import {useThemeColors} from '../theme/colors';

type Props = {
  visible: boolean;
  onClose: () => void;
  groups: Group[];
};

const COATS: CoatLengthFilter[] = ['short', 'medium', 'long', 'wire'];
const SIZES: SizeBand[] = ['small', 'medium', 'large', 'giant'];
const TRAITS: {key: TraitKey; label: string}[] = [
  {key: 'good_with_children', label: 'Good with children'},
  {key: 'good_with_dogs', label: 'Good with dogs'},
  {key: 'good_with_strangers', label: 'Good with strangers'},
  {key: 'energy', label: 'Energy'},
  {key: 'trainability', label: 'Trainability'},
  {key: 'apartment_friendly', label: 'Apartment friendly'},
];

function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          borderColor: active ? colors.primary : colors.border,
          backgroundColor: active ? colors.primaryMuted : colors.surface,
        },
      ]}>
      <Text style={{color: active ? colors.primary : colors.text, fontSize: 13}}>
        {label}
      </Text>
    </Pressable>
  );
}

export function FilterSheet({visible, onClose, groups}: Props) {
  const colors = useThemeColors();
  const groupIds = useFilterStore(s => s.groupIds);
  const sizeBands = useFilterStore(s => s.sizeBands);
  const coatLengths = useFilterStore(s => s.coatLengths);
  const hypoallergenic = useFilterStore(s => s.hypoallergenic);
  const traitKey = useFilterStore(s => s.traitKey);
  const traitMin = useFilterStore(s => s.traitMin);
  const toggleGroup = useFilterStore(s => s.toggleGroup);
  const toggleSizeBand = useFilterStore(s => s.toggleSizeBand);
  const toggleCoatLength = useFilterStore(s => s.toggleCoatLength);
  const setHypoallergenic = useFilterStore(s => s.setHypoallergenic);
  const setTraitFilter = useFilterStore(s => s.setTraitFilter);
  const resetFilters = useFilterStore(s => s.resetFilters);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.sheet, {backgroundColor: colors.background}]}>
        <View style={[styles.header, {borderBottomColor: colors.border}]}>
          <Text style={[styles.title, {color: colors.text}]}>Filters</Text>
          <Pressable onPress={onClose}>
            <Text style={{color: colors.primary, fontSize: 16}}>Done</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={[styles.section, {color: colors.text}]}>Group</Text>
          <View style={styles.wrap}>
            {groups.map(group => (
              <Chip
                key={group.id}
                label={group.name.replace(' Group', '').replace(' Class', '')}
                active={groupIds.includes(group.id)}
                onPress={() => toggleGroup(group.id)}
              />
            ))}
          </View>

          <Text style={[styles.section, {color: colors.text}]}>Size</Text>
          <View style={styles.wrap}>
            {SIZES.map(size => (
              <Chip
                key={size}
                label={SIZE_BAND_LABELS[size]}
                active={sizeBands.includes(size)}
                onPress={() => toggleSizeBand(size)}
              />
            ))}
          </View>

          <Text style={[styles.section, {color: colors.text}]}>Coat</Text>
          <View style={styles.wrap}>
            {COATS.map(coat => (
              <Chip
                key={coat}
                label={coat}
                active={coatLengths.includes(coat)}
                onPress={() => toggleCoatLength(coat)}
              />
            ))}
          </View>

          <Text style={[styles.section, {color: colors.text}]}>
            Hypoallergenic
          </Text>
          <View style={styles.wrap}>
            <Chip
              label="Any"
              active={hypoallergenic === null}
              onPress={() => setHypoallergenic(null)}
            />
            <Chip
              label="Yes"
              active={hypoallergenic === true}
              onPress={() => setHypoallergenic(true)}
            />
            <Chip
              label="No"
              active={hypoallergenic === false}
              onPress={() => setHypoallergenic(false)}
            />
          </View>

          <Text style={[styles.section, {color: colors.text}]}>
            Trait (min {traitMin})
          </Text>
          <View style={styles.wrap}>
            <Chip
              label="None"
              active={traitKey === null}
              onPress={() => setTraitFilter(null)}
            />
            {TRAITS.map(trait => (
              <Chip
                key={trait.key}
                label={trait.label}
                active={traitKey === trait.key}
                onPress={() => setTraitFilter(trait.key, traitMin)}
              />
            ))}
          </View>
          <View style={styles.wrap}>
            {[3, 4, 5].map(min => (
              <Chip
                key={min}
                label={`>= ${min}`}
                active={traitMin === min}
                onPress={() => setTraitFilter(traitKey, min)}
              />
            ))}
          </View>

          <Pressable onPress={resetFilters} style={styles.reset}>
            <Text style={{color: colors.danger}}>Clear filters</Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    flex: 1,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  section: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 14,
    marginBottom: 8,
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  reset: {
    marginTop: 24,
    alignItems: 'center',
    paddingVertical: 10,
  },
});
