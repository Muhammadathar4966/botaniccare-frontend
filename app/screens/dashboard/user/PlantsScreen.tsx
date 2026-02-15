import React, { useState, useEffect } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Modal,
} from 'react-native';

import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

import { useAuth } from '../../../context/AuthContext';
import { plantApi } from '../../../../src/services/api';
import { useTheme } from '../../../../src/context/ThemeContext';

export default function PlantsScreen({ navigation }: any) {
  const { token } = useAuth();      // ✅ OLD LOGIC
  const { colors } = useTheme();   // 🎨 THEME

  const [plantName, setPlantName] = useState('');
  const [plantType, setPlantType] = useState('DEFAULT');
  const [plantTypes, setPlantTypes] = useState<any[]>([]);
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [deviceId, setDeviceId] = useState('');
  const [location, setLocation] = useState('');
  const [plantingDate, setPlantingDate] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);

  // ✅ Load plant types (SAME)
  useEffect(() => {
    loadPlantTypes();
  }, []);

  const loadPlantTypes = async () => {
    try {
      const res = await plantApi.getPlantTypes();
      setPlantTypes(res.types || []);
    } catch {
      console.log('Failed to load plant types');
    }
  };

  /* 🔍 VALIDATION (SAME) */
  const validateForm = () => {
    const newErrors: any = {};
    if (!plantName.trim()) newErrors.plantName = 'Plant name is required';
    if (!plantType.trim() || plantType === 'DEFAULT')
      newErrors.plantType = 'Plant type is required';
    if (!deviceId.trim())
      newErrors.deviceId = 'ESP32 Device ID is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* 🚀 SAVE PLANT (SAME) */
  const handleSavePlant = async () => {
    if (!token) {
      Alert.alert('Authentication Required', 'Please login first');
      return;
    }

    if (!validateForm()) return;

    setLoading(true);
    try {
      await plantApi.create(
        {
          name: plantName,
          type: plantType,
          deviceId: deviceId.trim(),
          location,
          plantingDate,
        },
        token
      );

      Alert.alert('Success ✅', 'Plant registered successfully', [
        { text: 'OK', onPress: () => navigation.navigate('Home') },
      ]);

      setPlantName('');
      setPlantType('DEFAULT');
      setDeviceId('');
      setLocation('');
      setPlantingDate('');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to register plant');
    } finally {
      setLoading(false);
    }
  };

  const selectedType = plantTypes.find(t => t.value === plantType);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.backgroundLight },
      ]}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* HEADER */}
          <View style={styles.header}>
            <MaterialIcons
              name="arrow-back-ios"
              size={22}
              color={colors.text}
              onPress={() => navigation.goBack()}
            />

            <Text
              style={[
                styles.headerTitle,
                { color: colors.text },
              ]}
            >
              Register New Plant
            </Text>

            <TouchableOpacity
              style={[
                styles.headerButton,
                { backgroundColor: colors.primary },
              ]}
              onPress={handleSavePlant}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={colors.textLight} />
              ) : (
                <Text
                  style={[
                    styles.headerButtonText,
                    { color: colors.textLight },
                  ]}
                >
                  Save
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* 🌱 Plant Info */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Input
              colors={colors}
              placeholder="Plant Name *"
              value={plantName}
              onChangeText={setPlantName}
              error={errors.plantName}
            />

            <Text style={[styles.label, { color: colors.text }]}>
              Plant Type *
            </Text>

            <TouchableOpacity
              style={[
                styles.dropdown,
                {
                  borderColor: errors.plantType
                    ? colors.danger
                    : colors.border,
                  backgroundColor: colors.card,
                },
              ]}
              onPress={() => setShowTypePicker(true)}
            >
              <Text
                style={[
                  styles.dropdownText,
                  { color: colors.text },
                ]}
              >
                {selectedType
                  ? selectedType.label
                  : 'Select Plant Type'}
              </Text>
              <MaterialIcons
                name="arrow-drop-down"
                size={24}
                color={colors.primary}
              />
            </TouchableOpacity>

            {errors.plantType && (
              <Text
                style={[
                  styles.errorText,
                  { color: colors.danger },
                ]}
              >
                {errors.plantType}
              </Text>
            )}

            {selectedType && (
              <View
                style={[
                  styles.typeInfo,
                  { backgroundColor: colors.backgroundLight },
                ]}
              >
                <Text
                  style={[
                    styles.typeDesc,
                    { color: colors.textSecondary },
                  ]}
                >
                  {selectedType.description}
                </Text>

                <Text
                  style={[
                    styles.typeExamples,
                    { color: colors.primary },
                  ]}
                >
                  Examples: {selectedType.examples.join(', ')}
                </Text>
              </View>
            )}
          </View>

          {/* 🔌 DEVICE */}
          <Text
            style={[
              styles.sectionTitle,
              { color: colors.primary },
            ]}
          >
            ESP32 Device
          </Text>

          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Input
              colors={colors}
              placeholder="Device ID (MAC Address) *"
              value={deviceId}
              onChangeText={setDeviceId}
              autoCapitalize="characters"
              error={errors.deviceId}
            />

            <Text
              style={[
                styles.helperText,
                { color: colors.textSecondary },
              ]}
            >
              Enter the ESP32 MAC shown on Serial Monitor or device AP name
            </Text>
          </View>

          {/* 📍 OPTIONAL */}
          <Text
            style={[
              styles.sectionTitle,
              { color: colors.primary },
            ]}
          >
            Optional Details
          </Text>

          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Input
              colors={colors}
              placeholder="Location (e.g., Living Room)"
              value={location}
              onChangeText={setLocation}
            />

            <Input
              colors={colors}
              placeholder="Planting Date (YYYY-MM-DD)"
              value={plantingDate}
              onChangeText={setPlantingDate}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* 🌿 TYPE PICKER MODAL */}
      <Modal visible={showTypePicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.card },
            ]}
          >
            <View
              style={[
                styles.modalHeader,
                { borderBottomColor: colors.border },
              ]}
            >
              <Text
                style={[
                  styles.modalTitle,
                  { color: colors.text },
                ]}
              >
                Select Plant Type
              </Text>

              <TouchableOpacity
                onPress={() => setShowTypePicker(false)}
              >
                <MaterialIcons
                  name="close"
                  size={24}
                  color={colors.text}
                />
              </TouchableOpacity>
            </View>

            <ScrollView>
              {plantTypes.map(type => (
                <TouchableOpacity
                  key={type.value}
                  style={[
                    styles.typeOption,
                    {
                      borderBottomColor: colors.border,
                      backgroundColor:
                        plantType === type.value
                          ? colors.backgroundLight
                          : colors.card,
                    },
                  ]}
                  onPress={() => {
                    setPlantType(type.value);
                    setShowTypePicker(false);
                  }}
                >
                  <Text
                    style={[
                      styles.typeOptionText,
                      {
                        color:
                          plantType === type.value
                            ? colors.primary
                            : colors.text,
                      },
                    ]}
                  >
                    {type.label}
                  </Text>

                  <Text
                    style={[
                      styles.typeOptionDesc,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {type.description}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* ================= INPUT ================= */

function Input({ colors, error, ...props }: any) {
  return (
    <View style={{ marginBottom: 14 }}>
      <TextInput
        {...props}
        placeholderTextColor={colors.textSecondary}
        style={[
          styles.input,
          {
            borderColor: error ? colors.danger : colors.border,
            color: colors.text,
            backgroundColor: colors.card,
          },
        ]}
      />
      {error && (
        <Text
          style={[
            styles.errorText,
            { color: colors.danger },
          ]}
        >
          {error}
        </Text>
      )}
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },

  headerButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },

  headerButtonText: {
    fontWeight: '700',
    fontSize: 14,
  },

  card: {
    marginHorizontal: 20,
    marginTop: 12,
    padding: 16,
    borderRadius: 15,
    borderWidth: 1,
    elevation: 4,
  },

  sectionTitle: {
    marginLeft: 20,
    marginTop: 24,
    marginBottom: 6,
    fontSize: 16,
    fontWeight: '600',
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },

  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
  },

  dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },

  dropdownText: {
    fontSize: 15,
  },

  typeInfo: {
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },

  typeDesc: {
    fontSize: 13,
    marginBottom: 4,
  },

  typeExamples: {
    fontSize: 12,
    fontStyle: 'italic',
  },

  helperText: {
    fontSize: 12,
  },

  errorText: {
    fontSize: 12,
    marginTop: 4,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },

  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: 20,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },

  typeOption: {
    padding: 16,
    borderBottomWidth: 1,
  },

  typeOptionText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },

  typeOptionDesc: {
    fontSize: 13,
  },
});
