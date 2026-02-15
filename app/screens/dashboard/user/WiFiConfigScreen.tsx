import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Linking,
} from 'react-native';

import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import { useTheme } from '../../../../src/context/ThemeContext';
import spacing from '../../../../src/theme/spacing';
import typography from '../../../../src/theme/typography';

export default function WiFiConfigScreen({ navigation }: any) {
  const { colors } = useTheme();

  const [step, setStep] = useState(1);
  const [apiUrl, setApiUrl] = useState('');

  const handleOpenWiFiSettings = () => {
    Linking.openSettings();
  };

  const steps = [
    {
      icon: 'power',
      title: 'Power On ESP32',
      description: 'Connect your ESP32 device to power. The LED will blink slowly.',
    },
    {
      icon: 'gesture-tap-hold',
      title: 'Enter Config Mode',
      description:
        'Hold the BOOT button on ESP32 for 3 seconds. LED will start blinking rapidly.',
    },
    {
      icon: 'wifi-settings',
      title: 'Connect to WiFi',
      description:
        'On your phone, go to WiFi settings and connect to:\n\nSSID: BotanicCare_XXXXXX\nPassword: 12345678',
      action: handleOpenWiFiSettings,
      actionText: 'Open WiFi Settings',
    },
    {
      icon: 'web',
      title: 'Open Browser',
      description: 'Open your browser and go to:\n\nhttp://192.168.4.1',
      action: () => Linking.openURL('http://192.168.4.1'),
      actionText: 'Open in Browser',
    },
    {
      icon: 'form-textbox',
      title: 'Enter Details',
      description:
        'Fill in your home WiFi credentials and the API URL provided below. Then save.',
    },
    {
      icon: 'check-circle',
      title: 'Done!',
      description:
        'ESP32 will reboot and connect to your WiFi. Return to the app and register your plant.',
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons
            name="arrow-back-ios"
            size={22}
            color={colors.text}
          />
        </TouchableOpacity>

        <Text
          style={[
            styles.headerTitle,
            { color: colors.text },
          ]}
        >
          WiFi Setup Guide
        </Text>

        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.medium }}>
        {/* API URL CARD */}
        <View
          style={[
            styles.apiCard,
            { backgroundColor: colors.card },
          ]}
        >
          <Text
            style={[
              styles.apiTitle,
              { color: colors.text },
            ]}
          >
            📡 Your API URL
          </Text>

          <Text
            style={[
              styles.apiSubtitle,
              { color: colors.textSecondary },
            ]}
          >
            Copy this URL and paste it during ESP32 setup:
          </Text>

          <View
            style={[
              styles.apiUrlBox,
              {
                borderColor: colors.primary,
                backgroundColor: colors.backgroundLight,
              },
            ]}
          >
            <TextInput
              style={[
                styles.apiUrlText,
                { color: colors.text },
              ]}
              value={
                apiUrl ||
                'http://botaniccare360-backend-env.eba-g9gt2fjc.ap-southeast-2.elasticbeanstalk.com/api'
              }
              onChangeText={setApiUrl}
              placeholder="Enter your API URL"
              placeholderTextColor={colors.placeholder}
            />

            <TouchableOpacity
              onPress={() =>
                Alert.alert(
                  'URL Copied',
                  'API URL copied to clipboard'
                )
              }
            >
              <MaterialIcons
                name="content-copy"
                size={20}
                color={colors.primary}
              />
            </TouchableOpacity>
          </View>

          <Text
            style={[
              styles.apiNote,
              { color: colors.textSecondary },
            ]}
          >
            💡 Ask your admin for this URL or use the one from your deployment
          </Text>
        </View>

        {/* STEPS */}
        {steps.map((stepItem, index) => (
          <View
            key={index}
            style={[
              styles.stepCard,
              {
                backgroundColor: colors.card,
                borderColor:
                  step === index + 1
                    ? colors.primary
                    : 'transparent',
              },
            ]}
          >
            <View style={styles.stepHeader}>
              <View
                style={[
                  styles.stepIconContainer,
                  { backgroundColor: colors.backgroundLight },
                ]}
              >
                <MaterialCommunityIcons
                  name={stepItem.icon as any}
                  size={28}
                  color={
                    step >= index + 1
                      ? colors.primary
                      : colors.textSecondary
                  }
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.stepTitle,
                    { color: colors.text },
                  ]}
                >
                  Step {index + 1}: {stepItem.title}
                </Text>
              </View>

              {step > index + 1 && (
                <MaterialIcons
                  name="check-circle"
                  size={24}
                  color={colors.primary}
                />
              )}
            </View>

            <Text
              style={[
                styles.stepDescription,
                { color: colors.textSecondary },
              ]}
            >
              {stepItem.description}
            </Text>

            {stepItem.action && (
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  {
                    borderColor: colors.primary,
                    backgroundColor: colors.backgroundLight,
                  },
                ]}
                onPress={stepItem.action}
              >
                <Text
                  style={[
                    styles.actionButtonText,
                    { color: colors.primary },
                  ]}
                >
                  {stepItem.actionText}
                </Text>

                <MaterialIcons
                  name="open-in-new"
                  size={18}
                  color={colors.primary}
                />
              </TouchableOpacity>
            )}

            {step === index + 1 &&
              index < steps.length - 1 && (
                <TouchableOpacity
                  style={[
                    styles.nextButton,
                    { backgroundColor: colors.primary },
                  ]}
                  onPress={() => setStep(step + 1)}
                >
                  <Text style={styles.nextButtonText}>
                    Next Step →
                  </Text>
                </TouchableOpacity>
              )}
          </View>
        ))}

        {/* TROUBLESHOOT */}
        <View
          style={[
            styles.troubleshootCard,
            {
              backgroundColor: colors.warning + '33',
              borderColor: colors.warning,
            },
          ]}
        >
          <Text
            style={[
              styles.troubleshootTitle,
              { color: colors.warning },
            ]}
          >
            🛠️ Troubleshooting
          </Text>

          <Text style={styles.troubleshootItem}>
            • Can't see BotanicCare WiFi? Hold BOOT again
          </Text>
          <Text style={styles.troubleshootItem}>
            • Can't open 192.168.4.1? Connect to ESP32 WiFi
          </Text>
          <Text style={styles.troubleshootItem}>
            • Device not registering? Check API URL
          </Text>
          <Text style={styles.troubleshootItem}>
            • Still issues? Restart ESP32
          </Text>
        </View>

        {/* DONE */}
        {step === steps.length && (
          <TouchableOpacity
            style={[
              styles.doneButton,
              { backgroundColor: colors.primary },
            ]}
            onPress={() =>
              navigation.navigate('MyPlants')
            }
          >
            <Text style={styles.doneButtonText}>
              ✅ Go to Register Plant
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.medium,
    borderBottomWidth: 1,
  },

  headerTitle: {
    fontSize: typography.title,
    fontWeight: '700',
  },

  apiCard: {
    padding: spacing.medium,
    borderRadius: 16,
    marginBottom: spacing.large,
    elevation: 4,
  },

  apiTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },

  apiSubtitle: {
    fontSize: 14,
    marginBottom: 12,
  },

  apiUrlBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },

  apiUrlText: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'monospace',
  },

  apiNote: {
    fontSize: 12,
    marginTop: 8,
    fontStyle: 'italic',
  },

  stepCard: {
    padding: spacing.medium,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 2,
    elevation: 2,
  },

  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  stepIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  stepTitle: {
    fontSize: 16,
    fontWeight: '700',
  },

  stepDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },

  actionButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },

  actionButtonText: {
    fontWeight: '600',
    marginRight: 8,
  },

  nextButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  nextButtonText: {
    color: '#fff',
    fontWeight: '700',
  },

  troubleshootCard: {
    padding: spacing.medium,
    borderRadius: 16,
    marginTop: spacing.large,
    borderWidth: 1,
  },

  troubleshootTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },

  troubleshootItem: {
    fontSize: 13,
    marginBottom: 8,
  },

  doneButton: {
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: spacing.large,
  },

  doneButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
