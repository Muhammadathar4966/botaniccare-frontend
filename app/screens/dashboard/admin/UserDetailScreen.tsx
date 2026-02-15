import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../../src/context/ThemeContext';
import { adminApi } from '../../../../src/services/api';

type ParamList = {
  UserDetail: { userId: string };
};

export default function UserDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<ParamList, 'UserDetail'>>();
  const { userId } = route.params;
  const { token, user: currentUser } = useAuth();
  const { colors } = useTheme();

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'USER',
    active: true,
  });

  const fetchUser = useCallback(async () => {
    if (!token || !userId) return;
    try {
      const res = await adminApi.getUserById(userId, token);
      if (res.success) {
        setUser(res.user);
        setForm({
          name: res.user.name,
          email: res.user.email,
          role: res.user.role,
          active: res.user.active ?? true,
        });
      }
    } catch {
      Alert.alert('Error', 'Failed to load user');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, userId]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const saveChanges = async () => {
    if (!form.name || !form.email) return Alert.alert('Validation', 'Name and email required');
    if (currentUser?.id === userId && form.role !== user.role)
      return Alert.alert('Not Allowed', 'You cannot change your own role');

    setSaving(true);
    try {
      await adminApi.updateUser(userId!, form, token!);
      Alert.alert('Success', 'User updated');
      setEditVisible(false);
      fetchUser();
    } catch {
      Alert.alert('Error', 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const deleteUser = () => {
    if (currentUser?.id === userId) return Alert.alert('Error', 'Admin cannot delete himself');
    Alert.alert('Delete User', 'This action is permanent', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await adminApi.deleteUser(userId!, token!);
        //   navigation.navigate('AdminTabs', { screen: 'Users' });
        },
      },
    ]);
  };

  if (loading)
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchUser} tintColor={colors.primary} />}
        contentContainerStyle={{ padding: 16 }}
      >
        {/* PROFILE */}
        <View style={[styles.profileCard, { backgroundColor: colors.card }]}>
          <MaterialCommunityIcons name="account-circle" size={90} color={colors.primary} />
          <Text style={[styles.name, { color: colors.text }]}>{user.name}</Text>
          <Text style={{ color: colors.textSecondary }}>{user.email}</Text>
          <Text style={[styles.role, { color: colors.primary }]}>{user.role}</Text>
        </View>

        {/* PLANTS */}
        {user.plants?.length > 0 && (
          <Section title="🌱 Plants (Full Details)">
            {user.plants.map((plant: any) => (
              <PlantCard key={plant._id} plant={plant} colors={colors} />
            ))}
          </Section>
        )}

        {/* DEVICES */}
        {user.devices?.length > 0 && (
          <Section title="🖥 Devices (Full Details)">
            {user.devices.map((device: any) => (
              <DeviceCard key={device._id} device={device} colors={colors} />
            ))}
          </Section>
        )}

        {/* ACTIONS */}
        <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: colors.primary }]} onPress={() => setEditVisible(true)}>
          <Text style={styles.btnText}>{saving ? 'Saving...' : 'Edit User'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.dangerBtn, { backgroundColor: '#E53935' }]} onPress={deleteUser}>
          <Text style={styles.btnText}>Delete User</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* EDIT MODAL */}
      <Modal visible={editVisible} transparent animationType="slide">
        <View style={[styles.modalOverlay]}>
          <View style={[styles.modal, { backgroundColor: colors.card }]}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Edit User</Text>

              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.text }]}
                value={form.name}
                onChangeText={(v) => setForm({ ...form, name: v })}
                placeholder="Name"
                placeholderTextColor={colors.textSecondary}
              />

              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.text }]}
                value={form.email}
                onChangeText={(v) => setForm({ ...form, email: v })}
                placeholder="Email"
                placeholderTextColor={colors.textSecondary}
              />

              {/* ROLE */}
              <View style={styles.rowBetween}>
                <Text style={{ color: colors.text }}>Role</Text>
                <TouchableOpacity
                  style={[styles.roleChip, form.role === 'ADMIN' && { backgroundColor: colors.primary }]}
                  onPress={() =>
                    setForm({ ...form, role: form.role === 'ADMIN' ? 'USER' : 'ADMIN' })
                  }
                >
                  <Text style={{ color: '#fff', fontWeight: '700' }}>{form.role}</Text>
                </TouchableOpacity>
              </View>

              {/* ACTIVE */}
              <View style={styles.rowBetween}>
                <Text style={{ color: colors.text }}>Active</Text>
                <Switch value={form.active} onValueChange={(v) => setForm({ ...form, active: v })} />
              </View>

              {/* ACTION BUTTONS */}
              <View style={{ marginTop: 20 }}>
                <TouchableOpacity
                  style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
                  onPress={saveChanges}
                  disabled={saving}
                >
                  <Text style={styles.btnText}>{saving ? 'Saving...' : 'Save Changes'}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.dangerBtn, { backgroundColor: '#555' }]} onPress={() => setEditVisible(false)}>
                  <Text style={styles.btnText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* ===================== COMPONENTS ===================== */

const PlantCard = ({ plant, colors }: any) => {
  const r = plant.latestReading;
  return (
    <View style={[styles.detailCard, { backgroundColor: colors.card }]}>
      <Text style={[styles.cardTitle, { color: colors.text }]}>{`🌱 ${plant.name}`}</Text>
      <Text>Type: {plant.type}</Text>
      <Text>Device Linked: {plant.deviceAssigned ? 'Yes' : 'No'}</Text>

      {r && (
        <>
          <Divider colors={colors} />
          <Reading label="Temperature" value={`${r.temperature} °C`} />
          <Reading label="Humidity" value={`${r.humidity} %`} />
          <Reading label="Soil Moisture" value={`${r.soilMoisture} %`} />
          <Reading label="Light" value={`${r.lightIntensity} lx`} />
          <Reading label="Air Quality" value={r.airQuality} />
          <Updated time={r.createdAt} colors={colors} />
        </>
      )}
    </View>
  );
};

const DeviceCard = ({ device, colors }: any) => {
  const r = device.latestReading;

  return (
    <View style={[styles.detailCard, { backgroundColor: colors.card }]}>
      <Text style={[styles.cardTitle, { color: colors.text }]}>🖥 Device ID</Text>
      <Text>{device.deviceId}</Text>
      {device.name ? <Text>Name: {device.name}</Text> : null}

      <Divider colors={colors} />

      <Reading label="Assigned" value={device.isAssigned ? 'Yes' : 'No'} />

      {device.lastSeen && <Reading label="Last Seen" value={new Date(device.lastSeen).toLocaleString()} />}
      <Reading label="Registered At" value={new Date(device.createdAt).toLocaleString()} />

      {r && (
        <>
          <Divider colors={colors} />
          <Text style={{ fontWeight: '700', marginBottom: 6 }}>📡 Latest Sensor Reading</Text>
          <Reading label="Temperature" value={`${r.temperature} °C`} />
          <Reading label="Humidity" value={`${r.humidity} %`} />
          <Reading label="Soil Moisture" value={`${r.soilMoisture} %`} />
          <Reading label="Light Intensity" value={`${r.lightIntensity} lx`} />
          <Reading label="Air Quality" value={r.airQuality} />
          <Updated time={r.createdAt} colors={colors} />
        </>
      )}
    </View>
  );
};

const Reading = ({ label, value }: any) => (
  <View style={styles.rowBetween}>
    <Text>{label}</Text>
    <Text style={{ fontWeight: '700' }}>{value}</Text>
  </View>
);

const Updated = ({ time, colors }: any) => (
  <Text style={[styles.updated, { color: colors.textSecondary }]}>
    Updated: {new Date(time).toLocaleString()}
  </Text>
);

const Divider = ({ colors }: any) => <View style={[styles.divider, { backgroundColor: colors.border }]} />;

const Section = ({ title, children }: any) => (
  <View style={{ marginBottom: 20 }}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

/* ===================== STYLES ===================== */
const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  profileCard: { alignItems: 'center', padding: 20, borderRadius: 16, marginBottom: 20 },
  name: { fontSize: 20, fontWeight: '700' },
  role: { fontWeight: '700', marginTop: 4 },

  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  detailCard: { padding: 14, borderRadius: 14, marginBottom: 12 },

  cardTitle: { fontWeight: '700', marginBottom: 6 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 10 },
  updated: { fontSize: 11, textAlign: 'right', marginTop: 4 },
  divider: { height: 1, marginVertical: 6 },

  primaryBtn: { padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  dangerBtn: { padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontWeight: '700' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center' },
  modal: { margin: 20, padding: 20, borderRadius: 16 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  input: { borderWidth: 1, borderRadius: 10, padding: 10, marginBottom: 10 },
  roleChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: '#888' },
});
