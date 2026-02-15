import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../src/context/ThemeContext'; // ✅ Theme hook

import DashboardScreen from '../screens/dashboard/admin/AdminDashboard';
import UsersScreen from '../screens/dashboard/admin/UsersScreen';
import AllPlantsScreen from '../screens/dashboard/admin/AllPlantsScreen';
import MaintenanceScreen from '../screens/dashboard/admin/MaintenanceScreen';
import PlantsScreen from '../screens/dashboard/admin/PlantsScreen';
import OrdersScreen from '../screens/dashboard/admin/OrdersScreen';
import SettingsScreen from '../screens/dashboard/admin/SettingsScreen';

const Tab = createBottomTabNavigator();

export default function AdminTabsLayout() {
  // ✅ Destructure colors from theme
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
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="view-dashboard" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Users"
        component={UsersScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account-group" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="AllPlants"
        component={AllPlantsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="sprout-outline" size={size} color={color} />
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
        name="SellPlants"
        component={PlantsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="sprout" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Orders"
        component={OrdersScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="receipt" size={size} color={color} />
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
