import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassCard } from '@/components/GlassCard';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { useColors } from '@/hooks/useColors';

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { learningTopics, projects } = useData();
  const webPaddingTop = Platform.OS === 'web' ? 67 : 0;

  const totalProgress = Math.round(learningTopics.reduce((sum, t) => sum + (t.completedLessons / t.lessons), 0) / learningTopics.length * 100);
  const completedTopics = learningTopics.filter(t => t.completedLessons === t.lessons).length;

  function handleLogout() {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: async () => { await logout(); router.replace('/(auth)/login'); } },
    ]);
  }

  const SETTINGS = [
    { icon: 'terminal', label: 'AI Assistant', sub: 'DevOps AI helper', color: colors.primary, action: () => router.push('/ai-assistant') },
    { icon: 'book-open', label: 'Learning Hub', sub: `${completedTopics}/${learningTopics.length} topics complete`, color: colors.warning, action: () => router.push('/learn') },
    { icon: 'file-text', label: 'View Logs', sub: 'Real-time system logs', color: '#9B59B6', action: () => router.push('/logs') },
    { icon: 'bell', label: 'Notifications', sub: 'Alerts & deployment updates', color: colors.info, action: () => router.push('/notifications') },
  ];

  const initials = user?.name?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() ?? 'D';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={['#FF990015', '#0D1117']} locations={[0, 0.5]} style={[StyleSheet.absoluteFill, { height: 200 }]} />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + webPaddingTop + 16, paddingHorizontal: 20, paddingBottom: 24 }]}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Profile</Text>
        </View>

        {/* User card */}
        <View style={[styles.userCard, { marginHorizontal: 20 }]}>
          <GlassCard>
            <View style={styles.userRow}>
              <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.userName, { color: colors.foreground }]}>{user?.name ?? 'Developer'}</Text>
                <Text style={[styles.userEmail, { color: colors.mutedForeground }]}>{user?.email ?? ''}</Text>
                <View style={[styles.roleBadge, { backgroundColor: user?.role === 'admin' ? colors.primary + '20' : colors.info + '20', borderColor: user?.role === 'admin' ? colors.primary + '40' : colors.info + '40' }]}>
                  <Feather name={user?.role === 'admin' ? 'shield' : 'code'} size={10} color={user?.role === 'admin' ? colors.primary : colors.info} />
                  <Text style={[styles.roleText, { color: user?.role === 'admin' ? colors.primary : colors.info }]}>{user?.role ?? 'developer'}</Text>
                </View>
              </View>
              <View style={[styles.editBtn, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
                <Feather name="edit-2" size={14} color={colors.foreground} />
              </View>
            </View>

            <View style={[styles.statsDivider, { backgroundColor: colors.border }]} />

            <View style={styles.statsRow}>
              {[
                { label: 'Projects', value: projects.length },
                { label: 'Running', value: projects.filter(p => p.status === 'running').length },
                { label: 'Member since', value: user?.joinedAt ?? 'Today', wide: true },
              ].map(s => (
                <View key={s.label} style={[styles.statItem, s.wide ? { flex: 1.5 } : { flex: 1 }]}>
                  <Text style={[styles.statValue, { color: colors.primary }]}>{s.value}</Text>
                  <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
                </View>
              ))}
            </View>
          </GlassCard>
        </View>

        {/* Learning progress */}
        <View style={[styles.section, { marginHorizontal: 20 }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Learning Progress</Text>
            <Pressable onPress={() => router.push('/learn')}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
            </Pressable>
          </View>
          <GlassCard>
            <View style={styles.overallProgress}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>Overall progress</Text>
                <Text style={[styles.progressValue, { color: colors.foreground }]}>{totalProgress}%</Text>
                <View style={[styles.progressBarBg, { backgroundColor: colors.border }]}>
                  <LinearGradient colors={[colors.primary, colors.info]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.progressBarFill, { width: `${totalProgress}%` }]} />
                </View>
              </View>
              <View style={[styles.trophyIcon, { backgroundColor: colors.primary + '20' }]}>
                <Feather name="award" size={22} color={colors.primary} />
              </View>
            </View>

            {learningTopics.slice(0, 3).map(t => (
              <View key={t.id} style={styles.topicRow}>
                <View style={[styles.topicDot, { backgroundColor: t.color }]} />
                <Text style={[styles.topicName, { color: colors.foreground }]}>{t.title}</Text>
                <Text style={[styles.topicCount, { color: colors.mutedForeground }]}>{t.completedLessons}/{t.lessons}</Text>
                <View style={[styles.topicBarBg, { backgroundColor: colors.border }]}>
                  <View style={[styles.topicBarFill, { width: `${(t.completedLessons / t.lessons) * 100}%`, backgroundColor: t.color }]} />
                </View>
              </View>
            ))}
          </GlassCard>
        </View>

        {/* Quick links */}
        <View style={[styles.section, { marginHorizontal: 20 }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Access</Text>
          <GlassCard padding={0}>
            {SETTINGS.map((s, i) => (
              <View key={s.label}>
                <Pressable onPress={s.action} style={({ pressed }) => [styles.settingRow, { paddingHorizontal: 16, paddingVertical: 14, opacity: pressed ? 0.7 : 1 }]}>
                  <View style={[styles.settingIcon, { backgroundColor: s.color + '20' }]}>
                    <Feather name={s.icon as any} size={16} color={s.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.settingLabel, { color: colors.foreground }]}>{s.label}</Text>
                    <Text style={[styles.settingSub, { color: colors.mutedForeground }]}>{s.sub}</Text>
                  </View>
                  <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
                </Pressable>
                {i < SETTINGS.length - 1 && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
              </View>
            ))}
          </GlassCard>
        </View>

        {/* Logout */}
        <View style={{ marginHorizontal: 20, marginTop: 8 }}>
          <Pressable onPress={handleLogout} style={({ pressed }) => [styles.logoutBtn, { backgroundColor: colors.destructive + '15', borderColor: colors.destructive + '40', opacity: pressed ? 0.7 : 1 }]}>
            <Feather name="log-out" size={16} color={colors.destructive} />
            <Text style={[styles.logoutText, { color: colors.destructive }]}>Sign out</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {},
  headerTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  userCard: { marginBottom: 4 },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  avatar: { width: 52, height: 52, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#0D1117', fontSize: 20, fontWeight: '800' },
  userName: { fontSize: 17, fontWeight: '700' },
  userEmail: { fontSize: 13, marginTop: 2 },
  roleBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, borderWidth: 1, alignSelf: 'flex-start', marginTop: 6 },
  roleText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  editBtn: { width: 34, height: 34, borderRadius: 8, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  statsDivider: { height: 1, marginBottom: 14 },
  statsRow: { flexDirection: 'row' },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 11, marginTop: 2 },
  section: { marginTop: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  seeAll: { fontSize: 13, fontWeight: '600' },
  overallProgress: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  progressLabel: { fontSize: 12, marginBottom: 2 },
  progressValue: { fontSize: 28, fontWeight: '800', marginBottom: 6 },
  progressBarBg: { height: 6, borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 3 },
  trophyIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  topicRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  topicDot: { width: 8, height: 8, borderRadius: 4 },
  topicName: { flex: 1, fontSize: 13 },
  topicCount: { fontSize: 11 },
  topicBarBg: { width: 60, height: 4, borderRadius: 2, overflow: 'hidden' },
  topicBarFill: { height: '100%', borderRadius: 2 },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingIcon: { width: 36, height: 36, borderRadius: 9, justifyContent: 'center', alignItems: 'center' },
  settingLabel: { fontSize: 14, fontWeight: '600' },
  settingSub: { fontSize: 12, marginTop: 1 },
  divider: { height: 1 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 46, borderRadius: 10, borderWidth: 1, gap: 8 },
  logoutText: { fontSize: 14, fontWeight: '700' },
});
