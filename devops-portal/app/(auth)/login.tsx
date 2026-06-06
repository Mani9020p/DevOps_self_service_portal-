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

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      setError('Enter your email and password');
      return;
    }
    setError('');
    setLoading(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const ok = await login(email.trim(), password.trim());
    setLoading(false);
    if (ok) {
      router.replace('/(tabs)/');
    } else {
      setError('Invalid credentials');
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient
        colors={['#FF990015', '#1F6FEB0A', '#0D1117']}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Top accent lines */}
      <View style={[styles.accent1, { backgroundColor: colors.primary }]} />
      <View style={[styles.accent2, { backgroundColor: colors.accent }]} />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 40 }]} keyboardShouldPersistTaps="handled">

          {/* Logo block */}
          <View style={styles.logoBlock}>
            <View style={[styles.logoBox, { backgroundColor: colors.primary, borderRadius: colors.radius }]}>
              <Feather name="terminal" size={28} color="#0D1117" />
            </View>
            <Text style={[styles.brand, { color: colors.foreground }]}>DevOps Portal</Text>
            <Text style={[styles.brandSub, { color: colors.mutedForeground }]}>Self-Service Developer Platform</Text>
          </View>

          {/* Card */}
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.glassBorder, borderRadius: colors.radius }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Sign in</Text>
            <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>Access your DevOps workspace</Text>

            {error ? (
              <View style={[styles.errorBox, { backgroundColor: colors.destructive + '1A', borderColor: colors.destructive + '40' }]}>
                <Feather name="alert-circle" size={14} color={colors.destructive} />
                <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
              </View>
            ) : null}

            <Text style={[styles.label, { color: colors.mutedForeground }]}>Email address</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.input, borderColor: colors.border, borderRadius: colors.radius - 4 }]}>
              <Feather name="mail" size={16} color={colors.mutedForeground} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.foreground }]}
                placeholder="you@company.com"
                placeholderTextColor={colors.mutedForeground}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
              />
            </View>

            <Text style={[styles.label, { color: colors.mutedForeground }]}>Password</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.input, borderColor: colors.border, borderRadius: colors.radius - 4 }]}>
              <Feather name="lock" size={16} color={colors.mutedForeground} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.foreground }]}
                placeholder="••••••••"
                placeholderTextColor={colors.mutedForeground}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPw}
                autoComplete="password"
              />
              <Pressable onPress={() => setShowPw(v => !v)} style={styles.eyeBtn}>
                <Feather name={showPw ? 'eye-off' : 'eye'} size={16} color={colors.mutedForeground} />
              </Pressable>
            </View>

            <Pressable onPress={handleLogin} disabled={loading} style={({ pressed }) => [styles.loginBtn, { backgroundColor: colors.primary, borderRadius: colors.radius - 4, opacity: pressed || loading ? 0.85 : 1 }]}>
              {loading ? <ActivityIndicator color="#0D1117" size="small" /> : (
                <>
                  <Feather name="log-in" size={16} color="#0D1117" />
                  <Text style={styles.loginBtnText}>Sign in</Text>
                </>
              )}
            </Pressable>

            <View style={styles.divider}>
              <View style={[styles.divLine, { backgroundColor: colors.border }]} />
              <Text style={[styles.divText, { color: colors.mutedForeground }]}>or</Text>
              <View style={[styles.divLine, { backgroundColor: colors.border }]} />
            </View>

            <Pressable onPress={() => router.push('/(auth)/register')} style={({ pressed }) => [styles.registerBtn, { borderColor: colors.border, borderRadius: colors.radius - 4, backgroundColor: colors.secondary, opacity: pressed ? 0.7 : 1 }]}>
              <Feather name="user-plus" size={15} color={colors.secondaryForeground} />
              <Text style={[styles.registerBtnText, { color: colors.secondaryForeground }]}>Create account</Text>
            </Pressable>
          </View>

          <Text style={[styles.demoHint, { color: colors.mutedForeground }]}>
            Demo: use any email + password
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: 24, justifyContent: 'center' },
  accent1: { position: 'absolute', top: 0, left: 0, right: 0, height: 3, opacity: 0.8 },
  accent2: { position: 'absolute', top: 3, left: 0, right: '30%', height: 1, opacity: 0.3 },
  logoBlock: { alignItems: 'center', marginBottom: 32 },
  logoBox: { width: 60, height: 60, justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  brand: { fontSize: 24, fontWeight: '700', letterSpacing: -0.5 },
  brandSub: { fontSize: 13, marginTop: 4, fontWeight: '400' },
  card: { borderWidth: 1, padding: 24 },
  cardTitle: { fontSize: 20, fontWeight: '700', marginBottom: 4 },
  cardSub: { fontSize: 13, marginBottom: 20 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderWidth: 1, borderRadius: 8, marginBottom: 16 },
  errorText: { fontSize: 13, fontWeight: '500', flex: 1 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 6, marginTop: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, paddingHorizontal: 12, height: 46 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15, height: '100%' },
  eyeBtn: { padding: 4 },
  loginBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 48, marginTop: 24, gap: 8 },
  loginBtnText: { color: '#0D1117', fontSize: 15, fontWeight: '700' },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 16, gap: 10 },
  divLine: { flex: 1, height: 1 },
  divText: { fontSize: 12 },
  registerBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 44, borderWidth: 1, gap: 8 },
  registerBtnText: { fontSize: 14, fontWeight: '600' },
  demoHint: { textAlign: 'center', fontSize: 12, marginTop: 24, fontStyle: 'italic' },
});
