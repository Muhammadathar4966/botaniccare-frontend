import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider } from './app/context/AuthContext';
import { ThemeProvider } from './src/context/ThemeContext'; // ✅ Correct path dekh lein
import AdminRootStack from './app/layouts/AdminRootStack'; 
import HomeScreen from './app/screens/dashboard/HomeScreen';
import LoginScreen from './app/screens/auth/LoginScreen';
import SignUpScreen from './app/screens/auth/SignUpScreen';
import AdminTabsLayout from './app/layouts/AdminTabsLayout';
import UserTabsLayout from './app/layouts/UserTabsLayout';
import UserRootStack from './app/layouts/UserRootStack';

export type RootStackParamList = {
  Home: undefined;
  Login: undefined;
  SignUp: undefined;
  UserDashboard: undefined;
  AdminDashboard: undefined;
  AdminTabs: undefined;
  UserTabs: undefined;
  UserRoot: undefined;
  AdminRoot: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
            <Stack.Screen name="AdminTabs" component={AdminTabsLayout} />
            {/* <Stack.Screen name="UserTabs" component={UserTabsLayout} /> */}
            <Stack.Screen name="AdminRoot" component={AdminRootStack} />
            <Stack.Screen name="UserRoot" component={UserRootStack} />
          </Stack.Navigator>
        </NavigationContainer>
      </AuthProvider>
    </ThemeProvider>
  );
}
