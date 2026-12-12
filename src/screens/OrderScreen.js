import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, Platform, StyleSheet } from 'react-native';
import {
  useTheme,
  LAUNDRY_BANK_INFO,
  LAUNDRY_PACKAGES,
} from '../context/AppContext';
import { CustomButton, CustomInput, TopBar } from '../components/ReusableComponents';
import { createOrderInSupabase } from '../services/ordersService';

function BarcodeQRVisual({ codeText, bankName, accountNumber, accountHolder }) {
  const { theme } = useTheme();
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
    `${bankName}|${accountNumber}|${codeText}`
  )}`;

  return (
    <View
      style={[
        styles.transferBox,
        { backgroundColor: theme.surfaceSoft, borderColor: theme.border },
      ]}
    >
      <Text style={[styles.transferTitle, { color: theme.primaryDark }]}>
        Informasi Rekening &amp; Barcode Pembayaran
      </Text>
      <Text style={[styles.bankLine, { color: theme.text }]}>
        Bank Pemilik Laundry: <Text style={{ fontWeight: '700' }}>{bankName}</Text>
      </Text>
      <Text style={[styles.bankLine, { color: theme.textMuted }]}>
        No. Rekening: {accountNumber} ({accountHolder})
      </Text>

      <View style={styles.qrRow}>
        <Image
          source={{ uri: qrUrl }}
          style={[styles.qrImage, { borderColor: theme.border }]}
          resizeMode="contain"
        />
        <View style={{ flex: 1 }}>
          <Text style={[styles.qrCodeLabel, { color: theme.textMuted }]}>KODE REFERENSI QR</Text>
          <Text style={[styles.qrCodeVal, { color: theme.text }]}>{codeText}</Text>
          <Text style={[styles.bankLine, { color: theme.textMuted, marginTop: 6 }]}>
            Pindai kode QR atau transfer ke rekening di atas, lalu unggah bukti pembayaran di bawah.
          </Text>
        </View>
      </View>
    </View>
  );
}

export default function OrderScreen({ selectedPackage, onBack, onCreated }) {
  const { theme } = useTheme();
  const [namaPelanggan, setNamaPelanggan] = useState('');
  const [layanan, setLayanan] = useState(
    selectedPackage?.name || LAUNDRY_PACKAGES[0].name
  );
  const [hargaSatuan, setHargaSatuan] = useState(
    Number(selectedPackage?.pricePerUnit || LAUNDRY_PACKAGES[0].pricePerUnit)
  );
  const [jumlah, setJumlah] = useState('3');
  const [satuan, setSatuan] = useState(selectedPackage?.unit || 'kg');
  const [metodeBayar, setMetodeBayar] = useState('Tunai');
  const [buktiUri, setBuktiUri] = useState('');
  const [buktiName, setBuktiName] = useState('');
  const [catatan, setCatatan] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (selectedPackage) {
      setLayanan(selectedPackage.name || LAUNDRY_PACKAGES[0].name);
      setHargaSatuan(
        Number(selectedPackage.pricePerUnit || LAUNDRY_PACKAGES[0].pricePerUnit)
      );
      setSatuan(selectedPackage.unit || 'kg');
    }
  }, [selectedPackage]);

  const handlePickProof = async () => {
    setMsg('');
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
            setBuktiUri(reader.result);
            setBuktiName(file.name || 'bukti-transfer.jpg');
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
        setMsg('Izin galeri diperlukan untuk mengunggah bukti pembayaran.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
      });
      if (!res.canceled && res.assets?.[0]?.uri) {
        setBuktiUri(res.assets[0].uri);
        setBuktiName(res.assets[0].fileName || 'bukti-transfer.jpg');
      }
    } catch {
      setMsg('Pemilih gambar tidak tersedia pada perangkat ini.');
    }
  };

  const handleSave = async () => {
    const qty = Number(jumlah);
    if (!namaPelanggan.trim() || !layanan.trim() || Number.isNaN(qty) || qty <= 0) {
      setMsg('Nama pelanggan, layanan, dan jumlah (lebih dari 0) wajib diisi.');
      return;
    }

    if (metodeBayar === 'Transfer' && !buktiUri) {
      setMsg('Untuk metode Transfer, silakan unggah bukti pembayaran terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    setMsg('');

    const rate = Number(hargaSatuan) > 0 ? Number(hargaSatuan) : 10000;
    const extraNotes = [];
    if (catatan.trim()) extraNotes.push(catatan.trim());
    if (metodeBayar === 'Transfer') {
      extraNotes.push(
        `Bank: ${LAUNDRY_BANK_INFO.bankName} (${LAUNDRY_BANK_INFO.accountNumber})`
      );
      if (buktiName) extraNotes.push(`Bukti: ${buktiName}`);
    }

    const payload = {
      kode_order: `ORD-${Math.floor(100 + Math.random() * 900)}`,
      nama_pelanggan: namaPelanggan.trim(),
      layanan: layanan.trim(),
      jumlah: qty,
      satuan: satuan.trim() || 'kg',
      total_harga: qty * rate,
      metode_bayar: metodeBayar,
      status: 'Menunggu',
      tracking_stage: 'Menunggu Konfirmasi Admin',
      catatan: extraNotes.join(' • '),
    };

    try {
      const createdRow = await createOrderInSupabase(payload);
      const itemWithProof = {
        ...(createdRow || { id: Date.now(), ...payload }),
        bukti_pembayaran_uri: metodeBayar === 'Transfer' ? buktiUri : '',
        bank_tujuan: metodeBayar === 'Transfer' ? LAUNDRY_BANK_INFO.bankName : '',
      };
      onCreated(itemWithProof);
      onBack();
    } catch (err) {
      setMsg(err?.message || 'Gagal menyimpan pesanan.');
    } finally {
      setSubmitting(false);
    }
  };

  const estimatedTotal = Math.max(0, (Number(jumlah) || 0) * (Number(hargaSatuan) || 10000));

  return (
    <ScrollView contentContainerStyle={[styles.page, { backgroundColor: theme.bg }]}>
      <View style={styles.inner}>
        <TopBar
          title="Buat Pesanan Baru"
          subtitle="Pilih paket layanan & metode pembayaran Tunai atau Transfer"
          onBack={onBack}
        />

        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <CustomInput
            label="NAMA PELANGGAN *"
            value={namaPelanggan}
            onChangeText={setNamaPelanggan}
            placeholder="Contoh: Nadia Pratama"
          />

          <Text style={[styles.chipLabel, { color: theme.textMuted }]}>PILIHAN PAKET LAYANAN</Text>
          <View style={styles.chipRow}>
            {LAUNDRY_PACKAGES.map((pkg) => (
              <CustomButton
                key={pkg.id}
                title={`${pkg.name} (Rp ${pkg.pricePerUnit.toLocaleString('id-ID')}/${pkg.unit})`}
                variant={layanan === pkg.name ? 'primary' : 'outline'}
                onPress={() => {
                  setLayanan(pkg.name);
                  setHargaSatuan(pkg.pricePerUnit);
                  setSatuan(pkg.unit);
                }}
                style={{ flex: 1, minWidth: 180 }}
              />
            ))}
          </View>

          <CustomInput
            label="NAMA LAYANAN *"
            value={layanan}
            onChangeText={setLayanan}
            placeholder="Cuci Bersih & Setrika Uap"
          />

          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <CustomInput
                label="JUMLAH *"
                value={jumlah}
                onChangeText={setJumlah}
                keyboardType="numeric"
              />
            </View>
            <View style={{ flex: 1 }}>
              <CustomInput
                label="SATUAN"
                value={satuan}
                onChangeText={setSatuan}
                placeholder="kg / pcs"
              />
            </View>
          </View>

          <View style={[styles.estimateBox, { backgroundColor: theme.surfaceSoft }]}>
            <Text style={[styles.estimateText, { color: theme.primaryDark }]}>
              Estimasi Total: Rp {estimatedTotal.toLocaleString('id-ID')}
            </Text>
          </View>

          <Text style={[styles.chipLabel, { color: theme.textMuted }]}>
            METODE PEMBAYARAN (TUNAI / TRANSFER)
          </Text>
          <View style={styles.chipRow}>
            {['Tunai', 'Transfer'].map((pay) => (
              <CustomButton
                key={pay}
                title={pay}
                variant={metodeBayar === pay ? 'gold' : 'outline'}
                onPress={() => {
                  setMetodeBayar(pay);
                  setMsg('');
                }}
                style={{ flex: 1 }}
              />
            ))}
          </View>

          {metodeBayar === 'Transfer' ? (
            <View style={{ marginTop: 12 }}>
              <BarcodeQRVisual
                codeText={LAUNDRY_BANK_INFO.qrisCode}
                bankName={LAUNDRY_BANK_INFO.bankName}
                accountNumber={LAUNDRY_BANK_INFO.accountNumber}
                accountHolder={LAUNDRY_BANK_INFO.accountHolder}
              />

              <CustomButton
                title={buktiUri ? 'Ganti Bukti Pembayaran' : 'Upload Bukti Pembayaran'}
                variant="outline"
                onPress={handlePickProof}
                style={{ marginTop: 12 }}
              />

              {buktiUri ? (
                <View
                  style={[
                    styles.proofPreviewBox,
                    { backgroundColor: theme.surfaceSoft, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.proofName, { color: theme.success }]}>
                    Bukti terpilih: {buktiName || 'bukti-pembayaran.jpg'}
                  </Text>
                  <Image
                    source={{ uri: buktiUri }}
                    style={styles.proofImage}
                    resizeMode="contain"
                  />
                </View>
              ) : null}
            </View>
          ) : (
            <View
              style={[
                styles.cashNotice,
                { backgroundColor: theme.surfaceSoft, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.bankLine, { color: theme.text }]}>
                Pembayaran Tunai dilakukan saat penjemputan atau pengambilan pakaian di outlet.
              </Text>
            </View>
          )}

          <CustomInput
            label="CATATAN TAMBAHAN"
            value={catatan}
            onChangeText={setCatatan}
            placeholder="Contoh: pewangi lavender, alamat jemput"
          />

          {msg ? <Text style={[styles.errText, { color: theme.danger }]}>{msg}</Text> : null}

          <CustomButton
            title={submitting ? 'Menyimpan Pesanan...' : 'Simpan Pesanan'}
            onPress={handleSave}
            disabled={submitting}
            style={{ marginTop: 18 }}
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
  inner: {
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
    gap: 14,
  },
  card: {
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
  },
  chipLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginTop: 14,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 12,
  },
  estimateBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
  },
  estimateText: {
    fontSize: 14,
    fontWeight: '700',
  },
  transferBox: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  transferTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
  },
  bankLine: {
    fontSize: 13,
    lineHeight: 19,
  },
  qrRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 14,
    marginTop: 12,
  },
  qrImage: {
    width: 140,
    height: 140,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: '#FFFFFF',
  },
  qrCodeLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  qrCodeVal: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  proofPreviewBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
  },
  proofName: {
    fontSize: 12,
    fontWeight: '700',
  },
  proofImage: {
    width: '100%',
    height: 180,
    borderRadius: 10,
  },
  cashNotice: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  errText: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 10,
  },
});