import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import InsightsHomeScreen from '../screens/dashboard/user/InsightsHomeScreen';
import PlantInsightsScreen from '../screens/dashboard/user/PlantInsightsScreen';

export type InsightsStackParamList = {
  InsightsHome: undefined;
  PlantInsights: { plantId: string };
};

const Stack = createNativeStackNavigator<InsightsStackParamList>();

export default function InsightsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="InsightsHome" component={InsightsHomeScreen} />
      <Stack.Screen name="PlantInsights" component={PlantInsightsScreen} />
    </Stack.Navigator>
  );
}
