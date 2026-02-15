import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../../context/AuthContext';
import { orderApi, sellPlantApi } from '../../../../src/services/api';
import { useTheme } from '../../../../src/context/ThemeContext';
import InputField from '../../../../src/components/InputField';
import CustomButton from '../../../../src/components/CustomButton';

interface Plant {
  _id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
}

export default function OrderPlantScreen({ route, navigation }: any) {
  const { id } = route.params;
  const { token } = useAuth();
  const { colors } = useTheme();

  const [plant, setPlant] = useState<Plant | null>(null);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);

  const [quantity, setQuantity] = useState('1');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');

  useEffect(() => {
    fetchPlant();
  }, []);

  const fetchPlant = async () => {
    try {
      const res = await sellPlantApi.getById(id);
      if (res?.success) setPlant(res.plant);
    } catch {
      Alert.alert('Error', 'Failed to load plant');
    } finally {
      setLoading(false);
    }
  };

  const placeOrder = async () => {
    if (!token) return Alert.alert('Login Required', 'Please login first');
    if (!name || !phone || !address || !city)
      return Alert.alert('Missing Info', 'Fill all fields');

    const qty = Number(quantity);
    if (qty < 1) return Alert.alert('Invalid Quantity');
    if (plant && qty > plant.stock)
      return Alert.alert('Out of Stock', 'Not enough stock');

    try {
      setPlacing(true);
      await orderApi.create(
        {
          plantId: plant?._id,
          quantity: qty,
          name,
          phone,
          address,
          city,
          paymentMethod: 'COD',
        },
        token
      );

      Alert.alert('Success', 'Order placed successfully');
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Order failed');
    } finally {
      setPlacing(false);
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
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {/* PLANT INFO */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.name, { color: colors.text }]}>{plant.name}</Text>
          <Text style={[styles.price, { color: colors.primary }]}>PKR {plant.price}</Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {plant.category} • Stock: {plant.stock}
          </Text>
        </View>

        {/* FORM */}
        <InputField
          placeholder="Quantity"
          value={quantity}
          onChangeText={setQuantity}
          numeric
          colors={colors}
        />
        <InputField placeholder="Full Name" value={name} onChangeText={setName} colors={colors} />
        <InputField placeholder="Phone" value={phone} onChangeText={setPhone} colors={colors} />
        <InputField
          placeholder="Address"
          value={address}
          onChangeText={setAddress}
          multiline
          colors={colors}
        />
        <InputField placeholder="City" value={city} onChangeText={setCity} colors={colors} />

        <CustomButton
          title={placing ? 'Placing Order...' : 'Place Order (COD)'}
          onPress={placeOrder}
          colors={colors}
          disabled={placing}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: { borderRadius: 20, padding: 18, marginBottom: 20, borderWidth: 1, elevation: 6 },
  name: { fontSize: 22, fontWeight: '800' },
  price: { fontSize: 18, fontWeight: '700', marginTop: 4 },
  meta: { marginTop: 4 },
});
