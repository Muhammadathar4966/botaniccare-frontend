import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';

import { useAuth } from '../../../context/AuthContext';
import { deviceApi } from '../../../../src/services/api';

import { useTheme } from '../../../../src/context/ThemeContext';

import InputField from '../../../../src/components/InputField';
import CustomButton from '../../../../src/components/CustomButton';

import spacing from '../../../../src/theme/spacing';
import typography from '../../../../src/theme/typography';

export default function DevicesScreen() {
  const { token, user } = useAuth();
  const { colors } = useTheme();

  const [deviceId, setDeviceId] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ deviceId?: string }>({});

  /* ===============================
      Validation (UNCHANGED LOGIC)
  =============================== */
  const validate = () => {
    const e: { deviceId?: string } = {};

    if (!deviceId.trim()) {
      e.deviceId = 'Device ID is required';
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* ===============================
      Register Logic (UNCHANGED)
  =============================== */
  const handleRegister = async () => {
    if (!token) {
      Alert.alert('Auth Error', 'User not authenticated');
      return;
    }

    if (!validate()) return;

    try {
      setLoading(true);

      await deviceApi.register(
        {
          deviceId: deviceId.trim(),
          name,
        },
        token
      );

      Alert.alert('Success ✅', 'Device registered successfully');

      setDeviceId('');
      setName('');
      setErrors({});
    } catch (err: any) {
      Alert.alert('Failed', err?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  /* ===============================
      UI (THEMED)
  =============================== */
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{
          padding: spacing.large,
          paddingBottom: 120,
        }}
      >
        {/* Title */}
        <Text
          style={{
            fontSize: typography.header,
            fontWeight: '900',
            color: colors.primary,
            marginBottom: spacing.small,
          }}
        >
          🔌 Register Device
        </Text>

        {/* User Card */}
        <View
          style={{
            backgroundColor: colors.card,
            padding: spacing.medium,
            borderRadius: 14,
            marginBottom: spacing.large,
            shadowColor: colors.shadow,
            shadowOpacity: 0.1,
            shadowRadius: 6,
            elevation: 4,
          }}
        >
          <Text
            style={{
              color: colors.text,
              fontSize: typography.subtitle,
            }}
          >
            Logged in as{' '}
            <Text style={{ fontWeight: '700' }}>
              {user?.name}
            </Text>
          </Text>

          <Text
            style={{
              color: colors.textSecondary,
              marginTop: 4,
              fontWeight: '700',
            }}
          >
            {user?.role}
          </Text>
        </View>

        {/* Device ID */}
        <InputField
          placeholder="ESP32 Device ID"
          value={deviceId}
          onChangeText={setDeviceId}
          autoCapitalize="characters"
          colors={colors}
        />

        {errors.deviceId && (
          <Text
            style={{
              color: colors.danger,
              marginBottom: spacing.medium,
              fontSize: 13,
            }}
          >
            {errors.deviceId}
          </Text>
        )}

        {/* Device Name */}
        <InputField
          placeholder="Device Name (optional)"
          value={name}
          onChangeText={setName}
          colors={colors}
        />

        {/* Button */}
        <View style={{ marginTop: spacing.xlarge }}>
          {loading ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <CustomButton
              title="Register Device"
              onPress={handleRegister}
              colors={colors}
              disabled={loading}
            />
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
