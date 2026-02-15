import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  ActivityIndicator,
  PermissionsAndroid,
} from 'react-native';
import messaging from '@react-native-firebase/messaging';

import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../../src/context/ThemeContext';

import InputField from '../../../src/components/InputField';
import CustomButton from '../../../src/components/CustomButton';

import spacing from '../../../src/theme/spacing';
import typography from '../../../src/theme/typography';

export default function LoginScreen({ navigation }: any) {
  const { login } = useAuth();       // CLI logic
  const { colors } = useTheme();     // Expo theme

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // 🔔 Android 13+ runtime notification permission
  const requestNotificationPermission = async () => {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          {
           title: 'Notification Permission',
          message: 'Botanic Care 360 needs notification permission to send you updates',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',

          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.log('Notification permission error:', err);
        return false;
      }
    }
    return true; // iOS ya Android <13
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Validation Error', 'Email aur Password required hain');
      return;
    }

    setLoading(true);

    try {
      // 🔔 Request notification permission first
      await requestNotificationPermission();

      const fcmToken = await messaging().getToken();

      const loggedInUser = await login(
        email.trim(),
        password,
        fcmToken
      );

      if (loggedInUser.role === 'ADMIN') {
        navigation.replace('AdminTabs');
      } else {
        navigation.replace('UserRoot');
      }

    } catch (err: any) {
      Alert.alert('Login Failed', err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={[styles.header, { color: colors.primary }]}>
        BOTANIC CARE 360
      </Text>

      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Welcome Back!
      </Text>

      <InputField
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        colors={colors}
      />

      <InputField
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        colors={colors}
      />

      <CustomButton
        title={loading ? 'Logging in...' : 'Log In'}
        onPress={handleLogin}
        colors={colors}
        style={styles.loginButton}
        disabled={loading}
      />

      {loading && (
        <ActivityIndicator
          style={{ marginTop: spacing.small }}
          color={colors.primary}
        />
      )}

      <CustomButton
        title="Don’t have an account? Sign Up"
        onPress={() => navigation.navigate('SignUp')}
        colors={colors}
        backgroundColor={colors.card}
        textStyle={{
          color: colors.primary,
          textDecorationLine: 'underline',
        }}
        style={{ marginTop: spacing.medium }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.large,
    justifyContent: 'center',
  },
  header: {
    fontSize: typography.header,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: spacing.small,
  },
  subtitle: {
    fontSize: typography.title,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: spacing.large,
  },
  loginButton: {
    marginTop: spacing.medium,
  },
});
