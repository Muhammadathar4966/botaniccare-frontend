import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { sellPlantApi } from '../../../../src/services/api';
import { useTheme } from '../../../../src/context/ThemeContext';

export default function PlantListScreen({ navigation }: any) {
  const [plants, setPlants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { colors } = useTheme();

  useEffect(() => {
    (async () => {
      try {
        const res = await sellPlantApi.getAll();
        if (res?.success) setPlants(res.plants);
      } catch (err) {
        console.log('Plant list error:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading)
    return (
      <ActivityIndicator
        style={{ flex: 1, backgroundColor: colors.background }}
        size="large"
        color={colors.primary}
      />
    );

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundLight }]}>
      <FlatList
        data={plants}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.9}
            style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => navigation.navigate('PlantDetails', { id: item._id })}
          >
            <Image source={{ uri: item.images[0] }} style={styles.image} />

            <View style={styles.info}>
              <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>{item.name}</Text>
              <Text style={[styles.category, { color: colors.textSecondary }]} numberOfLines={1}>{item.category}</Text>

              <View style={styles.row}>
                <Text style={[styles.price, { color: colors.primary }]}>PKR {item.price}</Text>
                <View style={[styles.badge, { backgroundColor: `${colors.primary}25` }]}>
                  <Text style={[styles.badgeText, { color: colors.primary }]}>View Details</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: { borderRadius: 18, marginBottom: 16, overflow: 'hidden', borderWidth: 1, elevation: 4 },
  image: { width: '100%', height: 160 },
  info: { padding: 12 },
  name: { fontSize: 18, fontWeight: '700', marginBottom: 2 },
  category: { fontSize: 14, marginBottom: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { fontSize: 16, fontWeight: '700' },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  badgeText: { fontSize: 13, fontWeight: '600' },
});
