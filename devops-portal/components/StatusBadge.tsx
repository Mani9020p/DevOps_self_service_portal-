import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

type Status = 'running' | 'stopped' | 'error' | 'building' | 'success' | 'failed' | 'pending' | 'cancelled' | 'paused' | 'restarting';

interface StatusBadgeProps {
  status: Status;
  size?: 'sm' | 'md';
}

function getDotColor(status: Status, colors: ReturnType<typeof useColors>): string {
  switch (status) {
    case 'running':
    case 'success':
      return colors.success;
    case 'stopped':
    case 'cancelled':
      return colors.mutedForeground;
    case 'error':
    case 'failed':
      return colors.destructive;
    case 'building':
    case 'pending':
    case 'restarting':
      return colors.warning;
    case 'paused':
      return colors.info;
    default:
      return colors.mutedForeground;
  }
}

function getLabel(status: Status): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const colors = useColors();
  const dotColor = getDotColor(status, colors);
  const isSmall = size === 'sm';

  return (
    <View style={[styles.container, { backgroundColor: dotColor + '1A', borderColor: dotColor + '33', borderRadius: isSmall ? 4 : 6 }]}>
      <View style={[styles.dot, { backgroundColor: dotColor, width: isSmall ? 5 : 7, height: isSmall ? 5 : 7 }]} />
      <Text style={[styles.label, { color: dotColor, fontSize: isSmall ? 10 : 12 }]}>
        {getLabel(status)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    gap: 5,
  },
  dot: {
    borderRadius: 100,
  },
  label: {
    fontWeight: '600',
  },
});
