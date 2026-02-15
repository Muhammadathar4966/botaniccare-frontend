import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { launchImageLibrary } from 'react-native-image-picker';
import { useAuth } from '../../../context/AuthContext';
import { diseaseApi } from '../../../../src/services/api';
import { useTheme } from '../../../../src/context/ThemeContext';

interface DetectionResult {
  diseaseName: string;
  confidence: number;
  recommendations: string;
}

export default function DiseaseDetectionScreen() {
  const { token } = useAuth();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);

  const pickImage = async () => {
    const res = await launchImageLibrary({ mediaType: 'photo', quality: 0.9, selectionLimit: 1 });
    if (res.didCancel) return;
    if (res.errorCode) return Alert.alert('Error', res.errorMessage || 'Image picker failed');
    const uri = res.assets?.[0]?.uri;
    if (!uri) return;
    setImageUri(uri);
    detectDisease(uri);
  };

  const detectDisease = async (uri: string) => {
    if (!token) return Alert.alert('Session expired', 'Please login again');
    setLoading(true); setResult(null);
    try {
      const formData = new FormData();
      formData.append('image', { uri, name: 'plant.jpg', type: 'image/jpeg' } as any);
      const response = await diseaseApi.detect(formData, token);
      setResult(response.result);
    } catch (err: any) {
      Alert.alert('Detection Failed', err?.message || 'Unable to detect disease');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 30 }]} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Plant Disease Scanner</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>AI-powered plant health analysis</Text>
        </View>

        {/* Upload Card */}
        <TouchableOpacity style={[styles.uploadCard, { borderColor: colors.primary, backgroundColor: colors.card }]} onPress={pickImage} activeOpacity={0.85}>
          <MaterialIcons name="photo-camera" size={48} color={colors.primary} />
          <Text style={[styles.uploadTitle, { color: colors.text }]}>Upload Plant Image</Text>
          <Text style={[styles.uploadText, { color: colors.textSecondary }]}>Tap to select image from gallery</Text>
        </TouchableOpacity>

        {/* Image Preview */}
        {imageUri && <View style={styles.previewWrapper}><Image source={{ uri: imageUri }} style={styles.image} /></View>}

        {/* Loader */}
        {loading && (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Analyzing plant health…</Text>
          </View>
        )}

        {/* Result */}
        {result && (
          <View style={[styles.resultCard, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
            <View style={styles.resultHeader}>
              <MaterialIcons name="health-and-safety" size={26} color={colors.primary} />
              <Text style={[styles.disease, { color: colors.text }]}>{result.diseaseName}</Text>
            </View>

            <View style={[styles.confidenceBadge, { backgroundColor: `${colors.primary}20` }]}>
              <Text style={[styles.confidenceText, { color: colors.primary }]}>Confidence {result.confidence}%</Text>
            </View>

            <Text style={[styles.recommendation, { color: colors.textSecondary }]}>{result.recommendations}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 20 },
  header: { marginBottom: 26 },
  title: { fontSize: 24, fontWeight: '800' },
  subtitle: { fontSize: 14, marginTop: 6 },
  uploadCard: { borderRadius: 24, paddingVertical: 38, alignItems: 'center', borderWidth: 1.5, borderStyle: 'dashed', marginBottom: 26 },
  uploadTitle: { fontSize: 18, fontWeight: '700', marginTop: 14 },
  uploadText: { fontSize: 13, marginTop: 6 },
  previewWrapper: { borderRadius: 24, overflow: 'hidden', marginBottom: 26 },
  image: { width: '100%', height: 250 },
  loader: { alignItems: 'center', marginVertical: 32 },
  loadingText: { marginTop: 12 },
  resultCard: { borderRadius: 24, padding: 20, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 },
  resultHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  disease: { fontSize: 18, fontWeight: '800' },
  confidenceBadge: { alignSelf: 'flex-start', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 14, marginTop: 12 },
  confidenceText: { fontWeight: '700', fontSize: 13 },
  recommendation: { marginTop: 14, fontSize: 14, lineHeight: 22 },
});
