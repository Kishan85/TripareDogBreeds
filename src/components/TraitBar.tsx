import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useThemeColors} from '../theme/colors';

type Props = {
  label: string;
  value: number;
  max?: number;
};

export function TraitBar({label, value, max = 5}: Props) {
  const colors = useThemeColors();
  const clamped = Math.max(0, Math.min(value, max));
  const ratio = clamped / max;

  return (
    <View style={styles.row}>
      <View style={styles.labelRow}>
        <Text style={{color: colors.text, fontSize: 14}}>{label}</Text>
        <Text style={{color: colors.textSecondary, fontSize: 13}}>
          {value}
          {max === 5 ? `/${max}` : ''}
        </Text>
      </View>
      <View style={[styles.track, {backgroundColor: colors.surfaceAlt}]}>
        <View
          style={{
            width: `${ratio * 100}%`,
            height: 8,
            backgroundColor: colors.primary,
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginBottom: 12,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  track: {
    height: 8,
    overflow: 'hidden',
  },
});
