import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../../src/context/ThemeContext';
import { sellPlantApi } from '../../../../src/services/api';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function AdminAllPlants() {
  const { token } = useAuth();
  const { colors } = useTheme();

  const [plants, setPlants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editPlant, setEditPlant] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchPlants = async () => {
    setLoading(true);
    try {
      const res = await sellPlantApi.getAllAdmin(token ?? undefined);
      setPlants(res.plants || []);
    } catch (err) {
      console.log(err);
      Alert.alert('Error', 'Failed to fetch plants');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPlants();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPlants();
  };

  const deletePlant = (id: string) => {
    Alert.alert('Delete Plant', 'This action is permanent', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await sellPlantApi.deletePlant(id, token ?? undefined);
          fetchPlants();
        },
      },
    ]);
  };

  const saveChanges = async () => {
    if (!editPlant) return;
    setSaving(true);
    try {
      await sellPlantApi.updateAdmin(editPlant._id, editPlant, token ?? undefined);
      Alert.alert('Success', 'Plant updated');
      setEditPlant(null);
      fetchPlants();
    } catch (err) {
      Alert.alert('Error', 'Failed to update plant');
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList
        data={plants}
        keyExtractor={(item) => item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
            <Image
              source={{ uri: item.images?.[0] || 'https://via.placeholder.com/150' }}
              style={styles.image}
              resizeMode="cover"
            />
            <View style={styles.info}>
              <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
              <Text style={{ color: colors.textSecondary }}>Price: ${item.price}</Text>
              <Text style={{ color: colors.textSecondary }}>Stock: {item.stock}</Text>
              <Text style={{ color: colors.textSecondary }}>Active: {item.isActive ? 'Yes' : 'No'}</Text>
            </View>

            {/* Edit Fields */}
            {editPlant?._id === item._id && (
              <View style={styles.editContainer}>
                <TextInput
                  style={[styles.input, { borderColor: colors.border, color: colors.text }]}
                  value={editPlant.name}
                  onChangeText={(v) => setEditPlant({ ...editPlant, name: v })}
                  placeholder="Name"
                  placeholderTextColor={colors.textSecondary}
                />
                <TextInput
                  style={[styles.input, { borderColor: colors.border, color: colors.text }]}
                  value={editPlant.price.toString()}
                  onChangeText={(v) => setEditPlant({ ...editPlant, price: Number(v) })}
                  placeholder="Price"
                  keyboardType="numeric"
                  placeholderTextColor={colors.textSecondary}
                />
                <TextInput
                  style={[styles.input, { borderColor: colors.border, color: colors.text }]}
                  value={editPlant.stock.toString()}
                  onChangeText={(v) => setEditPlant({ ...editPlant, stock: Number(v) })}
                  placeholder="Stock"
                  keyboardType="numeric"
                  placeholderTextColor={colors.textSecondary}
                />
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                  <Text style={{ color: colors.text, marginRight: 10 }}>Active:</Text>
                  <Switch
                    value={editPlant.isActive}
                    onValueChange={(v) => setEditPlant({ ...editPlant, isActive: v })}
                  />
                </View>
                <TouchableOpacity
                  style={[styles.saveBtn, { backgroundColor: colors.primary }]}
                  onPress={saveChanges}
                  disabled={saving}
                >
                  <Text style={{ color: '#fff', fontWeight: '700' }}>{saving ? 'Saving...' : 'Save Changes'}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.deleteBtn]}
                  onPress={() => deletePlant(item._id)}
                >
                  <Text style={{ color: '#fff', fontWeight: '700' }}>Delete</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Edit Button */}
            {editPlant?._id !== item._id && (
              <TouchableOpacity style={[styles.editBtn]} onPress={() => setEditPlant(item)}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>Edit</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginBottom: 20,
    overflow: 'hidden',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    elevation: 6,
  },
  image: {
    width: '100%',
    height: 180,
  },
  info: {
    padding: 12,
  },
  name: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  editContainer: { padding: 12, borderTopWidth: 1, borderTopColor: '#ccc' },
  input: { borderWidth: 1, borderRadius: 10, padding: 10, marginBottom: 10 },
  editBtn: {
    backgroundColor: '#4ade80',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    margin: 12,
  },
  saveBtn: {
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 8,
  },
  deleteBtn: {
    backgroundColor: '#ef4444',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 8,
  },
});
