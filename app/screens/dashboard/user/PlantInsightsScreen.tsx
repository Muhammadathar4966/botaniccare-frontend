import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  ScrollView,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useRoute } from '@react-navigation/native';

import { useAuth } from '../../../context/AuthContext';
import { insightsApi } from '../../../../src/services/api';
import { useTheme } from '../../../../src/context/ThemeContext'; // 👈 Expo theme reuse

interface Reading {
  _id: string;
  temperature: number;
  humidity: number;
  soilMoisture: number;
  airQuality: number;
  lightIntensity: number;
  createdAt: string;
}

interface PlantInsights {
  plant: { _id: string; name: string };
  readings: Reading[];
}

export default function PlantInsightsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { token } = useAuth();
  const { colors } = useTheme(); // 🎨 Theme colors

  const { plantId } = route.params;

  const [loading, setLoading] = useState(true);
  const [plantInsights, setPlantInsights] = useState<PlantInsights | null>(null);

  useEffect(() => {
    if (!plantId) return;
    fetchPlantInsights();
  }, [plantId, token]);

  const fetchPlantInsights = async () => {
    try {
      setLoading(true);
      const data = await insightsApi.plantInsights(plantId, token!);

      if (data?.readings?.length) {
        data.readings.sort(
          (a: Reading, b: Reading) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }

      setPlantInsights(data);
    } catch (err: any) {
      Alert.alert(err.message || 'Failed to load insights');
    } finally {
      setLoading(false);
    }
  };

  const latest = plantInsights?.readings?.[0];
  const chartData = plantInsights?.readings?.slice(0, 12).reverse() || [];

  const formatTime = (date: string) =>
    new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const sensorCards = [
    { label: 'Temperature', value: latest?.temperature, unit: '°C', icon: '🌡️' },
    { label: 'Humidity', value: latest?.humidity, unit: '%', icon: '💧' },
    { label: 'Soil Moisture', value: latest?.soilMoisture, unit: '%', icon: '🌱' },
    { label: 'Air Quality', value: latest?.airQuality, unit: '', icon: '💨' },
    { label: 'Light Intensity', value: latest?.lightIntensity, unit: 'lx', icon: '☀️' },
  ];

  const renderMetricChart = (
  title: string,
  unit: string,
  valueKey: keyof Reading
) => {
  // Safe conversion to number + dynamic scaling for large values
  const values = chartData.map(d => Number(d[valueKey]) || 0);

  // Agar bahut large numbers hai, scale down for chart
  const maxValue = Math.max(...values, 1);
  const scale = maxValue > 100 ? 100 / maxValue : 1; // max bar height ~80px, scale if very high

  return (
    <View style={styles.chartBlock}>
      <Text style={[styles.chartTitle, { color: colors.text }]}>{title}</Text>

      <View style={styles.chartRow}>
        {chartData.map((item, i) => {
          const value = Number(item[valueKey]) || 0;
          const height = value * scale * 0.8; // 0.8 because max visual height ~80px

          return (
            <View key={i} style={styles.barWrapper}>
              <Text style={[styles.barValue, { color: colors.textSecondary }]}>
                {value}
              </Text>

              <View
                style={[
                  styles.bar,
                  {
                    height,
                    backgroundColor: colors.primary,
                  },
                ]}
              />

              <Text style={[styles.barTime, { color: colors.textSecondary }]}>
                {formatTime(item.createdAt)}
              </Text>
            </View>
          );
        })}
      </View>

      <Text style={[styles.unitText, { color: colors.textSecondary }]}>
        Unit: {unit}
      </Text>
    </View>
  );
};

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons
            name="arrow-back-ios"
            size={22}
            color={colors.text}
          />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Insights
        </Text>

        <View style={{ width: 22 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ color: colors.textSecondary, marginTop: 10 }}>
            Loading insights…
          </Text>
        </View>
      ) : plantInsights ? (
        <ScrollView contentContainerStyle={styles.content}>
          {/* Summary */}
          <View style={styles.summary}>
            <View
              style={[
                styles.card,
                { backgroundColor: colors.card },
              ]}
            >
              <Text style={[styles.bigText, { color: colors.primary }]}>
                {plantInsights.plant.name}
              </Text>
              <Text style={{ color: colors.textSecondary }}>Plant</Text>
            </View>

            <View
              style={[
                styles.card,
                { backgroundColor: colors.card },
              ]}
            >
              <Text style={[styles.bigText, { color: colors.primary }]}>
                {plantInsights.readings.length}
              </Text>
              <Text style={{ color: colors.textSecondary }}>Readings</Text>
            </View>
          </View>

          {/* Latest Readings */}
          <Text style={[styles.section, { color: colors.text }]}>
            Latest Sensor Readings
          </Text>

          <View style={styles.readingsContainer}>
            {sensorCards.map((item, i) => (
              <View
  key={i}
  style={[
    styles.readingCard,
    { backgroundColor: colors.backgroundLight },
  ]}
>

                <Text style={styles.readingIcon}>{item.icon}</Text>

                <Text
                  style={[
                    styles.readingLabel,
                    { color: colors.textSecondary },
                  ]}
                >
                  {item.label}
                </Text>

                <Text
                  style={[
                    styles.readingValue,
                    { color: colors.primary },
                  ]}
                >
                  {item.value ?? '--'} {item.unit}
                </Text>
              </View>
            ))}
          </View>

          {/* Charts */}
          <Text style={[styles.section, { color: colors.text }]}>
            Sensor History (Last 12 Readings)
          </Text>

          {chartData.length > 0 ? (
            <>
              {renderMetricChart('🌡 Temperature', '°C', 'temperature')}
              {renderMetricChart('💧 Humidity', '%', 'humidity')}
              {renderMetricChart('🌱 Soil Moisture', '%', 'soilMoisture')}
              {renderMetricChart('💨 Air Quality', 'AQI', 'airQuality')}
              {renderMetricChart('☀️ Light Intensity', 'lx', 'lightIntensity')}
            </>
          ) : (
            <Text
              style={{
                textAlign: 'center',
                color: colors.textSecondary,
              }}
            >
              No data
            </Text>
          )}
        </ScrollView>
      ) : (
        <View style={styles.center}>
          <Text style={{ color: colors.textSecondary }}>
            No insights found
          </Text>
        </View>
      )}
    </View>
  );
}

/* =====================
   Styles (theme ready)
===================== */

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: 'row',
    padding: 20,
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  content: {
    padding: 20,
  },

  summary: {
    flexDirection: 'row',
    marginBottom: 30,
  },

  card: {
    flex: 1,
    padding: 20,
    borderRadius: 18,
    alignItems: 'center',
    marginHorizontal: 6,
  },

  bigText: {
    fontSize: 22,
    fontWeight: '900',
  },

  section: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 15,
  },

  readingsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 30,
  },

  readingCard: {
    width: '48%',
    padding: 18,
    borderRadius: 16,
    marginBottom: 12,
    alignItems: 'center',
  },

  readingIcon: { fontSize: 26 },

  readingLabel: {
    marginTop: 6,
    fontSize: 13,
  },

  readingValue: {
    marginTop: 4,
    fontSize: 18,
    fontWeight: '800',
  },

  chartBlock: {
    marginBottom: 30,
  },

  chartTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
  },

  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 120,
  },

  barWrapper: {
    alignItems: 'center',
    marginHorizontal: 6,
    flex: 1,
  },

  bar: {
    width: 10,
    borderRadius: 6,
    marginVertical: 4,
  },

  barValue: {
    fontSize: 10,
  },

  barTime: {
    fontSize: 9,
    marginTop: 2,
  },

  unitText: {
    fontSize: 12,
    marginTop: 6,
  },
});
