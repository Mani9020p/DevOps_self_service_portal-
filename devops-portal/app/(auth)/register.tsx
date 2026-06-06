import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { useColors } from '@/hooks/useColors';

export default function RegisterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleRegister() {
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('All fields are required');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setError('');
    setLoading(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const ok = await register(name.trim(), email.trim(), password.trim());
    setLoading(false);
    if (ok) router.replace('/(tabs)/');
    else setError('Registration failed. Try again.');
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={['#1F6FEB15', '#FF990008', '#0D1117']} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
      <View style={[styles.accent1, { backgroundColor: colors.accent }]} />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 40 }]} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={20} color={colors.foreground} />
          </Pressable>

          <View style={styles.header}>
            <View style={[styles.logoBox, { backgroundColor: colors.accent, borderRadius: colors.radius }]}>
              <Feather name="user-plus" size={24} color="#FFF" />
            </View>
            <Text style={[styles.title, { color: colors.foreground }]}>Create account</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>Join the DevOps Portal</Text>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.glassBorder, borderRadius: colors.radius }]}>
            {error ? (
              <View style={[styles.errorBox, { backgroundColor: colors.destructive + '1A', borderColor: colors.destructive + '40' }]}>
                <Feather name="alert-circle" size={14} color={colors.destructive} />
                <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
              </View>
            ) : null}

            {[
              { label: 'Full Name', icon: 'user', val: name, set: setName, ph: 'Jane Smith', type: undefined, pw: false },
              { label: 'Email', icon: 'mail', val: email, set: setEmail, ph: 'jane@company.com', type: 'email-address' as const, pw: false },
              { label: 'Password', icon: 'lock', val: password, set: setPassword, ph: '••••••••', type: undefined, pw: true },
            ].map((field) => (
              <View key={field.label}>
                <Text style={[styles.label, { color: colors.mutedForeground }]}>{field.label}</Text>
                <View style={[styles.inputWrap, { backgroundColor: colors.input, borderColor: colors.border, borderRadius: colors.radius - 4 }]}>
                  <Feather name={field.icon as any} size={15} color={colors.mutedForeground} style={styles.icon} />
                  <TextInput
                    style={[styles.input, { color: colors.foreground }]}
                    placeholder={field.ph}
                    placeholderTextColor={colors.mutedForeground}
                    value={field.val}
                    onChangeText={field.set}
                    autoCapitalize={field.pw || field.type === 'email-address' ? 'none' : 'words'}
                    keyboardType={field.type ?? 'default'}
                    secureTextEntry={field.pw && !showPw}
                  />
                  {field.pw && (
                    <Pressable onPress={() => setShowPw(v => !v)} style={styles.eyeBtn}>
                      <Feather name={showPw ? 'eye-off' : 'eye'} size={15} color={colors.mutedForeground} />
                    </Pressable>
                  )}
                </View>
              </View>
            ))}

            <Pressable onPress={handleRegister} disabled={loading} style={({ pressed }) => [styles.btn, { backgroundColor: colors.primary, borderRadius: colors.radius - 4, opacity: pressed || loading ? 0.85 : 1 }]}>
              {loading ? <ActivityIndicator color="#0D1117" size="small" /> : (
                <>
                  <Feather name="check" size={16} color="#0D1117" />
                  <Text style={styles.btnText}>Create account</Text>
                </>
              )}
            </Pressable>
          </View>

          <Pressable onPress={() => router.back()} style={styles.signInRow}>
            <Text style={[styles.signInText, { color: colors.mutedForeground }]}>Already have an account? </Text>
            <Text style={[styles.signInLink, { color: colors.primary }]}>Sign in</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: 24 },
  accent1: { position: 'absolute', top: 0, left: 0, right: 0, height: 3, opacity: 0.7 },
  backBtn: { marginBottom: 24, width: 40, height: 40, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 28 },
  logoBox: { width: 52, height: 52, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 13, marginTop: 4 },
  card: { borderWidth: 1, padding: 24, gap: 4 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderWidth: 1, borderRadius: 8, marginBottom: 8 },
  errorText: { fontSize: 13, fontWeight: '500', flex: 1 },
  label: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6, marginTop: 10 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, paddingHorizontal: 12, height: 46 },
  icon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15, height: '100%' },
  eyeBtn: { padding: 4 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 48, marginTop: 20, gap: 8 },
  btnText: { color: '#0D1117', fontSize: 15, fontWeight: '700' },
  signInRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  signInText: { fontSize: 14 },
  signInLink: { fontSize: 14, fontWeight: '600' },
});
