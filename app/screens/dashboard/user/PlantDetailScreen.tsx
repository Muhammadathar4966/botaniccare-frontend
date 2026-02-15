import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../../../../src/context/ThemeContext';
import { sellPlantApi } from '../../../../src/services/api';

const { width } = Dimensions.get('window');

interface Plant {
  _id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  stock: number;
  images: string[];
}

export default function PlantDetailScreen({ route, navigation }: any) {
  const { id } = route.params;
  const { colors } = useTheme();

  const [plant, setPlant] = useState<Plant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlantDetail();
  }, []);

  const fetchPlantDetail = async () => {
    try {
      const res = await sellPlantApi.getById(id);
      if (res?.success) setPlant(res.plant);
    } catch (err) {
      console.log('Error fetching plant:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );

  if (!plant)
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Plant not found</Text>
      </View>
    );

  return (
    <ScrollView style={[styles.safe, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      {/* IMAGE SLIDER */}
      <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
        {plant.images.map((img, idx) => (
          <View key={idx} style={styles.imageWrapper}>
            <Image source={{ uri: img }} style={styles.image} />
            <View style={styles.imageOverlay} />
          </View>
        ))}
      </ScrollView>

      {/* DETAIL CARD */}
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.name, { color: colors.text }]}>{plant.name}</Text>
        <Text style={[styles.category, { color: colors.textSecondary }]}>{plant.category}</Text>

        <View style={styles.metaRow}>
          <Text style={[styles.price, { color: colors.primary }]}>PKR {plant.price}</Text>
          <Text style={[styles.stock, { color: plant.stock > 0 ? colors.primary : colors.danger }]}>
            {plant.stock > 0 ? `In Stock (${plant.stock})` : 'Out of Stock'}
          </Text>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Description</Text>
        <Text style={[styles.description, { color: colors.textSecondary }]}>{plant.description}</Text>

        <TouchableOpacity
          activeOpacity={0.9}
          style={[
            styles.orderBtn,
            { backgroundColor: plant.stock > 0 ? colors.primary : colors.border },
          ]}
          disabled={plant.stock <= 0}
          onPress={() => navigation.navigate('Order', { id: plant._id })}
        >
          <Text style={styles.orderText}>{plant.stock > 0 ? 'Order Now' : 'Unavailable'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  imageWrapper: { width, height: 300 },
  image: { width: '100%', height: '100%' },
  imageOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.12)' },
  card: { marginTop: -32, marginHorizontal: 14, borderRadius: 22, padding: 18, borderWidth: 1, elevation: 10 },
  name: { fontSize: 24, fontWeight: '800' },
  category: { fontSize: 14, marginTop: 4 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  price: { fontSize: 22, fontWeight: '900' },
  stock: { fontSize: 13, fontWeight: '700' },
  sectionTitle: { marginTop: 18, fontSize: 16, fontWeight: '800' },
  description: { fontSize: 14, lineHeight: 22, marginTop: 6 },
  orderBtn: { marginTop: 22, paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  orderText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', letterSpacing: 0.4 },
});
