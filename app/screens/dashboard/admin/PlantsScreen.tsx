import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { launchCamera, launchImageLibrary, Asset } from 'react-native-image-picker';

import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../../src/context/ThemeContext';
import { sellPlantApi } from '../../../../src/services/api';

/* ===================== TYPES ===================== */

type PlantForm = {
  name: string;
  price: string;
  category: string;
  stock: string;
  description: string;
};

/* ===================== SCREEN ===================== */

export default function AddPlantScreen() {
  const { token } = useAuth();
  const { colors } = useTheme();

  const [form, setForm] = useState<PlantForm>({
    name: '',
    price: '',
    category: 'General',
    stock: '1',
    description: '',
  });

  const [images, setImages] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(false);

  /* ================= IMAGE PICKERS ================= */

  const pickImages = () => {
    launchImageLibrary({ mediaType: 'photo', selectionLimit: 5 }, res => {
      if (res.didCancel) return;
      if (res.errorCode) {
        Alert.alert('Error', res.errorMessage || 'Failed to pick image');
        return;
      }
      if (res.assets) {
        setImages(prev => [...prev, ...res.assets]);
      }
    });
  };

  const takePhoto = () => {
    launchCamera({ mediaType: 'photo' }, res => {
      if (res.didCancel) return;
      if (res.errorCode) {
        Alert.alert('Error', res.errorMessage || 'Failed to take photo');
        return;
      }
      if (res.assets) {
        setImages(prev => [...prev, ...res.assets]);
      }
    });
  };

  /* ================= SUBMIT ================= */

  const submitPlant = async () => {
    if (!form.name || !form.price) {
      Alert.alert('Validation Error', 'Name & Price are required');
      return;
    }

    try {
      setLoading(true);

      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('price', form.price);
      fd.append('category', form.category);
      fd.append('stock', form.stock);
      fd.append('description', form.description);

      images.forEach((img: Asset) => {
        if (!img.uri) return;
        const filename = img.fileName || img.uri.split('/').pop()!;
        const type = img.type || 'image/jpeg';
        fd.append('images', { uri: img.uri, name: filename, type } as any);
      });

      const res = await sellPlantApi.addPlant(fd, token!);
      if (res.success) {
        Alert.alert('Success', 'Plant added successfully!');
        setForm({ name: '', price: '', category: 'General', stock: '1', description: '' });
        setImages([]);
      }
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to add plant');
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <MaterialIcons name="local-florist" size={34} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text }]}>Add Plant for Selling</Text>
        </View>

        {/* FORM */}
        <Input
          label="Plant Name *"
          value={form.name}
          onChange={(v: string) => setForm({ ...form, name: v })}
          colors={colors}
        />
        <Input
          label="Price (PKR) *"
          value={form.price}
          keyboardType="numeric"
          onChange={(v: string) => setForm({ ...form, price: v })}
          colors={colors}
        />
        <Input
          label="Category"
          value={form.category}
          onChange={(v: string) => setForm({ ...form, category: v })}
          colors={colors}
        />
        <Input
          label="Stock"
          value={form.stock}
          keyboardType="numeric"
          onChange={(v: string) => setForm({ ...form, stock: v })}
          colors={colors}
        />
        <Input
          label="Description"
          value={form.description}
          multiline
          height={100}
          onChange={(v: string) => setForm({ ...form, description: v })}
          colors={colors}
        />

        {/* IMAGES */}
        <Text style={[styles.label, { color: colors.text }]}>Images</Text>
        <View style={styles.imageActions}>
          <ImageBtn icon="photo-library" text="Gallery" onPress={pickImages} colors={colors} />
          <ImageBtn icon="camera-alt" text="Camera" onPress={takePhoto} colors={colors} />
        </View>

        {images.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            {images.map((img: Asset, i: number) => (
              <Image key={i} source={{ uri: img.uri }} style={styles.preview} />
            ))}
          </ScrollView>
        )}

        {/* SUBMIT */}
        <TouchableOpacity
          style={[styles.submitBtn, { backgroundColor: colors.primary }]}
          onPress={submitPlant}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Add Plant</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ===================== REUSABLE ===================== */

const Input = ({
  label,
  value,
  onChange,
  keyboardType = 'default',
  multiline = false,
  height,
  colors,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  keyboardType?: 'default' | 'numeric' | 'email-address';
  multiline?: boolean;
  height?: number;
  colors: any;
}) => (
  <>
    <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
    <TextInput
      value={value}
      onChangeText={onChange}
      keyboardType={keyboardType}
      multiline={multiline}
      style={[
        styles.input,
        { height: height ?? 48, backgroundColor: colors.card, borderColor: colors.border, color: colors.text },
      ]}
      placeholderTextColor={colors.textSecondary}
    />
  </>
);

const ImageBtn = ({ icon, text, onPress, colors }: { icon: string; text: string; onPress: () => void; colors: any }) => (
  <TouchableOpacity style={[styles.imageBtn, { backgroundColor: colors.card }]} onPress={onPress}>
    <MaterialIcons name={icon} size={20} color={colors.primary} />
    <Text style={{ marginLeft: 6, color: colors.text, fontWeight: '600' }}>{text}</Text>
  </TouchableOpacity>
);

/* ===================== STYLES ===================== */

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 24 },
  title: { fontSize: 22, fontWeight: '800' },
  label: { marginBottom: 6, fontWeight: '600' },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, marginBottom: 14 },
  imageActions: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  imageBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, justifyContent: 'center' },
  preview: { width: 90, height: 90, borderRadius: 12, marginRight: 10, marginBottom: 16 },
  submitBtn: { padding: 16, borderRadius: 14, alignItems: 'center', marginTop: 10 },
  submitText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
