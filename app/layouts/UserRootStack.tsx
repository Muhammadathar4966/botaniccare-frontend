import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import UserTabsLayout from './UserTabsLayout';
import PlantListScreen from '../screens/dashboard/user/PlantListScreen';
import PlantDetailsScreen from '../screens/dashboard/user/PlantDetailScreen';
import OrderPlantScreen from '../screens/dashboard/user/OrderPlantScreen';
import NotificationsScreen from '../screens/dashboard/user/NotificationsScreen';
import NotificationDetailScreen from '../screens/dashboard/user/NotificationDetailScreen';
import SupportScreen from '../screens/dashboard/user/SupportScreen';
export type UserRootStackParamList = {
  UserTabs: undefined;
  PlantList: undefined;
  PlantDetails: { id: string };
  Order: { id: string };
   Notifications: undefined;
     NotificationDetail: { notificationId: string };
     Support: undefined;
};

const Stack = createNativeStackNavigator<UserRootStackParamList>();

export default function UserRootStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="UserTabs" component={UserTabsLayout} />
      <Stack.Screen name="PlantList" component={PlantListScreen} />
      <Stack.Screen name="PlantDetails" component={PlantDetailsScreen} />   
      <Stack.Screen name="Order" component={OrderPlantScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="NotificationDetail" component={NotificationDetailScreen} />
      <Stack.Screen name="Support" component={SupportScreen} /> 
    </Stack.Navigator>
  );
}
