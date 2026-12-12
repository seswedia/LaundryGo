import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useAuth, useTheme } from '../context/AppContext';
import { CustomButton, CustomInput, TopBar } from '../components/ReusableComponents';

export default function LoginScreen({ onSuccess }) {
  const { login, registerAccount, resetPasswordByEmail } = useAuth();
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const isCompact = width < 480;

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('sandiaga@gmail.com');
  const [password, setPassword] = useState('123');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleSubmitLogin = async () => {
    if (!email.trim() || !password) {
      setErr('Email dan kata sandi wajib diisi.');
      setInfoMsg('');
      return;
    }
    setSubmitting(true);
    setErr('');
    setInfoMsg('');
    const res = await login(email, password);
    setSubmitting(false);

    if (!res?.ok) {
      setErr(res?.error || 'Gagal masuk.');
      return;
    }
    onSuccess?.(res?.role);
  };

  const handleSubmitRegister = () => {
    setErr('');
    setInfoMsg('');
    const res = registerAccount({
      name,
      email,
      password,
      phone,
      address,
    });
    if (!res?.ok) {
      setErr(res?.error || 'Gagal mendaftar akun baru.');
      return;
    }
    onSuccess?.(res?.role);
  };

  const handleSubmitForgot = async () => {
    setSubmitting(true);
    setErr('');
    setInfoMsg('');
    const res = await resetPasswordByEmail(resetEmail, newPassword, confirmPassword);
    setSubmitting(false);

    if (!res?.ok) {
      setErr(res?.error || 'Gagal mereset kata sandi.');
      return;
    }

    setEmail(resetEmail.trim().toLowerCase());
    setPassword(newPassword);
    setNewPassword('');
    setConfirmPassword('');
    setInfoMsg(res.message || 'Kata sandi berhasil diperbarui.');
    setMode('login');
  };

  return (
    <ScrollView
      contentContainerStyle={[
        styles.page,
        isCompact && styles.pageCompact,
        { backgroundColor: theme.bg },
      ]}
    >
      <View style={styles.inner}>
        <TopBar
          title="LaundryGo"
          subtitle="Layanan Perawatan Busana & Antar-Jemput"
        />

        <View
          style={[
            styles.authCard,
            isCompact && styles.authCardCompact,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              boxShadow: '0px 8px 24px rgba(28, 36, 33, 0.06)',
            },
          ]}
        >
          <View style={styles.modeRow}>
            <CustomButton
              title="Masuk"
              variant={mode === 'login' ? 'primary' : 'outline'}
              onPress={() => {
                setMode('login');
                setErr('');
              }}
              style={{ flex: 1, minWidth: 110 }}
            />
            <CustomButton
              title="Daftar Akun"
              variant={mode === 'register' ? 'primary' : 'outline'}
              onPress={() => {
                setMode('register');
                setEmail('');
                setPassword('');
                setErr('');
                setInfoMsg('');
              }}
              style={{ flex: 1, minWidth: 110 }}
            />
          </View>

          {mode === 'login' ? (
            <>
              <Text
                style={[
                  styles.heading,
                  isCompact && { fontSize: 17 },
                  { color: theme.text },
                ]}
              >
                Masuk ke Akun
              </Text>
              <Text style={[styles.subText, { color: theme.textMuted }]}>
                Akun pelanggan otomatis masuk ke halaman pengguna; akun admin (admin@laundrygo.com • sandi admin123) otomatis masuk ke halaman admin.
              </Text>

              <CustomInput
                label="ALAMAT EMAIL"
                value={email}
                onChangeText={setEmail}
                placeholder="nama@email.com"
                keyboardType="email-address"
              />

              <CustomInput
                label="KATA SANDI"
                value={password}
                onChangeText={setPassword}
                placeholder="Masukkan kata sandi"
                secureTextEntry
              />

              <TouchableOpacity
                onPress={() => {
                  setResetEmail(email);
                  setErr('');
                  setInfoMsg('');
                  setMode('forgot');
                }}
                style={styles.forgotLinkBtn}
              >
                <Text style={[styles.forgotLinkText, { color: theme.accent }]}>
                  Lupa Password? Reset Kata Sandi
                </Text>
              </TouchableOpacity>

              {infoMsg ? (
                <Text style={[styles.okText, { color: theme.success }]}>{infoMsg}</Text>
              ) : null}
              {err ? <Text style={[styles.errText, { color: theme.danger }]}>{err}</Text> : null}

              <CustomButton
                title={submitting ? 'Memeriksa Akun...' : 'Masuk'}
                onPress={handleSubmitLogin}
                disabled={submitting}
                style={{ marginTop: 16 }}
              />
            </>
          ) : null}

          {mode === 'register' ? (
            <>
              <Text
                style={[
                  styles.heading,
                  isCompact && { fontSize: 17 },
                  { color: theme.text },
                ]}
              >
                Buat Akun Baru
              </Text>
              <Text style={[styles.subText, { color: theme.textMuted }]}>
                Daftar akun baru untuk langsung masuk ke halaman pengguna dan memesan layanan laundry.
              </Text>

              <CustomInput
                label="NAMA LENGKAP *"
                value={name}
                onChangeText={setName}
                placeholder="Contoh: Sandiaga Uno"
              />

              <CustomInput
                label="ALAMAT EMAIL *"
                value={email}
                onChangeText={setEmail}
                placeholder="sandiaga@gmail.com"
                keyboardType="email-address"
              />

              <CustomInput
                label="KATA SANDI *"
                value={password}
                onChangeText={setPassword}
                placeholder="Minimal 3 karakter"
                secureTextEntry
              />

              <CustomInput
                label="NOMOR TELEPON / WHATSAPP"
                value={phone}
                onChangeText={setPhone}
                placeholder="0812-xxxx-xxxx"
                keyboardType="phone-pad"
              />

              <CustomInput
                label="ALAMAT PENJEMPUTAN"
                value={address}
                onChangeText={setAddress}
                placeholder="Jl. Merdeka No. 10"
              />

              {err ? <Text style={[styles.errText, { color: theme.danger }]}>{err}</Text> : null}

              <CustomButton
                title="Daftar & Masuk"
                onPress={handleSubmitRegister}
                style={{ marginTop: 18 }}
              />
            </>
          ) : null}

          {mode === 'forgot' ? (
            <>
              <Text
                style={[
                  styles.heading,
                  isCompact && { fontSize: 17 },
                  { color: theme.text },
                ]}
              >
                Lupa Password
              </Text>
              <Text style={[styles.subText, { color: theme.textMuted }]}>
                Masukkan email akun terdaftar atau email pelanggan yang ada di Supabase untuk mengatur ulang kata sandi.
              </Text>

              <CustomInput
                label="ALAMAT EMAIL TERDAFTAR *"
                value={resetEmail}
                onChangeText={setResetEmail}
                placeholder="contoh: sandiaga@gmail.com atau admin@laundrygo.com"
                keyboardType="email-address"
              />

              <CustomInput
                label="KATA SANDI BARU *"
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Minimal 3 karakter"
                secureTextEntry
              />

              <CustomInput
                label="KONFIRMASI KATA SANDI BARU *"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Ulangi kata sandi baru"
                secureTextEntry
              />

              {err ? <Text style={[styles.errText, { color: theme.danger }]}>{err}</Text> : null}

              <CustomButton
                title={submitting ? 'Menyimpan Sandi...' : 'Simpan Kata Sandi Baru'}
                variant="gold"
                onPress={handleSubmitForgot}
                disabled={submitting}
                style={{ marginTop: 18 }}
              />

              <CustomButton
                title="Kembali ke Masuk"
                variant="outline"
                onPress={() => {
                  setMode('login');
                  setErr('');
                }}
                style={{ marginTop: 10 }}
              />
            </>
          ) : null}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    padding: 18,
  },
  pageCompact: {
    padding: 12,
  },
  inner: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    gap: 14,
  },
  authCard: {
    padding: 22,
    borderRadius: 20,
    borderWidth: 1,
    width: '100%',
  },
  authCardCompact: {
    padding: 15,
    borderRadius: 16,
  },
  modeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  heading: {
    fontSize: 19,
    fontWeight: '700',
    flexShrink: 1,
  },
  subText: {
    fontSize: 13,
    marginTop: 6,
    lineHeight: 19,
    flexShrink: 1,
  },
  forgotLinkBtn: {
    alignSelf: 'flex-end',
    marginTop: 10,
    paddingVertical: 4,
    maxWidth: '100%',
  },
  forgotLinkText: {
    fontSize: 12,
    fontWeight: '700',
    flexShrink: 1,
  },
  errText: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 10,
    lineHeight: 19,
    flexShrink: 1,
  },
  okText: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 10,
    lineHeight: 19,
    flexShrink: 1,
  },
});