import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../../src/context/ThemeContext';
import { adminApi } from '../../../../src/services/api';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const AdminMaintenanceScreen = () => {
  const { token } = useAuth();
  const { colors } = useTheme();

  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [currentRequest, setCurrentRequest] = useState<any>(null);
  const [responseText, setResponseText] = useState('');
  const [saving, setSaving] = useState(false);

  /* ================= FETCH REQUESTS ================= */
  const fetchRequests = async () => {
    try {
      const res = await adminApi.getMaintenanceAdmin(token ?? undefined);
      if (res?.success) setRequests(res.requests);
    } catch (err) {
      console.log('Fetch admin maintenance error:', err);
    }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchRequests();
      setLoading(false);
    })();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchRequests();
    setRefreshing(false);
  };

  /* ================= MODAL ================= */
  const openModal = (request: any) => {
    setCurrentRequest(request);
    setResponseText(request.response || '');
    setModalVisible(true);
  };

  const saveResponse = async () => {
    if (!currentRequest) return;

    setSaving(true);
    try {
      const res = await adminApi.respondMaintenance(
        currentRequest._id,
        { status: 'DONE', response: responseText },
        token ?? undefined
      );

      if (res?.success) {
        Alert.alert('Success', 'Response saved');
        setModalVisible(false);
        fetchRequests();
      }
    } catch {
      Alert.alert('Error', 'Failed to save response');
    } finally {
      setSaving(false);
    }
  };

  /* ================= RENDER CARD ================= */
  const renderItem = ({ item }: any) => {
    const statusColor =
      item.status === 'PENDING'
        ? '#F59E0B'
        : item.status === 'DONE'
        ? '#16A34A'
        : '#DC2626';

    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.card }]}
        onPress={() => openModal(item)}
      >
        <View style={styles.cardHeader}>
          <Text style={[styles.userName, { color: colors.text }]}>
            {item.user?.name}
          </Text>
          <Text style={[styles.status, { backgroundColor: statusColor }]}>
            {item.status}
          </Text>
        </View>

        <Text style={styles.info}>📧 {item.user?.email}</Text>
        <Text style={styles.info}>
          📞 {item.user?.phone || 'N/A'}
        </Text>

        <Text style={[styles.message, { color: colors.text }]}>
          {item.message}
        </Text>

        {item.response && (
          <Text style={styles.response}>
            Admin Response: {item.response}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <FlatList
        data={requests}
        keyExtractor={item => item._id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>No maintenance requests.</Text>
        }
      />

      {/* ================= MODAL ================= */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.card },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Respond to Maintenance
            </Text>

            <Text style={styles.modalMessage}>
              {currentRequest?.message}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Write response..."
              value={responseText}
              onChangeText={setResponseText}
              multiline
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[
                  styles.saveBtn,
                  { backgroundColor: colors.primary },
                ]}
                onPress={saveResponse}
                disabled={saving}
              >
                <Text style={styles.btnText}>
                  {saving ? 'Saving...' : 'Save'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.btnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default AdminMaintenanceScreen;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1 },

  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  card: {
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    elevation: 4,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },

  userName: { fontWeight: '800', fontSize: 16 },

  info: { fontSize: 13, color: '#6B7280' },

  message: { marginTop: 6, fontSize: 14 },

  status: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },

  response: {
    marginTop: 6,
    fontStyle: 'italic',
    color: '#2563EB',
  },

  empty: {
    textAlign: 'center',
    marginTop: 40,
    color: '#6B7280',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalContent: {
    width: '90%',
    borderRadius: 16,
    padding: 20,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 10,
  },

  modalMessage: {
    fontSize: 14,
    marginBottom: 10,
    color: '#374151',
  },

  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    minHeight: 90,
    marginBottom: 16,
    textAlignVertical: 'top',
    backgroundColor: '#fff',
  },

  modalButtons: { flexDirection: 'row' },

  saveBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    marginRight: 8,
    alignItems: 'center',
  },

  cancelBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    marginLeft: 8,
    alignItems: 'center',
    backgroundColor: '#DC2626',
  },

  btnText: { color: '#fff', fontWeight: '800' },
});
