import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassCard } from '@/components/GlassCard';
import { StatusBadge } from '@/components/StatusBadge';
import { useData, Project, Environment } from '@/contexts/DataContext';
import { useColors } from '@/hooks/useColors';

const FILTER_TABS = ['All', 'Running', 'Stopped', 'Error'] as const;
const LANG_ICONS: Record<string, string> = {
  React: 'code', Python: 'cpu', 'Node.js': 'server', Go: 'zap', Rust: 'shield', TypeScript: 'type',
};

export default function ProjectsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { projects, addProject, deleteProject } = useData();
  const [filter, setFilter] = useState<'All' | 'Running' | 'Stopped' | 'Error'>('All');
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newEnv, setNewEnv] = useState<Environment>('development');
  const [newLang, setNewLang] = useState('Node.js');
  const webPaddingTop = Platform.OS === 'web' ? 67 : 0;

  const filtered = projects.filter(p => {
    const matchesFilter = filter === 'All' || p.status.toLowerCase() === filter.toLowerCase() || (filter === 'Stopped' && (p.status === 'stopped' || p.status === 'building'));
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  function handleCreate() {
    if (!newName.trim()) return;
    addProject({ name: newName.trim(), description: newDesc.trim() || 'New project', status: 'stopped', environment: newEnv, language: newLang, branch: 'main' });
    setNewName(''); setNewDesc(''); setModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function handleDelete(p: Project) {
    Alert.alert('Delete Project', `Delete "${p.name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { deleteProject(p.id); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); } },
    ]);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={['#1F6FEB10', '#0D1117']} locations={[0, 0.4]} style={[StyleSheet.absoluteFill, { height: 200 }]} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + webPaddingTop + 16, paddingHorizontal: 20, paddingBottom: 12 }]}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Projects</Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>{projects.length} total · {projects.filter(p => p.status === 'running').length} running</Text>
        </View>
        <Pressable onPress={() => setModalVisible(true)} style={({ pressed }) => [styles.addBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 }]}>
          <Feather name="plus" size={18} color="#0D1117" />
          <Text style={styles.addBtnText}>New</Text>
        </Pressable>
      </View>

      {/* Search */}
      <View style={[styles.searchWrap, { marginHorizontal: 20, backgroundColor: colors.input, borderColor: colors.border, borderRadius: colors.radius }]}>
        <Feather name="search" size={15} color={colors.mutedForeground} />
        <TextInput
          style={[styles.searchInput, { color: colors.foreground }]}
          placeholder="Search projects..."
          placeholderTextColor={colors.mutedForeground}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && <Pressable onPress={() => setSearch('')}><Feather name="x" size={15} color={colors.mutedForeground} /></Pressable>}
      </View>

      {/* Filter tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {FILTER_TABS.map(tab => (
          <Pressable key={tab} onPress={() => setFilter(tab)} style={[styles.filterTab, { backgroundColor: filter === tab ? colors.primary : colors.secondary, borderColor: filter === tab ? colors.primary : colors.border }]}>
            <Text style={[styles.filterText, { color: filter === tab ? '#0D1117' : colors.secondaryForeground }]}>{tab}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* List */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100, gap: 10 }} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 && (
          <View style={styles.emptyState}>
            <Feather name="layers" size={36} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No projects found</Text>
          </View>
        )}
        {filtered.map(p => (
          <GlassCard key={p.id} padding={0}>
            <View style={styles.projectCard}>
              <View style={[styles.langBadge, { backgroundColor: colors.secondary }]}>
                <Feather name={(LANG_ICONS[p.language] ?? 'code') as any} size={14} color={colors.primary} />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <View style={styles.projectTop}>
                  <Text style={[styles.projectName, { color: colors.foreground }]}>{p.name}</Text>
                  <StatusBadge status={p.status} size="sm" />
                </View>
                <Text style={[styles.projectDesc, { color: colors.mutedForeground }]} numberOfLines={1}>{p.description}</Text>
                <View style={styles.projectMeta}>
                  <View style={styles.metaChip}>
                    <Feather name="git-branch" size={11} color={colors.mutedForeground} />
                    <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{p.branch}</Text>
                  </View>
                  <View style={styles.metaChip}>
                    <Feather name="clock" size={11} color={colors.mutedForeground} />
                    <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{p.lastDeployed}</Text>
                  </View>
                  <View style={[styles.envChip, { backgroundColor: envColor(p.environment) + '20', borderColor: envColor(p.environment) + '40' }]}>
                    <Text style={[styles.envText, { color: envColor(p.environment) }]}>{p.environment}</Text>
                  </View>
                </View>
              </View>
              <Pressable onPress={() => handleDelete(p)} style={styles.deleteBtn}>
                <Feather name="trash-2" size={15} color={colors.mutedForeground} />
              </Pressable>
            </View>
          </GlassCard>
        ))}
      </ScrollView>

      {/* Create modal */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <Pressable style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]} onPress={() => setModalVisible(false)} />
        <View style={[styles.modalSheet, { backgroundColor: colors.card, borderColor: colors.border, paddingBottom: insets.bottom + 20 }]}>
          <View style={[styles.modalHandle, { backgroundColor: colors.border }]} />
          <Text style={[styles.modalTitle, { color: colors.foreground }]}>New Project</Text>

          {[
            { label: 'Project Name', val: newName, set: setNewName, ph: 'my-service' },
            { label: 'Description', val: newDesc, set: setNewDesc, ph: 'What does this project do?' },
          ].map(f => (
            <View key={f.label}>
              <Text style={[styles.formLabel, { color: colors.mutedForeground }]}>{f.label}</Text>
              <TextInput
                style={[styles.formInput, { backgroundColor: colors.input, borderColor: colors.border, color: colors.foreground, borderRadius: colors.radius - 4 }]}
                placeholder={f.ph}
                placeholderTextColor={colors.mutedForeground}
                value={f.val}
                onChangeText={f.set}
              />
            </View>
          ))}

          <Text style={[styles.formLabel, { color: colors.mutedForeground }]}>Environment</Text>
          <View style={styles.envRow}>
            {(['development', 'staging', 'production'] as Environment[]).map(e => (
              <Pressable key={e} onPress={() => setNewEnv(e)} style={[styles.envOption, { backgroundColor: newEnv === e ? colors.primary : colors.secondary, borderColor: newEnv === e ? colors.primary : colors.border }]}>
                <Text style={[styles.envOptionText, { color: newEnv === e ? '#0D1117' : colors.secondaryForeground }]}>{e}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.formLabel, { color: colors.mutedForeground }]}>Language / Framework</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {['React', 'Node.js', 'Python', 'Go', 'TypeScript', 'Rust'].map(l => (
                <Pressable key={l} onPress={() => setNewLang(l)} style={[styles.envOption, { backgroundColor: newLang === l ? colors.accent : colors.secondary, borderColor: newLang === l ? colors.accent : colors.border }]}>
                  <Text style={[styles.envOptionText, { color: newLang === l ? '#FFF' : colors.secondaryForeground }]}>{l}</Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>

          <Pressable onPress={handleCreate} style={[styles.createBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}>
            <Feather name="plus" size={16} color="#0D1117" />
            <Text style={styles.createBtnText}>Create Project</Text>
          </Pressable>
        </View>
      </Modal>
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
  addBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, height: 36, borderRadius: 8, gap: 6 },
  addBtnText: { color: '#0D1117', fontSize: 14, fontWeight: '700' },
  searchWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, paddingHorizontal: 12, height: 40, gap: 8, marginTop: 12 },
  searchInput: { flex: 1, fontSize: 14 },
  filterScroll: { marginTop: 10, marginBottom: 10 },
  filterTab: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  filterText: { fontSize: 13, fontWeight: '600' },
  projectCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 14 },
  langBadge: { width: 38, height: 38, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  projectTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  projectName: { fontSize: 14, fontWeight: '700', flex: 1, marginRight: 8 },
  projectDesc: { fontSize: 12 },
  projectMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  metaChip: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  metaText: { fontSize: 11 },
  envChip: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, borderWidth: 1 },
  envText: { fontSize: 10, fontWeight: '600' },
  deleteBtn: { padding: 6 },
  emptyState: { alignItems: 'center', marginTop: 60, gap: 12 },
  emptyText: { fontSize: 15 },
  modalBackdrop: { flex: 1 },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, borderBottomWidth: 0, padding: 20, paddingTop: 12 },
  modalHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 16 },
  formLabel: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6, marginTop: 10 },
  formInput: { height: 42, borderWidth: 1, paddingHorizontal: 12, fontSize: 14 },
  envRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  envOption: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, borderWidth: 1 },
  envOptionText: { fontSize: 12, fontWeight: '600' },
  createBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 48, gap: 8 },
  createBtnText: { color: '#0D1117', fontSize: 15, fontWeight: '700' },
});
