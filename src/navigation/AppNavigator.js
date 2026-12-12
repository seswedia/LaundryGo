import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { VINTAGE } from "../services/api";

import SplashScreen from "../screens/SplashScreen";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import HomeScreen from "../screens/HomeScreen";
import ServiceScreen from "../screens/ServiceScreen";
import OrderScreen from "../screens/OrderScreen";
import PaymentScreen from "../screens/PaymentScreen";
import TrackingScreen from "../screens/TrackingScreen";
import HistoryScreen from "../screens/HistoryScreen";
import ProfileScreen from "../screens/ProfileScreen";
import AdminDashboardScreen from "../screens/admin/AdminDashboardScreen";

const RootStack = createNativeStackNavigator();
const MainStack = createNativeStackNavigator();
const AdminStack = createNativeStackNavigator();

const sharedHeaderOptions = {
  headerStyle: { backgroundColor: VINTAGE.colors.paper },
  headerTintColor: VINTAGE.colors.ink,
  headerTitleStyle: {
    fontFamily: VINTAGE.fonts.serif,
    fontWeight: "700",
  },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: VINTAGE.colors.bg },
};

function MainFlowNavigator() {
  return (
    <MainStack.Navigator initialRouteName="Home" screenOptions={sharedHeaderOptions}>
      <MainStack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "LaundryGo", headerBackVisible: false }}
      />
      <MainStack.Screen name="Services" component={ServiceScreen} options={{ title: "Layanan" }} />
      <MainStack.Screen name="Order" component={OrderScreen} options={{ title: "Pesanan" }} />
      <MainStack.Screen name="Payment" component={PaymentScreen} options={{ title: "Pembayaran" }} />
      <MainStack.Screen name="Tracking" component={TrackingScreen} options={{ title: "Lacak Cucian" }} />
      <MainStack.Screen name="History" component={HistoryScreen} options={{ title: "Riwayat" }} />
      <MainStack.Screen name="Profile" component={ProfileScreen} options={{ title: "Profil User" }} />
    </MainStack.Navigator>
  );
}

function AdminFlowNavigator() {
  return (
    <AdminStack.Navigator
      initialRouteName="AdminDashboard"
      screenOptions={sharedHeaderOptions}
    >
      <AdminStack.Screen
        name="AdminDashboard"
        component={AdminDashboardScreen}
        options={{ title: "Admin Panel" }}
      />
    </AdminStack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <RootStack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          ...sharedHeaderOptions,
          headerShown: false,
        }}
      >
        <RootStack.Screen name="Splash" component={SplashScreen} />
        <RootStack.Screen name="Login" component={LoginScreen} />
        <RootStack.Screen
          name="Register"
          component={RegisterScreen}
          options={{ headerShown: true, title: "Daftar Akun" }}
        />
        <RootStack.Screen name="MainFlow" component={MainFlowNavigator} />
        <RootStack.Screen name="AdminFlow" component={AdminFlowNavigator} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}