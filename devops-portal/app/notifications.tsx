import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useData, NotifType } from '@/contexts/DataContext';
import { useColors } from '@/hooks/useColors';

const NOTIF_ICONS: Record<NotifType, { icon: string; color: string }> = {
  success: { icon: 'check-circle', color: '#3FB950' },
  error: { icon: 'x-circle', color: '#F85149' },
  warning: { icon: 'alert-triangle', color: '#D29922' },
  info: { icon: 'info', color: '#58A6FF' },
};

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { notifications, markAllNotificationsRead, unreadCount } = useData();
  const webPaddingTop = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + webPaddingTop + 10, paddingHorizontal: 16, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Notifications</Text>
          {unreadCount > 0 && <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>{unreadCount} unread</Text>}
        </View>
        {unreadCount > 0 && (
          <Pressable onPress={() => { markAllNotificationsRead(); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }} style={({ pressed }) => [styles.markBtn, { backgroundColor: colors.secondary, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}>
            <Feather name="check" size={13} color={colors.foreground} />
            <Text style={[styles.markText, { color: colors.foreground }]}>Mark all read</Text>
          </Pressable>
        )}
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        {notifications.length === 0 ? (
          <View style={styles.empty}>
            <Feather name="bell-off" size={36} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No notifications</Text>
          </View>
        ) : (
          notifications.map((n, i) => {
            const meta = NOTIF_ICONS[n.type];
            return (
              <View key={n.id}>
                <View style={[styles.notifRow, { backgroundColor: n.read ? 'transparent' : meta.color + '08' }]}>
                  {!n.read && <View style={[styles.unreadDot, { backgroundColor: meta.color }]} />}
                  <View style={[styles.iconBox, { backgroundColor: meta.color + '20' }]}>
                    <Feather name={meta.icon as any} size={18} color={meta.color} />
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <View style={styles.notifTitleRow}>
                      <Text style={[styles.notifTitle, { color: colors.foreground }]}>{n.title}</Text>
                      <Text style={[styles.notifTime, { color: colors.mutedForeground }]}>{n.timestamp}</Text>
                    </View>
                    <Text style={[styles.notifMsg, { color: colors.mutedForeground }]}>{n.message}</Text>
                  </View>
                </View>
                {i < notifications.length - 1 && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingBottom: 12, gap: 10, borderBottomWidth: 1 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  headerSub: { fontSize: 12 },
  markBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8, borderWidth: 1 },
  markText: { fontSize: 12, fontWeight: '600' },
  notifRow: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 16, paddingVertical: 14, gap: 12, position: 'relative' },
  unreadDot: { position: 'absolute', left: 6, top: 20, width: 6, height: 6, borderRadius: 3 },
  iconBox: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  notifTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  notifTitle: { fontSize: 14, fontWeight: '700', flex: 1 },
  notifTime: { fontSize: 11 },
  notifMsg: { fontSize: 13, lineHeight: 18 },
  divider: { height: 1 },
  empty: { alignItems: 'center', marginTop: 80, gap: 12 },
  emptyText: { fontSize: 15 },
});
