import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  Platform,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useAuth, useTheme, LAUNDRY_BANK_INFO } from '../context/AppContext';
import { CustomButton, CustomInput, TopBar } from '../components/ReusableComponents';
import { SUPABASE_URL } from '../config/supabase';

const SAMPLE_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
];

export default function ProfileScreen({ onBack, onLogout }) {
  const { user, updateProfile, updatePassword } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { width } = useWindowDimensions();
  const isCompact = width < 480;

  const [name, setName] = useState(user?.name || 'Pelanggan LaundryGo');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUri, setAvatarUri] = useState(user?.avatarUri || '');

  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const [feedback, setFeedback] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const [passFeedback, setPassFeedback] = useState('');
  const [passErr, setPassErr] = useState('');

  const initials = (name || 'LG')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const handlePickAvatar = async () => {
    setErrMsg('');
    setFeedback('');

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
        const file = e.target?.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setAvatarUri(reader.result);
            setFeedback(
              'Foto profil lingkaran dipilih. Klik "Simpan Data Pribadi" untuk menyimpan.'
            );
          }
        };
        reader.readAsDataURL(file);
      };
      input.click();
      return;
    }

    try {
      const ImagePicker = await import('expo-image-picker');
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        setErrMsg('Izin galeri diperlukan untuk memilih foto profil.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
      });
      if (!res.canceled && res.assets?.[0]?.uri) {
        setAvatarUri(res.assets[0].uri);
        setFeedback('Foto profil lingkaran berhasil dipilih.');
      }
    } catch {
      setErrMsg('Pemilih foto tidak tersedia di perangkat ini.');
    }
  };

  const handleSaveProfile = () => {
    if (!name.trim()) {
      setErrMsg('Nama lengkap wajib diisi.');
      setFeedback('');
      return;
    }
    setErrMsg('');
    updateProfile({
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      bio: bio.trim(),
      avatarUri,
    });
    setFeedback('Data pribadi dan foto profil lingkaran berhasil disimpan.');
  };

  const handleUpdatePassword = () => {
    setPassErr('');
    setPassFeedback('');
    const result = updatePassword(currentPass, newPass, confirmPass);
    if (!result?.ok) {
      setPassErr(result?.error || 'Gagal memperbarui kata sandi.');
      return;
    }
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    setPassFeedback(result.message || 'Kata sandi berhasil diperbarui.');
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
          title="Profil & Pengaturan"
          subtitle="Foto profil lingkaran, data pribadi & kata sandi"
          onBack={onBack}
        />

        <View
          style={[
            styles.card,
            isCompact && styles.cardCompact,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.avatarSection}>
            {avatarUri ? (
              <Image
                source={{ uri: avatarUri }}
                style={[styles.avatarCircle, { borderColor: theme.primary }]}
                resizeMode="cover"
              />
            ) : (
              <View
                style={[
                  styles.avatarCircle,
                  styles.avatarFallback,
                  { backgroundColor: theme.accentSoft, borderColor: theme.accent },
                ]}
              >
                <Text style={[styles.initialsText, { color: theme.accent }]}>
                  {initials || 'LG'}
                </Text>
              </View>
            )}

            <View style={styles.avatarInfo}>
              <Text style={[styles.heading, { color: theme.text }]}>
                {name || 'Pengguna LaundryGo'}
              </Text>
              <Text style={[styles.infoLine, { color: theme.textMuted }]}>
                {user?.email || '-'} • Peran: {user?.role || 'pelanggan'}
              </Text>

              <View style={styles.avatarBtnRow}>
                <CustomButton
                  title="Edit Foto Profil (FP)"
                  variant="outline"
                  onPress={handlePickAvatar}
                />
                {avatarUri ? (
                  <CustomButton
                    title="Hapus FP"
                    variant="outline"
                    onPress={() => setAvatarUri('')}
                  />
                ) : null}
              </View>
            </View>
          </View>

          <Text style={[styles.presetLabel, { color: theme.textMuted }]}>
            PILIH FOTO CONTOH (OPSIONAL)
          </Text>
          <View style={styles.presetRow}>
            {SAMPLE_AVATARS.map((url, idx) => (
              <CustomButton
                key={url}
                title={`Foto ${idx + 1}`}
                variant={avatarUri === url ? 'gold' : 'outline'}
                onPress={() => {
                  setAvatarUri(url);
                  setFeedback('');
                }}
                style={{ flex: 1, minWidth: 85 }}
              />
            ))}
          </View>

          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Edit Data Pribadi
          </Text>

          <CustomInput
            label="NAMA LENGKAP *"
            value={name}
            onChangeText={setName}
            placeholder="Masukkan nama lengkap"
          />

          <CustomInput
            label="NOMOR TELEPON / WHATSAPP"
            value={phone}
            onChangeText={setPhone}
            placeholder="0812-3456-7890"
            keyboardType="phone-pad"
          />

          <CustomInput
            label="ALAMAT PENJEMPUTAN / PENGANTARAN"
            value={address}
            onChangeText={setAddress}
            placeholder="Alamat lengkap rumah atau kantor"
          />

          <CustomInput
            label="BIO / CATATAN PREFERENSI"
            value={bio}
            onChangeText={setBio}
            placeholder="Catatan preferensi layanan laundry"
          />

          {errMsg ? <Text style={[styles.errText, { color: theme.danger }]}>{errMsg}</Text> : null}
          {feedback ? (
            <Text style={[styles.okText, { color: theme.success }]}>{feedback}</Text>
          ) : null}

          <CustomButton
            title="Simpan Data Pribadi"
            onPress={handleSaveProfile}
            style={{ marginTop: 16 }}
          />

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 4 }]}>
            Update Kata Sandi
          </Text>

          <CustomInput
            label="KATA SANDI SAAT INI *"
            value={currentPass}
            onChangeText={setCurrentPass}
            placeholder="Masukkan kata sandi lama"
            secureTextEntry
          />

          <CustomInput
            label="KATA SANDI BARU *"
            value={newPass}
            onChangeText={setNewPass}
            placeholder="Minimal 3 karakter"
            secureTextEntry
          />

          <CustomInput
            label="KONFIRMASI KATA SANDI BARU *"
            value={confirmPass}
            onChangeText={setConfirmPass}
            placeholder="Ulangi kata sandi baru"
            secureTextEntry
          />

          {passErr ? (
            <Text style={[styles.errText, { color: theme.danger }]}>{passErr}</Text>
          ) : null}
          {passFeedback ? (
            <Text style={[styles.okText, { color: theme.success }]}>{passFeedback}</Text>
          ) : null}

          <CustomButton
            title="Perbarui Kata Sandi"
            variant="gold"
            onPress={handleUpdatePassword}
            style={{ marginTop: 16 }}
          />

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <Text style={[styles.infoLine, { color: theme.textMuted }]}>
            Rekening Outlet: {LAUNDRY_BANK_INFO.bankName} — {LAUNDRY_BANK_INFO.accountNumber} ({LAUNDRY_BANK_INFO.accountHolder})
          </Text>
          <Text style={[styles.infoLine, { color: theme.textMuted }]}>
            Tema Aktif: {theme.mode === 'light' ? 'Terang' : 'Gelap'}
          </Text>
          <Text style={[styles.infoLine, { color: theme.textMuted }]}>
            Endpoint Database: {SUPABASE_URL}
          </Text>

          <CustomButton
            title={
              theme.mode === 'light' ? 'Ganti ke Mode Gelap' : 'Ganti ke Mode Terang'
            }
            variant="outline"
            onPress={toggleTheme}
            style={{ marginTop: 14 }}
          />

          <CustomButton
            title="Keluar dari Akun"
            variant="danger"
            onPress={onLogout}
            style={{ marginTop: 10 }}
          />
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
    maxWidth: 780,
    alignSelf: 'center',
    gap: 14,
  },
  card: {
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    width: '100%',
  },
  cardCompact: {
    padding: 14,
    borderRadius: 16,
  },
  avatarSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 14,
  },
  avatarCircle: {
    width: 84,
    height: 84,
    borderRadius: 999,
    borderWidth: 2.5,
    overflow: 'hidden',
    flexShrink: 0,
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsText: {
    fontSize: 26,
    fontWeight: '700',
  },
  avatarInfo: {
    flex: 1,
    minWidth: 180,
  },
  heading: {
    fontSize: 19,
    fontWeight: '700',
    flexShrink: 1,
  },
  infoLine: {
    fontSize: 13,
    marginTop: 5,
    lineHeight: 20,
    flexShrink: 1,
  },
  avatarBtnRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  presetLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginTop: 14,
    flexShrink: 1,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 18,
    flexShrink: 1,
  },
  divider: {
    height: 1,
    marginTop: 20,
    marginBottom: 12,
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