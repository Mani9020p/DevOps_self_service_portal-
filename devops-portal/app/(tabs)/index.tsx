import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassCard } from '@/components/GlassCard';
import { MiniChart } from '@/components/MiniChart';
import { StatusBadge } from '@/components/StatusBadge';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { useColors } from '@/hooks/useColors';

const QUICK_ACTIONS = [
  { icon: 'upload-cloud', label: 'Deploy', color: '#3FB950', href: '/(tabs)/deploy' },
  { icon: 'activity', label: 'Monitor', color: '#58A6FF', href: '/(tabs)/monitor' },
  { icon: 'terminal', label: 'AI Help', color: '#FF9900', href: '/ai-assistant' },
  { icon: 'file-text', label: 'Logs', color: '#9B59B6', href: '/logs' },
  { icon: 'bell', label: 'Alerts', color: '#F85149', href: '/notifications' },
  { icon: 'book-open', label: 'Learn', color: '#D29922', href: '/learn' },
];

const ACTIVITY_ICONS: Record<string, { icon: string; color: string }> = {
  deploy: { icon: 'upload-cloud', color: '#3FB950' },
  build: { icon: 'tool', color: '#58A6FF' },
  alert: { icon: 'alert-triangle', color: '#D29922' },
  error: { icon: 'x-circle', color: '#F85149' },
  info: { icon: 'info', color: '#8B949E' },
};

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { projects, deployments, metrics, activity, unreadCount } = useData();

  const running = projects.filter(p => p.status === 'running').length;
  const errored = projects.filter(p => p.status === 'error').length;
  const recentDeploys = deployments.filter(d => d.status === 'success').length;
  const webPaddingTop = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={['#FF990010', '#0D1117']} locations={[0, 0.5]} style={[StyleSheet.absoluteFill, { height: 200 }]} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + webPaddingTop + 16, paddingHorizontal: 20 }]}>
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
              {getGreeting()}, {user?.name?.split(' ')[0] ?? 'Developer'}
            </Text>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>DevOps Portal</Text>
          </View>
          <View style={styles.headerRight}>
            <Pressable onPress={() => router.push('/notifications')} style={({ pressed }) => [styles.iconBtn, { backgroundColor: colors.secondary, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}>
              <Feather name="bell" size={18} color={colors.foreground} />
              {unreadCount > 0 && (
                <View style={[styles.badge, { backgroundColor: colors.destructive }]}>
                  <Text style={styles.badgeText}>{unreadCount}</Text>
                </View>
              )}
            </Pressable>
            <Pressable onPress={() => router.push('/ai-assistant')} style={({ pressed }) => [styles.iconBtn, { backgroundColor: colors.primary + '20', borderColor: colors.primary + '40', opacity: pressed ? 0.7 : 1 }]}>
              <Feather name="cpu" size={18} color={colors.primary} />
            </Pressable>
          </View>
        </View>

        {/* Status strip */}
        <View style={[styles.strip, { marginHorizontal: 20 }]}>
          {[
            { label: 'Running', value: running, color: colors.success },
            { label: 'Projects', value: projects.length, color: colors.info },
            { label: 'Deployments', value: recentDeploys, color: colors.primary },
            { label: 'Alerts', value: errored, color: errored > 0 ? colors.destructive : colors.mutedForeground },
          ].map((s) => (
            <GlassCard key={s.label} style={styles.stripCard} padding={12}>
              <Text style={[styles.stripValue, { color: s.color }]}>{s.value}</Text>
              <Text style={[styles.stripLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
            </GlassCard>
          ))}
        </View>

        {/* Resource overview */}
        <View style={[styles.section, { marginHorizontal: 20 }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>System Resources</Text>
          <GlassCard>
            <View style={styles.metricsRow}>
              {[
                { label: 'CPU', value: metrics.cpu, color: '#FF9900', data: metrics.cpuHistory },
                { label: 'Memory', value: metrics.memory, color: '#58A6FF', data: metrics.memHistory },
                { label: 'Storage', value: metrics.storage, color: '#3FB950', data: [] },
                { label: 'Network', value: metrics.networkIn, color: '#9B59B6', data: [] },
              ].map((m) => (
                <View key={m.label} style={styles.metricItem}>
                  <Text style={[styles.metricValue, { color: m.color }]}>{Math.round(m.value)}<Text style={[styles.metricUnit, { color: colors.mutedForeground }]}>%</Text></Text>
                  {m.data.length > 0 && <MiniChart data={m.data} color={m.color} height={24} width={60} />}
                  <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>{m.label}</Text>
                </View>
              ))}
            </View>
          </GlassCard>
        </View>

        {/* Quick actions */}
        <View style={[styles.section, { marginHorizontal: 20 }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {QUICK_ACTIONS.map((action) => (
              <Pressable
                key={action.label}
                onPress={async () => {
                  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push(action.href as any);
                }}
                style={({ pressed }) => [styles.actionBtn, { backgroundColor: colors.card, borderColor: action.color + '30', opacity: pressed ? 0.75 : 1 }]}
              >
                <View style={[styles.actionIcon, { backgroundColor: action.color + '20' }]}>
                  <Feather name={action.icon as any} size={20} color={action.color} />
                </View>
                <Text style={[styles.actionLabel, { color: colors.foreground }]}>{action.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Services health */}
        <View style={[styles.section, { marginHorizontal: 20 }]}>
          <View style={styles.sectionRow}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Services</Text>
            <Pressable onPress={() => router.push('/(tabs)/projects')}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
            </Pressable>
          </View>
          <GlassCard padding={0}>
            {projects.slice(0, 4).map((p, i) => (
              <View key={p.id}>
                <View style={[styles.serviceRow, { paddingHorizontal: 16, paddingVertical: 12 }]}>
                  <View style={[styles.serviceDot, { backgroundColor: p.status === 'running' ? colors.success : p.status === 'error' ? colors.destructive : p.status === 'building' ? colors.warning : colors.mutedForeground }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.serviceName, { color: colors.foreground }]}>{p.name}</Text>
                    <Text style={[styles.serviceEnv, { color: colors.mutedForeground }]}>{p.environment} · {p.language}</Text>
                  </View>
                  <StatusBadge status={p.status} size="sm" />
                </View>
                {i < 3 && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
              </View>
            ))}
          </GlassCard>
        </View>

        {/* Recent activity */}
        <View style={[styles.section, { marginHorizontal: 20 }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Activity</Text>
          <GlassCard padding={0}>
            {activity.map((item, i) => {
              const meta = ACTIVITY_ICONS[item.type] ?? ACTIVITY_ICONS.info;
              return (
                <View key={item.id}>
                  <View style={[styles.activityRow, { paddingHorizontal: 16, paddingVertical: 10 }]}>
                    <View style={[styles.activityIcon, { backgroundColor: meta.color + '20' }]}>
                      <Feather name={meta.icon as any} size={14} color={meta.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.activityMsg, { color: colors.foreground }]} numberOfLines={1}>{item.message}</Text>
                      <Text style={[styles.activityTime, { color: colors.mutedForeground }]}>{item.timestamp}</Text>
                    </View>
                  </View>
                  {i < activity.length - 1 && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
                </View>
              );
            })}
          </GlassCard>
        </View>
      </ScrollView>
    </View>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 },
  greeting: { fontSize: 13, fontWeight: '500', marginBottom: 2 },
  headerTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  headerRight: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 38, height: 38, borderRadius: 10, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  badge: { position: 'absolute', top: -4, right: -4, width: 16, height: 16, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  badgeText: { color: '#FFF', fontSize: 9, fontWeight: '700' },
  strip: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  stripCard: { flex: 1, alignItems: 'center' },
  stripValue: { fontSize: 22, fontWeight: '800' },
  stripLabel: { fontSize: 10, fontWeight: '500', marginTop: 2 },
  section: { marginTop: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  seeAll: { fontSize: 13, fontWeight: '600' },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  metricItem: { alignItems: 'center', gap: 4 },
  metricValue: { fontSize: 20, fontWeight: '800' },
  metricUnit: { fontSize: 11, fontWeight: '400' },
  metricLabel: { fontSize: 11, fontWeight: '500' },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionBtn: { width: '30%', flexGrow: 1, alignItems: 'center', padding: 14, borderRadius: 12, borderWidth: 1, gap: 8 },
  actionIcon: { width: 44, height: 44, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  actionLabel: { fontSize: 12, fontWeight: '600' },
  serviceRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  serviceDot: { width: 8, height: 8, borderRadius: 4 },
  serviceName: { fontSize: 14, fontWeight: '600' },
  serviceEnv: { fontSize: 11, marginTop: 1 },
  divider: { height: 1 },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  activityIcon: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  activityMsg: { fontSize: 13, fontWeight: '500' },
  activityTime: { fontSize: 11, marginTop: 2 },
});
