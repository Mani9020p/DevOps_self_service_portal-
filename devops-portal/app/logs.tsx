import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useData, LogLevel } from '@/contexts/DataContext';
import { useColors } from '@/hooks/useColors';

const LEVEL_COLORS: Record<LogLevel, string> = {
  INFO: '#3FB950',
  WARN: '#D29922',
  ERROR: '#F85149',
  DEBUG: '#58A6FF',
};

const LEVEL_FILTERS: (LogLevel | 'ALL')[] = ['ALL', 'INFO', 'WARN', 'ERROR', 'DEBUG'];

export default function LogsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { logs } = useData();
  const [levelFilter, setLevelFilter] = useState<LogLevel | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const webPaddingTop = Platform.OS === 'web' ? 67 : 0;

  const filtered = logs.filter(l => {
    const matchLevel = levelFilter === 'ALL' || l.level === levelFilter;
    const matchSearch = search === '' || l.message.toLowerCase().includes(search.toLowerCase()) || l.service.toLowerCase().includes(search.toLowerCase());
    return matchLevel && matchSearch;
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + webPaddingTop + 10, paddingHorizontal: 16, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>System Logs</Text>
        <View style={[styles.liveDot, { backgroundColor: colors.success }]} />
      </View>

      {/* Search */}
      <View style={[styles.searchRow, { paddingHorizontal: 16, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={[styles.searchWrap, { backgroundColor: colors.input, borderColor: colors.border }]}>
          <Feather name="search" size={14} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Search logs..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && <Pressable onPress={() => setSearch('')}><Feather name="x" size={13} color={colors.mutedForeground} /></Pressable>}
        </View>
      </View>

      {/* Level filters */}
      <View style={[styles.filtersRow, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        {LEVEL_FILTERS.map(level => {
          const isActive = levelFilter === level;
          const color = level === 'ALL' ? colors.primary : LEVEL_COLORS[level as LogLevel];
          return (
            <Pressable
              key={level}
              onPress={() => setLevelFilter(level)}
              style={[styles.levelTab, { backgroundColor: isActive ? color + '20' : 'transparent', borderColor: isActive ? color + '50' : 'transparent' }]}
            >
              <Text style={[styles.levelTabText, { color: isActive ? color : colors.mutedForeground }]}>{level}</Text>
            </Pressable>
          );
        })}
        <Text style={[styles.count, { color: colors.mutedForeground }]}>{filtered.length} entries</Text>
      </View>

      {/* Log entries */}
      <FlatList
        data={filtered}
        keyExtractor={l => l.id}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item: log }) => {
          const levelColor = LEVEL_COLORS[log.level];
          return (
            <View style={[styles.logEntry, { borderBottomColor: colors.border }]}>
              <View style={[styles.levelTag, { backgroundColor: levelColor + '18' }]}>
                <Text style={[styles.levelText, { color: levelColor }]}>{log.level}</Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.logMsg, { color: colors.foreground }]} selectable>{log.message}</Text>
                <View style={styles.logMeta}>
                  <Text style={[styles.logService, { color: colors.primary }]}>{log.service}</Text>
                  <Text style={[styles.logDot, { color: colors.mutedForeground }]}>·</Text>
                  <Text style={[styles.logTime, { color: colors.mutedForeground }]}>{log.timestamp}</Text>
                </View>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="file-text" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No logs match this filter</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingBottom: 12, gap: 12, borderBottomWidth: 1 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '700' },
  liveDot: { width: 8, height: 8, borderRadius: 4 },
  searchRow: { paddingVertical: 10, borderBottomWidth: 1 },
  searchWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, height: 36, gap: 8 },
  searchInput: { flex: 1, fontSize: 13 },
  filtersRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 1, gap: 4 },
  levelTab: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, borderWidth: 1 },
  levelTabText: { fontSize: 11, fontWeight: '700' },
  count: { marginLeft: 'auto', fontSize: 11 },
  logEntry: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, alignItems: 'flex-start' },
  levelTag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, alignSelf: 'flex-start', marginTop: 1 },
  levelText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  logMsg: { fontSize: 12, lineHeight: 17, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  logMeta: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  logService: { fontSize: 10, fontWeight: '600' },
  logDot: { fontSize: 10 },
  logTime: { fontSize: 10 },
  empty: { alignItems: 'center', marginTop: 60, gap: 12 },
  emptyText: { fontSize: 14 },
});
