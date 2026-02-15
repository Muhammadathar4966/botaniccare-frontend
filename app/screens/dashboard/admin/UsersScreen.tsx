import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../../src/context/ThemeContext';
import { adminApi } from '../../../../src/services/api';

interface User {
  _id: string;
  name: string;
  email: string;
  plantsCount?: number;
  devicesCount?: number;
}

export default function UsersScreen() {
  const navigation = useNavigation<any>();
  const { token } = useAuth();
  const { colors } = useTheme();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchUsers = useCallback(async () => {
    if (!token) return;
    try {
      const res = await adminApi.getUsers(token);
      if (res.success) setUsers(res.users);
    } catch (err) {
      console.error('❌ Fetch users error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchUsers();
  };

  const openUser = (userId: string) => {
    navigation.navigate('AdminRoot', { screen: 'UserDetail', params: { userId } });
  };

  const renderItem = ({ item }: { item: User }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      activeOpacity={0.85}
      onPress={() => openUser(item._id)}
    >
      <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
      <Text style={[styles.email, { color: colors.textSecondary }]}>{item.email}</Text>
      <Text style={[styles.meta, { color: colors.primary }]}>
        Plants: {item.plantsCount ?? 0} | Devices: {item.devicesCount ?? 0}
      </Text>

      {item.plantsCount === 0 && item.devicesCount === 0 && (
        <MaterialCommunityIcons
          name="alert-circle-outline"
          size={20}
          color={colors.warning}
          style={{ position: 'absolute', top: 12, right: 12 }}
        />
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.loader, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.primary }]}>All Users</Text>

      <FlatList
        data={users}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <MaterialCommunityIcons name="account-off-outline" size={48} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No users found</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  card: { padding: 16, borderRadius: 14, marginBottom: 12, borderWidth: 1 },
  name: { fontSize: 16, fontWeight: '700' },
  email: { fontSize: 14, marginTop: 4 },
  meta: { fontSize: 12, marginTop: 6 },
  emptyWrap: { marginTop: 80, alignItems: 'center' },
  emptyText: { fontSize: 16, marginTop: 10 },
});
