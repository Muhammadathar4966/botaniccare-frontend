import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminTabsLayout from './AdminTabsLayout';
import UserDetailScreen from '../screens/dashboard/admin/UserDetailScreen'; // ✅ Detail screen
import AdminNotificationsScreen from '../screens/dashboard/admin/AdminNotificationsScreen';
import AdminNotificationDetailScreen from '../screens/dashboard/admin/AdminNotificationDetailScreen';

export type AdminRootStackParamList = {
  AdminTabs: undefined;
  UserDetail: { userId: string };
  AdminNotifications: undefined;
  AdminNotificationDetail: { notificationId: string };
};

const Stack = createNativeStackNavigator<AdminRootStackParamList>();

export default function AdminRootStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Tabs layout */}
      <Stack.Screen name="AdminTabs" component={AdminTabsLayout} />
      {/* User Detail screen without tabs */}
      <Stack.Screen name="UserDetail" component={UserDetailScreen} />
      {/* 🔔 Admin Notifications */}
      <Stack.Screen
        name="AdminNotifications"
        component={AdminNotificationsScreen}
      />
      <Stack.Screen
        name="AdminNotificationDetail"
        component={AdminNotificationDetailScreen}
      />
    </Stack.Navigator>
  );
}
