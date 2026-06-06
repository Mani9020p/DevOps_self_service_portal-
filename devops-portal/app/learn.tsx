import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassCard } from '@/components/GlassCard';
import { useData, LearningTopic } from '@/contexts/DataContext';
import { useColors } from '@/hooks/useColors';

export default function LearnScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { learningTopics, updateTopicProgress } = useData();
  const [selectedTopic, setSelectedTopic] = useState<LearningTopic | null>(null);
  const [lessonIndex, setLessonIndex] = useState(0);
  const webPaddingTop = Platform.OS === 'web' ? 67 : 0;

  const overall = Math.round(learningTopics.reduce((sum, t) => sum + (t.completedLessons / t.lessons), 0) / learningTopics.length * 100);

  function openTopic(t: LearningTopic) {
    setSelectedTopic(t);
    setLessonIndex(0);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  function completeLesson() {
    if (!selectedTopic) return;
    const next = Math.min(selectedTopic.completedLessons + 1, selectedTopic.lessons);
    updateTopicProgress(selectedTopic.id, next);
    setSelectedTopic(prev => prev ? { ...prev, completedLessons: next } : null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (next >= selectedTopic.content.length && lessonIndex >= selectedTopic.content.length - 1) {
      setTimeout(() => setSelectedTopic(null), 300);
    } else {
      setLessonIndex(i => i + 1);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={['#D2992215', '#0D1117']} locations={[0, 0.4]} style={[StyleSheet.absoluteFill, { height: 200 }]} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + webPaddingTop + 10, paddingHorizontal: 20, paddingBottom: 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </Pressable>
        <View>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Learning Hub</Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>DevOps curriculum · {overall}% complete</Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 60, gap: 10 }} showsVerticalScrollIndicator={false}>
        {/* Overall progress */}
        <GlassCard style={{ marginBottom: 8 }}>
          <View style={styles.overallRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.overallLabel, { color: colors.mutedForeground }]}>Overall Progress</Text>
              <Text style={[styles.overallValue, { color: colors.foreground }]}>{overall}%</Text>
              <View style={[styles.progressBg, { backgroundColor: colors.border }]}>
                <LinearGradient colors={[colors.warning, colors.primary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.progressFill, { width: `${overall}%` }]} />
              </View>
            </View>
            <View style={[styles.trophyBox, { backgroundColor: colors.warning + '20' }]}>
              <Feather name="award" size={24} color={colors.warning} />
            </View>
          </View>
          <View style={styles.statsRow}>
            <Text style={[styles.statText, { color: colors.mutedForeground }]}>
              <Text style={{ color: colors.success, fontWeight: '700' }}>{learningTopics.filter(t => t.completedLessons === t.lessons).length}</Text> of {learningTopics.length} topics complete
            </Text>
            <Text style={[styles.statText, { color: colors.mutedForeground }]}>
              <Text style={{ color: colors.primary, fontWeight: '700' }}>{learningTopics.reduce((s, t) => s + t.completedLessons, 0)}</Text> lessons done
            </Text>
          </View>
        </GlassCard>

        {learningTopics.map(t => {
          const pct = Math.round((t.completedLessons / t.lessons) * 100);
          const isDone = t.completedLessons === t.lessons;
          return (
            <Pressable key={t.id} onPress={() => openTopic(t)} style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}>
              <GlassCard>
                <View style={styles.topicHeader}>
                  <View style={[styles.topicIcon, { backgroundColor: t.color + '20' }]}>
                    <Feather name={t.iconName as any} size={18} color={t.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.topicTitleRow}>
                      <Text style={[styles.topicTitle, { color: colors.foreground }]}>{t.title}</Text>
                      {isDone && (
                        <View style={[styles.doneBadge, { backgroundColor: colors.success + '20', borderColor: colors.success + '40' }]}>
                          <Feather name="check" size={10} color={colors.success} />
                          <Text style={[styles.doneText, { color: colors.success }]}>Done</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.topicDesc, { color: colors.mutedForeground }]}>{t.description}</Text>
                  </View>
                  <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
                </View>
                <View style={styles.topicProgress}>
                  <View style={[styles.progressBg, { backgroundColor: colors.border, flex: 1 }]}>
                    <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: isDone ? colors.success : t.color }]} />
                  </View>
                  <Text style={[styles.progressPct, { color: colors.mutedForeground }]}>{t.completedLessons}/{t.lessons}</Text>
                </View>
              </GlassCard>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Lesson modal */}
      <Modal visible={!!selectedTopic} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setSelectedTopic(null)}>
        {selectedTopic && (
          <View style={{ flex: 1, backgroundColor: colors.background }}>
            <LinearGradient colors={[selectedTopic.color + '15', '#0D1117']} locations={[0, 0.3]} style={StyleSheet.absoluteFill} />
            <View style={[styles.modalHeader, { paddingTop: insets.top + 16, paddingHorizontal: 20, borderBottomColor: colors.border }]}>
              <View style={[styles.topicIcon, { backgroundColor: selectedTopic.color + '20' }]}>
                <Feather name={selectedTopic.iconName as any} size={18} color={selectedTopic.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalTitle, { color: colors.foreground }]}>{selectedTopic.title}</Text>
                <Text style={[styles.modalSub, { color: colors.mutedForeground }]}>
                  Lesson {Math.min(lessonIndex + 1, selectedTopic.content.length)} of {selectedTopic.content.length}
                </Text>
              </View>
              <Pressable onPress={() => setSelectedTopic(null)}>
                <Feather name="x" size={22} color={colors.foreground} />
              </Pressable>
            </View>

            {selectedTopic.content[lessonIndex] && (
              <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
                <Text style={[styles.lessonTitle, { color: selectedTopic.color }]}>
                  {selectedTopic.content[lessonIndex].title}
                </Text>
                <Text style={[styles.lessonBody, { color: colors.foreground }]} selectable>
                  {selectedTopic.content[lessonIndex].body}
                </Text>
              </ScrollView>
            )}

            <View style={[styles.modalFooter, { paddingBottom: insets.bottom + 16, paddingHorizontal: 20, borderTopColor: colors.border }]}>
              <View style={[styles.lessonProgressBg, { backgroundColor: colors.border }]}>
                <View style={[styles.lessonProgressFill, { width: `${(selectedTopic.completedLessons / selectedTopic.lessons) * 100}%`, backgroundColor: selectedTopic.color }]} />
              </View>
              <Pressable
                onPress={completeLesson}
                style={[styles.nextBtn, { backgroundColor: selectedTopic.color }]}
              >
                <Text style={styles.nextBtnText}>
                  {selectedTopic.completedLessons >= selectedTopic.content.length ? 'Complete' : 'Mark complete & continue'}
                </Text>
                <Feather name="arrow-right" size={16} color="#FFF" />
              </Pressable>
            </View>
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  headerTitle: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  headerSub: { fontSize: 12, marginTop: 2 },
  overallRow: { flexDirection: 'row', gap: 16, alignItems: 'center', marginBottom: 12 },
  overallLabel: { fontSize: 12, marginBottom: 2 },
  overallValue: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
  progressBg: { height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  trophyBox: { width: 50, height: 50, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statText: { fontSize: 12 },
  topicHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  topicIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  topicTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  topicTitle: { fontSize: 15, fontWeight: '700' },
  topicDesc: { fontSize: 12 },
  doneBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, borderWidth: 1 },
  doneText: { fontSize: 10, fontWeight: '700' },
  topicProgress: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  progressPct: { fontSize: 11, fontWeight: '600', width: 36, textAlign: 'right' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 14, borderBottomWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: '700' },
  modalSub: { fontSize: 12 },
  lessonTitle: { fontSize: 20, fontWeight: '800', marginBottom: 16 },
  lessonBody: { fontSize: 15, lineHeight: 24 },
  modalFooter: { borderTopWidth: 1, paddingTop: 14, gap: 12 },
  lessonProgressBg: { height: 4, borderRadius: 2, overflow: 'hidden' },
  lessonProgressFill: { height: '100%', borderRadius: 2 },
  nextBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 50, borderRadius: 12, gap: 8 },
  nextBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
});
