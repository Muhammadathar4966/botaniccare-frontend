import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../../context/AuthContext';
import { orderApi } from '../../../../src/services/api';
import { useTheme } from '../../../../src/context/ThemeContext';

export default function MyOrdersScreen() {
  const { token } = useAuth();
  const { colors } = useTheme();

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = async () => {
    try { setRefreshing(true); const res = await orderApi.myOrders(token!); setOrders(res?.orders || []); } 
    catch { setOrders([]); } 
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchOrders(); }, []);

  const formatDate = (date: string) => { const d = new Date(date); return `${d.toLocaleDateString()} • ${d.toLocaleTimeString()}`; };

  const STATUS_COLORS: Record<string, string> = {
    PENDING: colors.warning,
    CONFIRMED: colors.primary,
    SHIPPED: colors.info,
    DELIVERED: colors.primary,
  };

  if (loading) return (
    <View style={[styles.center, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading your orders...</Text>
    </View>
  );

  if (!orders.length) return (
    <View style={[styles.center, { backgroundColor: colors.background }]}>
      <Text style={styles.emptyEmoji}>🪴</Text>
      <Text style={[styles.emptyText, { color: colors.text }]}>No orders yet</Text>
      <Text style={[styles.emptySubText, { color: colors.textSecondary }]}>Your plant orders will appear here</Text>
    </View>
  );

  return (
    <FlatList
      data={orders}
      keyExtractor={(item) => item._id}
      contentContainerStyle={[styles.list, { backgroundColor: colors.background }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchOrders} tintColor={colors.primary} />}
      renderItem={({ item }) => (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.header}>
            <Text style={[styles.plantName, { color: colors.text }]}>{item.plant?.name || 'Plant removed'}</Text>
            <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] || colors.border }]}>
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
          </View>

          <Text style={[styles.date, { color: colors.textSecondary }]}>{formatDate(item.createdAt)}</Text>

          <View style={styles.row}><Text style={[styles.label, { color: colors.textSecondary }]}>Quantity</Text><Text style={[styles.value, { color: colors.text }]}>{item.quantity}</Text></View>
          <View style={styles.row}><Text style={[styles.label, { color: colors.textSecondary }]}>Total</Text><Text style={[styles.value, { color: colors.text }]}>{item.price}</Text></View>
          <View style={styles.row}><Text style={[styles.label, { color: colors.textSecondary }]}>Delivery</Text><Text style={[styles.value, { color: colors.text }]} numberOfLines={2}>{item.address}, {item.city}</Text></View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 10, fontSize: 14 },
  emptyEmoji: { fontSize: 48, marginBottom: 10 },
  emptyText: { fontSize: 18, fontWeight: '800' },
  emptySubText: { marginTop: 4, fontSize: 14 },
  list: { padding: 20 },
  card: { borderRadius: 22, padding: 18, marginBottom: 18, borderWidth: 1 },
  header: { flexDirection: 'row', alignItems: 'center' },
  plantName: { flex: 1, fontSize: 18, fontWeight: '800', marginRight: 10 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 14 },
  statusText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  date: { marginTop: 6, marginBottom: 14, fontSize: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  label: { fontSize: 13, fontWeight: '600' },
  value: { fontSize: 14, fontWeight: '700', maxWidth: '65%', textAlign: 'right' },
});
