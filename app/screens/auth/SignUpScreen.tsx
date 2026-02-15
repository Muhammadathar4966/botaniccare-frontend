import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
} from 'react-native';
import messaging from '@react-native-firebase/messaging';

import InputField from '../../../src/components/InputField';
import CustomButton from '../../../src/components/CustomButton';

import { authApi } from '../../../src/services/api';
import { useTheme } from '../../../src/context/ThemeContext';

import spacing from '../../../src/theme/spacing';
import typography from '../../../src/theme/typography';

export default function SignUpScreen({ navigation }: any) {
  const { colors } = useTheme(); // 🎨 theme colors

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!name || !email || !password) {
      Alert.alert('Validation Error', 'Name, Email aur Password required hain');
      return;
    }

    setLoading(true);

    try {
      // 🔥 get FCM token (same as CLI version)
      const fcmToken = await messaging().getToken();

      await authApi.register({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
        fcmToken,
      });

      Alert.alert('Success', 'Account created successfully');
      navigation.replace('Login');
    } catch (err: any) {
      console.log('Signup error:', err);
      Alert.alert('Signup Failed', err.message || 'Something went wrong');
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

      <InputField
        placeholder="Full Name"
        value={name}
        onChangeText={setName}
        colors={colors}
      />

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

      <InputField
        placeholder="Phone (optional)"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        colors={colors}
      />

      <CustomButton
        title={loading ? 'Signing Up...' : 'Sign Up'}
        onPress={handleSignup}
        colors={colors}
        style={{ marginTop: spacing.medium }}
      />

      <CustomButton
        title="Already have an account? Login"
        onPress={() => navigation.navigate('Login')}
        colors={colors}
        backgroundColor={colors.card}
        textStyle={{
          color: colors.primary,
          textDecorationLine: 'underline',
        }}
        style={{ marginTop: spacing.small }}
      />

      {loading && (
        <ActivityIndicator
          style={{ marginTop: spacing.small }}
          color={colors.primary}
        />
      )}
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
});
