import React, { useState } from 'react';
import { View, Text, ScrollView, Image, StyleSheet, ActivityIndicator } from 'react-native';
import { useAuth, useTheme, LAUNDRY_PACKAGES } from '../context/AppContext';
import { CustomButton, CustomInput, CardItem, TopBar } from '../components/ReusableComponents';

function getOrderImage(layanan = '') {
  const s = String(layanan).toLowerCase();
  if (s.includes('bed') || s.includes('sprei') || s.includes('selimut')) {
    return LAUNDRY_PACKAGES[1].imageUri;
  }
  if (s.includes('express') || s.includes('kilat') || s.includes('setrika')) {
    return LAUNDRY_PACKAGES[2].imageUri;
  }
  return LAUNDRY_PACKAGES[0].imageUri;
}

export default function HomeScreen({
  orders,
  loading,
  error,
  onRetry,
  onOpenDetail,
  onGoForm,
  onSelectPackage,
  onGoProfile,
}) {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');

  const isAdmin = String(user?.role || '').toLowerCase() === 'admin';

  const visibleOrders = orders.filter((item) => {
    const matchStatus =
      statusFilter === 'Semua' ||
      String(item.status || '').toLowerCase() === statusFilter.toLowerCase();
    const q = search.trim().toLowerCase();
    const matchText =
      !q ||
      String(item.kode_order || '').toLowerCase().includes(q) ||
      String(item.nama_pelanggan || '').toLowerCase().includes(q) ||
      String(item.layanan || '').toLowerCase().includes(q) ||
      String(item.tracking_stage || '').toLowerCase().includes(q);
    return matchStatus && matchText;
  });

  const totalPesanan = orders.length;
  const totalDiterima = orders.filter(
    (o) => String(o.status || '').toLowerCase() === 'diterima'
  ).length;
  const totalNilai = orders.reduce((acc, o) => acc + Number(o.total_harga || 0), 0);

  return (
    <ScrollView contentContainerStyle={[styles.page, { backgroundColor: theme.bg }]}>
      <View style={styles.inner}>
        <TopBar
          title={isAdmin ? 'Kelola Pesanan Outlet' : 'Pesanan Saya'}
          subtitle={`Masuk sebagai ${user?.name || 'Pengguna'} • Peran: ${
            isAdmin ? 'Admin Outlet' : 'Pelanggan'
          }`}
          rightTitle="Profil"
          onRightPress={onGoProfile}
        />

        <View style={styles.statsRow}>
          <View
            style={[
              styles.statCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>TOTAL PAKET</Text>
            <Text style={[styles.statVal, { color: theme.text }]}>{totalPesanan}</Text>
          </View>
          <View
            style={[
              styles.statCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>DITERIMA</Text>
            <Text style={[styles.statVal, { color: theme.primaryDark }]}>{totalDiterima}</Text>
          </View>
          <View
            style={[
              styles.statCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>TOTAL NILAI</Text>
            <Text style={[styles.statVal, { color: theme.accent }]} numberOfLines={1}>
              Rp {totalNilai.toLocaleString('id-ID')}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.catalogSection,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.catalogHeader}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.catalogTitle, { color: theme.text }]}>
                Menu Paket Tersedia
              </Text>
              <Text style={[styles.catalogSub, { color: theme.textMuted }]}>
                Pilih paket perawatan busana untuk langsung mengisi formulir pesanan.
              </Text>
            </View>
            <CustomButton title="+ Buat Pesanan" onPress={onGoForm} />
          </View>

          <View style={styles.packageGrid}>
            {LAUNDRY_PACKAGES.map((pkg) => (
              <View
                key={pkg.id}
                style={[
                  styles.packageCard,
                  {
                    backgroundColor: theme.inputBg,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Image
                  source={{ uri: pkg.imageUri }}
                  style={styles.packageImg}
                  resizeMode="cover"
                />
                <View style={styles.packageBody}>
                  <View style={styles.packageTopRow}>
                    <Text style={[styles.packageName, { color: theme.text }]} numberOfLines={1}>
                      {pkg.name}
                    </Text>
                    <Text style={[styles.packageEta, { color: theme.accent }]}>
                      {pkg.eta}
                    </Text>
                  </View>
                  <Text style={[styles.packagePrice, { color: theme.primaryDark }]}>
                    Rp {pkg.pricePerUnit.toLocaleString('id-ID')} / {pkg.unit}
                  </Text>
                  <Text style={[styles.packageDesc, { color: theme.textMuted }]} numberOfLines={2}>
                    {pkg.description}
                  </Text>
                  <CustomButton
                    title="Pesan Paket Ini"
                    variant="outline"
                    onPress={() => onSelectPackage?.(pkg)}
                    style={{ marginTop: 10 }}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        <View
          style={[
            styles.toolbarCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.actionRow}>
            <Text style={[styles.listSectionTitle, { color: theme.text }]}>
              Daftar Pesanan Aktif
            </Text>
            <CustomButton
              title="Segarkan Data"
              variant="outline"
              onPress={onRetry}
            />
          </View>

          <CustomInput
            label="CARI PESANAN"
            value={search}
            onChangeText={setSearch}
            placeholder="Ketik kode order, nama pelanggan, layanan, atau tahap tracking..."
          />

          <View style={styles.filterRow}>
            {['Semua', 'Menunggu', 'Diterima', 'Ditolak'].map((st) => (
              <CustomButton
                key={st}
                title={st}
                variant={statusFilter === st ? 'primary' : 'outline'}
                onPress={() => setStatusFilter(st)}
                style={{ flex: 1 }}
              />
            ))}
          </View>
        </View>

        {loading ? (
          <View
            style={[
              styles.centerBox,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <ActivityIndicator size="large" color={theme.primary} />
            <Text style={[styles.emptySub, { color: theme.textMuted }]}>
              Memuat daftar pesanan terbaru...
            </Text>
          </View>
        ) : null}

        {error ? (
          <View
            style={[
              styles.errorCard,
              { backgroundColor: theme.surface, borderColor: theme.danger },
            ]}
          >
            <Text style={[styles.errTitle, { color: theme.danger }]}>
              Terjadi Gangguan Koneksi Data
            </Text>
            <Text style={[styles.errText, { color: theme.textMuted }]}>{error}</Text>
            <CustomButton title="Coba Lagi" onPress={onRetry} style={{ marginTop: 12 }} />
          </View>
        ) : null}

        {!loading && !error && visibleOrders.length === 0 ? (
          <CardItem
            title="Belum Ada Pesanan yang Cocok"
            subtitle="Coba ubah kata kunci pencarian atau pilih salah satu paket di atas."
          />
        ) : null}

        {visibleOrders.map((item) => (
          <CardItem
            key={String(item.id)}
            imageUri={getOrderImage(item.layanan)}
            title={`${item.kode_order || `ORD-${item.id}`} • ${item.nama_pelanggan}`}
            subtitle={`${item.layanan} (${item.jumlah} ${item.satuan}) • Tahap: ${
              item.tracking_stage || 'Menunggu Konfirmasi Admin'
            }`}
            meta={`Total Rp ${Number(item.total_harga || 0).toLocaleString('id-ID')} • Bayar: ${
              item.metode_bayar || 'Tunai'
            }`}
            badge={item.status || 'Menunggu'}
            onPress={() => onOpenDetail(item)}
          />
        ))}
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
    maxWidth: 920,
    alignSelf: 'center',
    gap: 14,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    flex: 1,
    minWidth: 160,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  statVal: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 6,
  },
  catalogSection: {
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
  },
  catalogHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  catalogTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  catalogSub: {
    fontSize: 13,
    marginTop: 3,
  },
  packageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  packageCard: {
    flex: 1,
    minWidth: 240,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  packageImg: {
    width: '100%',
    height: 120,
  },
  packageBody: {
    padding: 14,
  },
  packageTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  packageName: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },
  packageEta: {
    fontSize: 11,
    fontWeight: '700',
  },
  packagePrice: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
  },
  packageDesc: {
    fontSize: 12,
    marginTop: 5,
    lineHeight: 18,
  },
  toolbarCard: {
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  listSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  centerBox: {
    padding: 28,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    gap: 10,
  },
  errorCard: {
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
  },
  errTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  errText: {
    fontSize: 13,
    marginTop: 4,
    lineHeight: 19,
  },
  emptySub: {
    fontSize: 13,
  },
});