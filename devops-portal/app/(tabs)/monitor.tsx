import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassCard } from '@/components/GlassCard';
import { MetricRing } from '@/components/MetricRing';
import { MiniChart } from '@/components/MiniChart';
import { StatusBadge } from '@/components/StatusBadge';
import { useData, ContainerStatus } from '@/contexts/DataContext';
import { useColors } from '@/hooks/useColors';

export default function MonitorScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { metrics, containers, updateContainerStatus } = useData();
  const [activeTab, setActiveTab] = useState<'resources' | 'containers'>('resources');
  const webPaddingTop = Platform.OS === 'web' ? 67 : 0;

  function handleContainerAction(id: string, currentStatus: ContainerStatus) {
    const isRunning = currentStatus === 'running';
    Alert.alert(
      isRunning ? 'Stop Container' : 'Start Container',
      isRunning ? 'This will stop the container and free its resources.' : 'This will start the container.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: isRunning ? 'Stop' : 'Start',
          style: isRunning ? 'destructive' : 'default',
          onPress: () => {
            updateContainerStatus(id, isRunning ? 'stopped' : 'running');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={['#58A6FF10', '#0D1117']} locations={[0, 0.4]} style={[StyleSheet.absoluteFill, { height: 200 }]} />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + webPaddingTop + 16, paddingHorizontal: 20, paddingBottom: 12 }]}>
          <View>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>Monitor</Text>
            <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>System & Container Health</Text>
          </View>
          <View style={[styles.liveIndicator, { backgroundColor: colors.success + '20', borderColor: colors.success + '40' }]}>
            <View style={[styles.liveDot, { backgroundColor: colors.success }]} />
            <Text style={[styles.liveText, { color: colors.success }]}>Live</Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={[styles.tabRow, { marginHorizontal: 20 }]}>
          {(['resources', 'containers'] as const).map(t => (
            <Pressable key={t} onPress={() => setActiveTab(t)} style={[styles.tab, { backgroundColor: activeTab === t ? colors.info : colors.secondary, borderColor: activeTab === t ? colors.info : colors.border }]}>
              <Text style={[styles.tabText, { color: activeTab === t ? '#FFF' : colors.secondaryForeground }]}>
                {t === 'resources' ? 'Resources' : 'Containers'}
              </Text>
            </Pressable>
          ))}
        </View>

        {activeTab === 'resources' && (
          <View style={{ marginHorizontal: 20, gap: 16 }}>
            {/* Metric rings */}
            <GlassCard>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Current Usage</Text>
              <View style={styles.ringsRow}>
                <MetricRing value={metrics.cpu} label="CPU" color="#FF9900" size={90} />
                <MetricRing value={metrics.memory} label="Memory" color="#58A6FF" size={90} />
                <MetricRing value={metrics.storage} label="Storage" color="#3FB950" size={90} />
                <MetricRing value={metrics.networkIn} label="Net I/O" color="#9B59B6" size={90} unit="MB/s" />
              </View>
            </GlassCard>

            {/* CPU Chart */}
            <GlassCard>
              <View style={styles.chartHeader}>
                <Text style={[styles.chartTitle, { color: colors.foreground }]}>CPU History</Text>
                <Text style={[styles.chartValue, { color: '#FF9900' }]}>{Math.round(metrics.cpu)}%</Text>
              </View>
              <View style={styles.chartContainer}>
                {metrics.cpuHistory.map((val, i) => (
                  <View key={i} style={[styles.chartBar, { height: (val / 100) * 80, backgroundColor: val > 70 ? colors.destructive : val > 50 ? colors.warning : '#FF9900' }]} />
                ))}
              </View>
              <View style={styles.chartLabels}>
                <Text style={[styles.chartLabel, { color: colors.mutedForeground }]}>20m ago</Text>
                <Text style={[styles.chartLabel, { color: colors.mutedForeground }]}>Now</Text>
              </View>
            </GlassCard>

            {/* Memory Chart */}
            <GlassCard>
              <View style={styles.chartHeader}>
                <Text style={[styles.chartTitle, { color: colors.foreground }]}>Memory History</Text>
                <Text style={[styles.chartValue, { color: '#58A6FF' }]}>{Math.round(metrics.memory)}%</Text>
              </View>
              <View style={styles.chartContainer}>
                {metrics.memHistory.map((val, i) => (
                  <View key={i} style={[styles.chartBar, { height: (val / 100) * 80, backgroundColor: '#58A6FF' }]} />
                ))}
              </View>
              <View style={styles.chartLabels}>
                <Text style={[styles.chartLabel, { color: colors.mutedForeground }]}>20m ago</Text>
                <Text style={[styles.chartLabel, { color: colors.mutedForeground }]}>Now</Text>
              </View>
            </GlassCard>

            {/* Network stats */}
            <GlassCard>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Network</Text>
              <View style={styles.networkRow}>
                <View style={styles.networkItem}>
                  <View style={[styles.networkIcon, { backgroundColor: colors.success + '20' }]}>
                    <Feather name="arrow-down" size={14} color={colors.success} />
                  </View>
                  <Text style={[styles.networkLabel, { color: colors.mutedForeground }]}>Inbound</Text>
                  <Text style={[styles.networkValue, { color: colors.foreground }]}>{metrics.networkIn.toFixed(1)} <Text style={{ fontSize: 11, color: colors.mutedForeground }}>MB/s</Text></Text>
                </View>
                <View style={[styles.networkDivider, { backgroundColor: colors.border }]} />
                <View style={styles.networkItem}>
                  <View style={[styles.networkIcon, { backgroundColor: colors.primary + '20' }]}>
                    <Feather name="arrow-up" size={14} color={colors.primary} />
                  </View>
                  <Text style={[styles.networkLabel, { color: colors.mutedForeground }]}>Outbound</Text>
                  <Text style={[styles.networkValue, { color: colors.foreground }]}>{metrics.networkOut.toFixed(1)} <Text style={{ fontSize: 11, color: colors.mutedForeground }}>MB/s</Text></Text>
                </View>
                <View style={[styles.networkDivider, { backgroundColor: colors.border }]} />
                <View style={styles.networkItem}>
                  <View style={[styles.networkIcon, { backgroundColor: colors.info + '20' }]}>
                    <Feather name="wifi" size={14} color={colors.info} />
                  </View>
                  <Text style={[styles.networkLabel, { color: colors.mutedForeground }]}>Latency</Text>
                  <Text style={[styles.networkValue, { color: colors.foreground }]}>12 <Text style={{ fontSize: 11, color: colors.mutedForeground }}>ms</Text></Text>
                </View>
              </View>
            </GlassCard>
          </View>
        )}

        {activeTab === 'containers' && (
          <View style={{ marginHorizontal: 20, gap: 10 }}>
            <View style={styles.containerSummary}>
              {[
                { label: 'Total', value: containers.length, color: colors.foreground },
                { label: 'Running', value: containers.filter(c => c.status === 'running').length, color: colors.success },
                { label: 'Stopped', value: containers.filter(c => c.status === 'stopped').length, color: colors.mutedForeground },
              ].map(s => (
                <GlassCard key={s.label} style={{ flex: 1 }} padding={12}>
                  <Text style={[styles.summaryValue, { color: s.color }]}>{s.value}</Text>
                  <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
                </GlassCard>
              ))}
            </View>

            {containers.map(c => (
              <GlassCard key={c.id} padding={0}>
                <View style={{ padding: 14 }}>
                  <View style={styles.containerHeader}>
                    <View style={{ flex: 1 }}>
                      <View style={styles.containerTop}>
                        <Text style={[styles.containerName, { color: colors.foreground }]}>{c.name}</Text>
                        <StatusBadge status={c.status} size="sm" />
                      </View>
                      <Text style={[styles.containerImage, { color: colors.mutedForeground }]}>{c.image}</Text>
                    </View>
                    <View style={styles.containerActions}>
                      <Pressable onPress={() => handleContainerAction(c.id, c.status)} style={({ pressed }) => [styles.actionBtn, { backgroundColor: c.status === 'running' ? colors.destructive + '20' : colors.success + '20', borderColor: c.status === 'running' ? colors.destructive + '40' : colors.success + '40', opacity: pressed ? 0.7 : 1 }]}>
                        <Feather name={c.status === 'running' ? 'square' : 'play'} size={13} color={c.status === 'running' ? colors.destructive : colors.success} />
                      </Pressable>
                      {c.status === 'running' && (
                        <Pressable onPress={async () => { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }} style={({ pressed }) => [styles.actionBtn, { backgroundColor: colors.warning + '20', borderColor: colors.warning + '40', opacity: pressed ? 0.7 : 1 }]}>
                          <Feather name="refresh-cw" size={13} color={colors.warning} />
                        </Pressable>
                      )}
                    </View>
                  </View>

                  {c.status === 'running' && (
                    <View style={styles.containerMetrics}>
                      <View style={styles.containerMetric}>
                        <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>CPU</Text>
                        <View style={[styles.metricBarBg, { backgroundColor: colors.border }]}>
                          <View style={[styles.metricBarFill, { width: `${c.cpu}%`, backgroundColor: c.cpu > 70 ? colors.destructive : colors.primary }]} />
                        </View>
                        <Text style={[styles.metricVal, { color: colors.foreground }]}>{c.cpu}%</Text>
                      </View>
                      <View style={styles.containerMetric}>
                        <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>RAM</Text>
                        <View style={[styles.metricBarBg, { backgroundColor: colors.border }]}>
                          <View style={[styles.metricBarFill, { width: `${(c.memory / c.memoryLimit) * 100}%`, backgroundColor: colors.info }]} />
                        </View>
                        <Text style={[styles.metricVal, { color: colors.foreground }]}>{c.memory}M</Text>
                      </View>
                      <View style={styles.containerInfoRow}>
                        <Feather name="clock" size={11} color={colors.mutedForeground} />
                        <Text style={[styles.containerInfoText, { color: colors.mutedForeground }]}>{c.uptime}</Text>
                        <Feather name="share-2" size={11} color={colors.mutedForeground} />
                        <Text style={[styles.containerInfoText, { color: colors.mutedForeground }]}>:{c.ports}</Text>
                      </View>
                    </View>
                  )}
                </View>
              </GlassCard>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  headerTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  headerSub: { fontSize: 12, marginTop: 2 },
  liveIndicator: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  liveDot: { width: 7, height: 7, borderRadius: 4 },
  liveText: { fontSize: 12, fontWeight: '600' },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  tabText: { fontSize: 13, fontWeight: '600' },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginBottom: 12 },
  ringsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  chartTitle: { fontSize: 14, fontWeight: '600' },
  chartValue: { fontSize: 20, fontWeight: '800' },
  chartContainer: { flexDirection: 'row', alignItems: 'flex-end', height: 80, gap: 2 },
  chartBar: { flex: 1, borderRadius: 2, minHeight: 2 },
  chartLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  chartLabel: { fontSize: 10 },
  networkRow: { flexDirection: 'row', alignItems: 'center' },
  networkItem: { flex: 1, alignItems: 'center', gap: 6 },
  networkIcon: { width: 34, height: 34, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  networkLabel: { fontSize: 11 },
  networkValue: { fontSize: 16, fontWeight: '700' },
  networkDivider: { width: 1, height: 50 },
  containerSummary: { flexDirection: 'row', gap: 8 },
  summaryValue: { fontSize: 22, fontWeight: '800' },
  summaryLabel: { fontSize: 11, marginTop: 2 },
  containerHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  containerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 },
  containerName: { fontSize: 14, fontWeight: '700', flex: 1, marginRight: 8 },
  containerImage: { fontSize: 11 },
  containerActions: { flexDirection: 'row', gap: 6 },
  actionBtn: { width: 32, height: 32, borderRadius: 8, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  containerMetrics: { gap: 6 },
  containerMetric: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metricLabel: { fontSize: 11, fontWeight: '500', width: 30 },
  metricBarBg: { flex: 1, height: 5, borderRadius: 3, overflow: 'hidden' },
  metricBarFill: { height: '100%', borderRadius: 3 },
  metricVal: { fontSize: 11, fontWeight: '600', width: 36, textAlign: 'right' },
  containerInfoRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  containerInfoText: { fontSize: 11 },
});
