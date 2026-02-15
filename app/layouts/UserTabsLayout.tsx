import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../src/context/ThemeContext'; // 👈 Theme hook

import HomeScreen from '../screens/dashboard/user/UserDashboard';
import PlantsScreen from '../screens/dashboard/user/PlantsScreen';
import DevicesScreen from '../screens/dashboard/user/DevicesScreen';
import InsightsStack from './InsightsStack';
import DiseaseScreen from '../screens/dashboard/user/DiseaseScreen';
import MaintenanceScreen from '../screens/dashboard/user/MaintenanceScreen';
import OrdersScreen from '../screens/dashboard/user/OrdersScreen';
import SettingsScreen from '../screens/dashboard/user/SettingsScreen';
import WiFiConfigScreen from '../screens/dashboard/user/WiFiConfigScreen';

const Tab = createBottomTabNavigator();

export default function UserTabsLayout() {

  // ✅ Correct destructuring from ThemeContext
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,

        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },

        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          height: 70,
          paddingBottom: 10,
          paddingTop: 10,
          position: 'absolute',
          left: 10,
          right: 10,
          bottom: 20,
          borderRadius: 20,

          shadowColor: colors.shadow,
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 6,
        },
      }}
    >

      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="MyPlants"
        component={PlantsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="leaf" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Devices"
        component={DevicesScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="chip" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="WiFiSetup"
        component={WiFiConfigScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="wifi-cog" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Insights"
        component={InsightsStack}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="chart-line" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Disease"
        component={DiseaseScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="biohazard" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Maintenance"
        component={MaintenanceScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="tools" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Orders"
        component={OrdersScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="cart" size={size} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="cog" size={size} color={color} />
          ),
        }}
      />

    </Tab.Navigator>
  );
}
