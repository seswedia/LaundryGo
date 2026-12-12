import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { AppProviders, useAuth, useTheme } from './src/context/AppContext';
import { fetchOrdersFromSupabase } from './src/services/ordersService';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import OrderScreen from './src/screens/OrderScreen';
import TrackingScreen from './src/screens/TrackingScreen';
import ProfileScreen from './src/screens/ProfileScreen';

function MainApp() {
  const { user, logout } = useAuth();
  const { theme } = useTheme();

  const [screen, setScreen] = useState('Home');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const rows = await fetchOrdersFromSupabase();
      setOrders(rows);
    } catch (err) {
      setError(err?.message || 'Gagal mengambil data pesanan dari Supabase.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadOrders();
      setScreen('Home');
    }
  }, [user, loadOrders]);

  if (!user) {
    return <LoginScreen onSuccess={() => setScreen('Home')} />;
  }

  if (screen === 'Form') {
    return (
      <OrderScreen
        selectedPackage={selectedPackage}
        onBack={() => {
          setSelectedPackage(null);
          setScreen('Home');
        }}
        onCreated={(newItem) => setOrders((prev) => [newItem, ...prev])}
      />
    );
  }

  if (screen === 'Detail' && selectedOrder) {
    return (
      <TrackingScreen
        order={selectedOrder}
        onBack={() => setScreen('Home')}
        onUpdated={(updatedItem) =>
          setOrders((prev) =>
            prev.map((o) => (o.id === updatedItem.id ? updatedItem : o))
          )
        }
        onDeleted={(deletedId) =>
          setOrders((prev) => prev.filter((o) => o.id !== deletedId))
        }
      />
    );
  }

  if (screen === 'Profile') {
    return (
      <ProfileScreen
        onBack={() => setScreen('Home')}
        onLogout={() => {
          logout();
          setScreen('Home');
        }}
      />
    );
  }

  return (
    <View style={[styles.flex, { backgroundColor: theme.bg }]}>
      <HomeScreen
        orders={orders}
        loading={loading}
        error={error}
        onRetry={loadOrders}
        onOpenDetail={(item) => {
          setSelectedOrder(item);
          setScreen('Detail');
        }}
        onGoForm={() => {
          setSelectedPackage(null);
          setScreen('Form');
        }}
        onSelectPackage={(pkg) => {
          setSelectedPackage(pkg);
          setScreen('Form');
        }}
        onGoProfile={() => setScreen('Profile')}
      />
    </View>
  );
}

export default function App() {
  return (
    <AppProviders>
      <MainApp />
    </AppProviders>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});