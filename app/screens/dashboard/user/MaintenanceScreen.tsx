import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../../../context/AuthContext';
import { userApi } from '../../../../src/services/api';
import { useTheme } from '../../../../src/context/ThemeContext';

export default function UserMaintenanceScreen() {
  const { user, token } = useAuth();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [requests, setRequests] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRequests = async () => {
    try { setRefreshing(true); const res = await userApi.getMaintenanceUser(token!); setRequests(res?.requests || []); } 
    catch (e) { console.log(e); } 
    finally { setRefreshing(false); }
  };

  useEffect(() => { (async () => { setLoading(true); await fetchRequests(); setLoading(false); })(); }, []);

  const submitRequest = async () => {
    if (!message.trim()) return Alert.alert('Error', 'Please enter your issue');
    setSubmitting(true);
    try { await userApi.createMaintenance({ message }, token!); setMessage(''); fetchRequests(); } 
    finally { setSubmitting(false); }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Request', 'Are you sure you want to delete this request?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { try { await userApi.deleteMaintenance(id, token!); fetchRequests(); } catch { Alert.alert('Error', 'Unable to delete request'); } } },
    ]);
  };

  const formatDateTime = (dateString: string) => { const d = new Date(dateString); return `${d.toLocaleDateString()} • ${d.toLocaleTimeString()}`; };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <FlatList
        data={requests}
        keyExtractor={(item) => item._id}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 30 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchRequests} tintColor={colors.primary} />}
        ListHeaderComponent={
          <>
            <Text style={[styles.title, { color: colors.text }]}>🛠 Maintenance Support</Text>
            <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
              <TextInput style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text }]} value={user?.name} editable={false} />
              <TextInput style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text }]} value={user?.email} editable={false} />
            </View>

            <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
              <Text style={[styles.section, { color: colors.text }]}>Describe Issue</Text>
              <TextInput
                style={[styles.input, styles.textArea, { backgroundColor: colors.inputBackground, color: colors.text }]}
                placeholder="Describe your issue..."
                placeholderTextColor={colors.placeholder}
                value={message}
                onChangeText={setMessage}
                multiline
              />
              <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary, opacity: submitting ? 0.6 : 1 }]} onPress={submitRequest} disabled={submitting}>
                {submitting ? <ActivityIndicator color={colors.textLight} /> : <Text style={[styles.buttonText, { color: colors.textLight }]}>Submit Request</Text>}
              </TouchableOpacity>
            </View>

            <Text style={[styles.section, { color: colors.text }]}>My Requests</Text>
            {loading && <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />}
          </>
        }
        renderItem={({ item }) => (
          <View style={[styles.requestCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.cardHeader}>
              <Text style={[styles.requestText, { color: colors.text }]}>{item.message}</Text>
              <TouchableOpacity onPress={() => handleDelete(item._id)}>
                <MaterialIcons name="delete-outline" size={22} color={colors.danger} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>{formatDateTime(item.createdAt)}</Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>Status: {item.status}</Text>
            {item.response && <View style={[styles.adminReply, { backgroundColor: `${colors.primary}15` }]}><Text style={[styles.adminText, { color: colors.primary }]}>Admin: {item.response}</Text></View>}
          </View>
        )}
        ListEmptyComponent={!loading ? <Text style={[styles.empty, { color: colors.textSecondary }]}>No maintenance requests yet</Text> : null}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16 },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 14 },
  section: { fontSize: 17, fontWeight: '700', marginBottom: 10 },
  card: { borderRadius: 18, padding: 14, marginBottom: 18, shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  input: { borderRadius: 14, padding: 14, marginBottom: 10, fontSize: 14 },
  textArea: { height: 110, textAlignVertical: 'top' },
  button: { borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 6 },
  buttonText: { fontWeight: '800', fontSize: 16 },
  requestCard: { borderRadius: 18, padding: 14, marginBottom: 14, borderWidth: 1 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  requestText: { flex: 1, fontWeight: '600' },
  meta: { marginTop: 6, fontSize: 12 },
  adminReply: { marginTop: 10, padding: 10, borderRadius: 12 },
  adminText: { fontSize: 13, fontWeight: '600' },
  empty: { textAlign: 'center', marginTop: 30 },
});
