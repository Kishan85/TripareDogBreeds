import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import {useThemeColors} from '../theme/colors';
import {formatLastSynced} from '../utils/format';

type Props = {
  lastSyncedAt: number | null;
  syncError: string | null;
  isSyncing: boolean;
};

export function OfflineBanner({lastSyncedAt, syncError, isSyncing}: Props) {
  const colors = useThemeColors();
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const offline = state.isConnected === false;
      setIsOffline(prev => (prev === offline ? prev : offline));
    });
    return unsubscribe;
  }, []);

  let message = formatLastSynced(lastSyncedAt);
  let bg = colors.surfaceAlt;
  let fg = colors.textSecondary;

  if (isOffline) {
    message = `Offline — ${formatLastSynced(lastSyncedAt)}`;
    bg = colors.warningBg;
    fg = colors.warningText;
  } else if (syncError) {
    message = `Sync failed (showing cache) — ${formatLastSynced(lastSyncedAt)}`;
    bg = colors.warningBg;
    fg = colors.warningText;
  } else if (isSyncing) {
    message = 'Syncing...';
    bg = colors.primaryMuted;
    fg = colors.primary;
  }

  return (
    <View style={[styles.row, {backgroundColor: bg}]}>
      <Text style={[styles.text, {color: fg}]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  text: {
    fontSize: 12,
  },
});
