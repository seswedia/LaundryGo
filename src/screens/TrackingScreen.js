import React, { useState } from 'react';
import { View, Text, ScrollView, Image, Platform, StyleSheet } from 'react-native';
import { useAuth, useTheme, LAUNDRY_BANK_INFO } from '../context/AppContext';
import { CustomButton, CustomInput, TopBar } from '../components/ReusableComponents';
import { updateOrderInSupabase, deleteOrderInSupabase } from '../services/ordersService';

const OUTLET_COORDS = {
  lat: -10.1772,
  lng: 123.607,
  label: 'Outlet LaundryGo & Rute Kurir',
};

function TrackingMapPanel({ trackingStage }) {
  const { theme } = useTheme();
  const { lat, lng, label } = OUTLET_COORDS;
  const bbox = `${lng - 0.015}%2C${lat - 0.012}%2C${lng + 0.015}%2C${lat + 0.012}`;
  const embedSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`;

  return (
    <View
      style={[
        styles.mapCard,
        { backgroundColor: theme.surfaceSoft, borderColor: theme.border },
      ]}
    >
      <Text style={[styles.mapTitle, { color: theme.primaryDark }]}>
        Peta Lokasi &amp; Pemantauan Kurir
      </Text>
      <Text style={[styles.mapSub, { color: theme.textMuted }]}>
        {label} • Tahap aktif: {trackingStage || 'Menunggu Konfirmasi Admin'}
      </Text>

      {Platform.OS === 'web' ? (
        <View style={styles.iframeWrap}>
          <iframe
            title="Peta Tracking LaundryGo"
            src={embedSrc}
            style={{
              width: '100%',
              height: '100%',
              border: 0,
              borderRadius: 12,
            }}
          />
        </View>
      ) : (
        <View style={[styles.nativeMapBox, { borderColor: theme.border }]}>
          <Text style={[styles.mapSub, { color: theme.text }]}>
            Koordinat Rute: {lat}, {lng}
          </Text>
          <Text style={[styles.mapSub, { color: theme.textMuted }]}>
            Status Kurir: {trackingStage || 'Menunggu Konfirmasi Admin'}
          </Text>
        </View>
      )}
    </View>
  );
}

export default function TrackingScreen({ order, onBack, onUpdated, onDeleted }) {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [status, setStatus] = useState(order?.status || 'Menunggu');
  const [trackingStage, setTrackingStage] = useState(
    order?.tracking_stage || 'Penjemputan Cucian'
  );
  const [jumlah, setJumlah] = useState(String(order?.jumlah ?? 1));
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  if (!order) return null;

  const isAdmin = String(user?.role || '').toLowerCase() === 'admin';

  const handleUpdate = async () => {
    setSaving(true);
    setErrMsg('');
    const nextQty = Math.max(1, Number(jumlah) || order.jumlah || 1);
    const patchBody = {
      jumlah: nextQty,
      total_harga: nextQty * 10000,
      status: isAdmin ? status : order.status || 'Menunggu',
      tracking_stage: isAdmin
        ? trackingStage.trim() || 'Sedang Diproses'
        : order.tracking_stage || 'Menunggu Konfirmasi Admin',
    };

    try {
      const updatedRow = await updateOrderInSupabase(order.id, patchBody);
      onUpdated({
        ...(updatedRow || { ...order, ...patchBody }),
        bukti_pembayaran_uri: order.bukti_pembayaran_uri || '',
      });
      onBack();
    } catch (err) {
      setErrMsg(err?.message || 'Gagal memperbarui status pesanan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    setErrMsg('');
    try {
      await deleteOrderInSupabase(order.id);
      onDeleted(order.id);
      onBack();
    } catch (err) {
      setErrMsg(err?.message || 'Gagal menghapus pesanan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={[styles.page, { backgroundColor: theme.bg }]}>
      <View style={styles.inner}>
        <TopBar
          title="Detail & Tracking Pesanan"
          subtitle={order.kode_order || `ORD-${order.id}`}
          onBack={onBack}
        />

        <TrackingMapPanel trackingStage={trackingStage} />

        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.heading, { color: theme.text }]}>
            {order.nama_pelanggan}
          </Text>
          <Text style={[styles.metaLine, { color: theme.textMuted }]}>
            Layanan: {order.layanan} • Metode Bayar: {order.metode_bayar || 'Tunai'}
          </Text>
          {String(order.metode_bayar || '').toLowerCase() === 'transfer' ? (
            <Text style={[styles.metaLine, { color: theme.primaryDark }]}>
              Rekening Tujuan: {LAUNDRY_BANK_INFO.bankName} ({LAUNDRY_BANK_INFO.accountNumber})
            </Text>
          ) : null}
          <Text style={[styles.metaLine, { color: theme.textMuted }]}>
            Catatan: {order.catatan || 'Tidak ada catatan tambahan'}
          </Text>

          {order.bukti_pembayaran_uri ? (
            <View style={{ marginTop: 12 }}>
              <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
                BUKTI PEMBAYARAN TERLAMPIR
              </Text>
              <Image
                source={{ uri: order.bukti_pembayaran_uri }}
                style={styles.proofImg}
                resizeMode="contain"
              />
            </View>
          ) : null}

          <CustomInput
            label="JUMLAH PAKET"
            value={jumlah}
            onChangeText={setJumlah}
            keyboardType="numeric"
          />

          {isAdmin ? (
            <>
              <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
                TAHAP TRACKING CEPAT (ADMIN)
              </Text>
              <View style={styles.stageRow}>
                {[
                  'Penjemputan Cucian',
                  'Proses Cuci & Setrika',
                  'Sedang Diantar Kurir',
                ].map((stage) => (
                  <CustomButton
                    key={stage}
                    title={stage}
                    variant={trackingStage === stage ? 'primary' : 'outline'}
                    onPress={() => setTrackingStage(stage)}
                    style={{ flex: 1, minWidth: 150 }}
                  />
                ))}
              </View>

              <CustomInput
                label="KETERANGAN TAHAP TRACKING"
                value={trackingStage}
                onChangeText={setTrackingStage}
                placeholder="Misal: Sedang Diantar Kurir"
              />

              <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
                STATUS PERSETUJUAN OUTLET (ADMIN)
              </Text>
              <View style={styles.statusRow}>
                {['Menunggu', 'Diterima', 'Ditolak'].map((st) => (
                  <CustomButton
                    key={st}
                    title={st}
                    variant={status === st ? 'gold' : 'outline'}
                    onPress={() => {
                      setStatus(st);
                      if (
                        st === 'Diterima' &&
                        trackingStage === 'Menunggu Konfirmasi Admin'
                      ) {
                        setTrackingStage('Penjemputan Cucian');
                      }
                      if (st === 'Ditolak') {
                        setTrackingStage('Pesanan Ditolak Admin');
                      }
                    }}
                    style={{ flex: 1 }}
                  />
                ))}
              </View>
            </>
          ) : (
            <Text style={[styles.metaLine, { color: theme.textMuted, marginTop: 12 }]}>
              Perubahan tahap tracking dan status persetujuan hanya dapat dilakukan oleh Admin Outlet.
            </Text>
          )}

          {errMsg ? <Text style={[styles.errText, { color: theme.danger }]}>{errMsg}</Text> : null}

          <CustomButton
            title={saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            onPress={handleUpdate}
            disabled={saving}
            style={{ marginTop: 18 }}
          />

          <CustomButton
            title="Hapus Pesanan"
            variant="danger"
            onPress={handleDelete}
            disabled={saving}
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
  inner: {
    width: '100%',
    maxWidth: 820,
    alignSelf: 'center',
    gap: 14,
  },
  mapCard: {
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
  },
  mapTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  mapSub: {
    fontSize: 13,
    marginTop: 4,
    lineHeight: 19,
  },
  iframeWrap: {
    width: '100%',
    height: 240,
    marginTop: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  nativeMapBox: {
    marginTop: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  card: {
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
  },
  heading: {
    fontSize: 19,
    fontWeight: '700',
  },
  metaLine: {
    fontSize: 13,
    marginTop: 5,
    lineHeight: 20,
  },
  proofImg: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    marginTop: 8,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginTop: 14,
  },
  stageRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  statusRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  errText: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 10,
  },
});