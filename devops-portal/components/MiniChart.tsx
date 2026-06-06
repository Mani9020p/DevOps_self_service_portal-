import React from 'react';
import { View, StyleSheet } from 'react-native';

interface MiniChartProps {
  data: number[];
  color: string;
  height?: number;
  width?: number;
}

export function MiniChart({ data, color, height = 32, width = 80 }: MiniChartProps) {
  const max = Math.max(...data, 1);
  const barWidth = width / data.length - 1;

  return (
    <View style={[styles.container, { height, width }]}>
      {data.map((val, i) => (
        <View
          key={i}
          style={{
            width: barWidth,
            height: (val / max) * height,
            backgroundColor: color,
            borderRadius: 2,
            opacity: 0.6 + (i / data.length) * 0.4,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 1,
  },
});
