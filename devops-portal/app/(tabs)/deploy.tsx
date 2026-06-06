import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassCard } from '@/components/GlassCard';
import { StatusBadge } from '@/components/StatusBadge';
import { useData, Deployment } from '@/contexts/DataContext';
import { useColors } from '@/hooks/useColors';

const STAGE_COLORS: Record<string, string> = {
  success: '#3FB950',
  failed: '#F85149',
  building: '#D29922',
  pending: '#8B949E',
  cancelled: '#8B949E',
};

function PipelineStages({ stages }: { stages: Deployment['stages'] }) {
  const colors = useColors();
  return (
    <View style={styles.pipeline}>
      {stages.map((s, i) => (
        <React.Fragment key={s.name}>
          <View style={styles.stageItem}>
            <View style={[styles.stageCircle, { backgroundColor: STAGE_COLORS[s.status] + '25', borderColor: STAGE_COLORS[s.status] }]}>
              {s.status === 'success' && <Feather name="check" size={10} color={STAGE_COLORS[s.status]} />}
              {s.status === 'failed' && <Feather name="x" size={10} color={STAGE_COLORS[s.status]} />}
              {s.status === 'building' && <Feather name="loader" size={10} color={STAGE_COLORS[s.status]} />}
              {(s.status === 'pending' || s.status === 'cancelled') && <View style={[styles.stageDot, { backgroundColor: STAGE_COLORS[s.status] }]} />}
            </View>
            <Text style={[styles.stageName, { color: STAGE_COLORS[s.status] }]}>{s.name}</Text>
            {s.duration !== '-' && <Text style={[styles.stageDur, { color: colors.mutedForeground }]}>{s.duration}</Text>}
          </View>
          {i < stages.length - 1 && <View style={[styles.stageLine, { backgroundColor: STAGE_COLORS[stages[i + 1].status] === '#8B949E' ? colors.border : STAGE_COLORS[s.status] }]} />}
        </React.Fragment>
      ))}
    </View>
  );
}

export default function DeployScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { deployments, projects } = useData();
  const [activeTab, setActiveTab] = useState<'recent' | 'cicd'>('recent');
  const webPaddingTop = Platform.OS === 'web' ? 67 : 0;

  const running = projects.filter(p => p.status === 'running');

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={['#3FB95010', '#0D1117']} locations={[0, 0.4]} style={[StyleSheet.absoluteFill, { height: 200 }]} />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + webPaddingTop + 16, paddingHorizontal: 20, paddingBottom: 12 }]}>
          <View>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>Deploy</Text>
            <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>Deployments & CI/CD Pipelines</Text>
          </View>
          <Pressable onPress={() => router.push('/logs')} style={({ pressed }) => [styles.logsBtn, { backgroundColor: colors.secondary, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}>
            <Feather name="file-text" size={16} color={colors.foreground} />
            <Text style={[styles.logsBtnText, { color: colors.foreground }]}>Logs</Text>
          </Pressable>
        </View>

        {/* Tabs */}
        <View style={[styles.tabRow, { marginHorizontal: 20 }]}>
          {(['recent', 'cicd'] as const).map(t => (
            <Pressable key={t} onPress={() => setActiveTab(t)} style={[styles.tab, { backgroundColor: activeTab === t ? colors.primary : colors.secondary, borderColor: activeTab === t ? colors.primary : colors.border }]}>
              <Text style={[styles.tabText, { color: activeTab === t ? '#0D1117' : colors.secondaryForeground }]}>
                {t === 'recent' ? 'Deployments' : 'CI/CD Pipeline'}
              </Text>
            </Pressable>
          ))}
        </View>

        {activeTab === 'recent' && (
          <View style={{ marginHorizontal: 20 }}>
            {/* One-click deploy */}
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>One-click Deploy</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {running.slice(0, 4).map(p => (
                  <Pressable
                    key={p.id}
                    onPress={async () => {
                      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    }}
                    style={({ pressed }) => [styles.deployCard, { backgroundColor: colors.card, borderColor: colors.primary + '30', opacity: pressed ? 0.8 : 1 }]}
                  >
                    <View style={[styles.deployIcon, { backgroundColor: colors.primary + '20' }]}>
                      <Feather name="upload-cloud" size={20} color={colors.primary} />
                    </View>
                    <Text style={[styles.deployName, { color: colors.foreground }]}>{p.name}</Text>
                    <Text style={[styles.deployEnv, { color: colors.mutedForeground }]}>{p.environment}</Text>
                    <View style={[styles.deployBtn, { backgroundColor: colors.primary }]}>
                      <Text style={styles.deployBtnText}>Deploy</Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            {/* Recent deployments */}
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Deployments</Text>
            <View style={{ gap: 10 }}>
              {deployments.map(d => (
                <GlassCard key={d.id} padding={0}>
                  <View style={{ padding: 14 }}>
                    <View style={styles.deployRow}>
                      <View style={{ flex: 1 }}>
                        <View style={styles.deployRowTop}>
                          <Text style={[styles.deployRowName, { color: colors.foreground }]}>{d.projectName}</Text>
                          <StatusBadge status={d.status} size="sm" />
                        </View>
                        <Text style={[styles.deployVersion, { color: colors.primary }]}>{d.version}</Text>
                        <View style={styles.deployRowMeta}>
                          <Feather name="git-branch" size={11} color={colors.mutedForeground} />
                          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{d.branch}</Text>
                          <Text style={[styles.metaDot, { color: colors.mutedForeground }]}>·</Text>
                          <Feather name="user" size={11} color={colors.mutedForeground} />
                          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{d.author}</Text>
                          <Text style={[styles.metaDot, { color: colors.mutedForeground }]}>·</Text>
                          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{d.timestamp}</Text>
                        </View>
                      </View>
                      <View style={{ alignItems: 'flex-end', gap: 4 }}>
                        <View style={[styles.envBadge, { backgroundColor: envColor(d.environment) + '20', borderColor: envColor(d.environment) + '40' }]}>
                          <Text style={[styles.envText, { color: envColor(d.environment) }]}>{d.environment}</Text>
                        </View>
                        {d.duration !== '-' && <Text style={[styles.duration, { color: colors.mutedForeground }]}>{d.duration}</Text>}
                      </View>
                    </View>
                    <View style={[styles.divider, { backgroundColor: colors.border }]} />
                    <PipelineStages stages={d.stages} />
                  </View>
                </GlassCard>
              ))}
            </View>
          </View>
        )}

        {activeTab === 'cicd' && (
          <View style={{ marginHorizontal: 20, gap: 16 }}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Pipeline Templates</Text>
            {[
              { name: 'Node.js App', desc: 'Build → Test → Docker → Deploy', icon: 'server', color: '#3FB950', steps: ['Checkout', 'Install', 'Lint', 'Test', 'Build', 'Docker Push', 'Deploy'] },
              { name: 'Python Service', desc: 'pytest → Coverage → Container → Release', icon: 'cpu', color: '#58A6FF', steps: ['Checkout', 'Setup Python', 'pip install', 'pytest', 'Coverage', 'Build Image', 'Push & Deploy'] },
              { name: 'React Frontend', desc: 'ESLint → Build → S3 → CloudFront', icon: 'code', color: '#FF9900', steps: ['Checkout', 'pnpm install', 'ESLint', 'Build', 'Upload to S3', 'Invalidate CDN'] },
              { name: 'Full Stack', desc: 'Monorepo CI with parallel jobs', icon: 'layers', color: '#9B59B6', steps: ['Checkout', 'Setup', 'Parallel Tests', 'Build All', 'Integration Tests', 'Staging', 'Production'] },
            ].map(t => (
              <GlassCard key={t.name}>
                <View style={styles.cicdHeader}>
                  <View style={[styles.cicdIcon, { backgroundColor: t.color + '20' }]}>
                    <Feather name={t.icon as any} size={18} color={t.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cicdName, { color: colors.foreground }]}>{t.name}</Text>
                    <Text style={[styles.cicdDesc, { color: colors.mutedForeground }]}>{t.desc}</Text>
                  </View>
                  <Pressable style={[styles.useBtn, { backgroundColor: t.color + '20', borderColor: t.color + '40' }]}>
                    <Text style={[styles.useBtnText, { color: t.color }]}>Use</Text>
                  </Pressable>
                </View>
                <View style={styles.stepsRow}>
                  {t.steps.map((step, i) => (
                    <React.Fragment key={step}>
                      <View style={[styles.stepChip, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
                        <Text style={[styles.stepText, { color: colors.secondaryForeground }]}>{step}</Text>
                      </View>
                      {i < t.steps.length - 1 && <Feather name="chevron-right" size={10} color={colors.mutedForeground} />}
                    </React.Fragment>
                  ))}
                </View>
              </GlassCard>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function envColor(e: string) {
  if (e === 'production') return '#3FB950';
  if (e === 'staging') return '#D29922';
  return '#58A6FF';
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  headerTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  headerSub: { fontSize: 12, marginTop: 2 },
  logsBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 36, borderRadius: 8, borderWidth: 1 },
  logsBtnText: { fontSize: 13, fontWeight: '600' },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  tabText: { fontSize: 13, fontWeight: '600' },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  deployCard: { width: 140, padding: 14, borderRadius: 12, borderWidth: 1, gap: 8, alignItems: 'center' },
  deployIcon: { width: 44, height: 44, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  deployName: { fontSize: 13, fontWeight: '700', textAlign: 'center' },
  deployEnv: { fontSize: 11, textAlign: 'center' },
  deployBtn: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 6, width: '100%', alignItems: 'center' },
  deployBtnText: { color: '#0D1117', fontSize: 12, fontWeight: '700' },
  deployRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  deployRowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 },
  deployRowName: { fontSize: 14, fontWeight: '700', flex: 1, marginRight: 8 },
  deployVersion: { fontSize: 12, fontWeight: '600', marginBottom: 4 },
  deployRowMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  metaText: { fontSize: 11 },
  metaDot: { fontSize: 11 },
  envBadge: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 4, borderWidth: 1 },
  envText: { fontSize: 10, fontWeight: '600' },
  duration: { fontSize: 11 },
  divider: { height: 1, marginVertical: 10 },
  pipeline: { flexDirection: 'row', alignItems: 'center' },
  stageItem: { alignItems: 'center', gap: 3 },
  stageCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, justifyContent: 'center', alignItems: 'center' },
  stageDot: { width: 5, height: 5, borderRadius: 3 },
  stageName: { fontSize: 9, fontWeight: '600', textAlign: 'center' },
  stageDur: { fontSize: 8 },
  stageLine: { flex: 1, height: 1.5, marginBottom: 14 },
  cicdHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  cicdIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  cicdName: { fontSize: 15, fontWeight: '700' },
  cicdDesc: { fontSize: 12, marginTop: 2 },
  useBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6, borderWidth: 1 },
  useBtnText: { fontSize: 12, fontWeight: '700' },
  stepsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, alignItems: 'center' },
  stepChip: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 4, borderWidth: 1 },
  stepText: { fontSize: 10, fontWeight: '500' },
});
