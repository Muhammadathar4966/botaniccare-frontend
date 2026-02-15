import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';

import { useAuth } from '../../../context/AuthContext';
import { plantApi } from '../../../../src/services/api';
import { useTheme } from '../../../../src/context/ThemeContext'; // 🎨 theme reuse

interface PlantOverview {
  plantId: string;
  name: string;
  location?: string;
  latestReading?: {
    temperature?: number;
    humidity?: number;
    soilMoisture?: number;
  };
}

export default function InsightsHomeScreen() {
  const { token } = useAuth();
  const navigation = useNavigation<any>();
  const { colors } = useTheme(); // 🎨 dynamic theme

  const [plants, setPlants] = useState<PlantOverview[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPlants = async () => {
    try {
      const res = await plantApi.getOverview(token!);
      setPlants(res?.plants || []);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to load plants');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlants();
  }, []);

  const openInsights = (plantId: string) => {
    navigation.navigate('PlantInsights', { plantId });
  };

  const deletePlant = (plantId: string) => {
    Alert.alert('Delete Plant', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await plantApi.deletePlant(plantId, token!);
          fetchPlants();
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: PlantOverview }) => (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <TouchableOpacity
        style={{ flex: 1 }}
        onPress={() => openInsights(item.plantId)}
      >
        <Text style={[styles.title, { color: colors.primary }]}>
          {item.name}
        </Text>

        <Text style={[styles.location, { color: colors.textSecondary }]}>
          📍 {item.location || 'No location'}
        </Text>

        {item.latestReading && (
          <Text style={[styles.metrics, { color: colors.text }]}>
            🌡 {item.latestReading.temperature ?? '--'}°C | 💧{' '}
            {item.latestReading.humidity ?? '--'}% | 🌱{' '}
            {item.latestReading.soilMoisture ?? '--'}%
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => deletePlant(item.plantId)}>
        <MaterialIcons
          name="delete-outline"
          size={26}
          color={colors.danger}
        />
      </TouchableOpacity>

      <MaterialIcons
        name="chevron-right"
        size={28}
        color={colors.primary}
      />
    </View>
  );

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <Text style={[styles.header, { color: colors.text }]}>
        🌿 Plant Insights
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <FlatList
          data={plants}
          keyExtractor={(item) => item.plantId}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      )}
    </View>
  );
}

/* =====================
   Styles (theme ready)
===================== */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },

  header: {
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 20,
  },

  card: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
  },

  title: {
    fontSize: 18,
    fontWeight: '800',
  },

  location: {
    marginTop: 4,
    fontSize: 13,
  },

  metrics: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '600',
  },
});
