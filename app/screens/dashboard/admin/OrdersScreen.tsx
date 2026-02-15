import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../../src/context/ThemeContext';
import { orderApi } from '../../../../src/services/api';

/* ===================== STATUS COLORS ===================== */
const statusColors: Record<string, string> = {
  PENDING: '#fbbf24',
  SHIPPED: '#fb923c',
  DELIVERED: '#22c55e',
};

/* ===================== SCREEN ===================== */
export default function OrdersScreen() {
  const { token } = useAuth();
  const { colors } = useTheme();

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await orderApi.allOrders(token!);
      setOrders(res.orders || []);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId: string, currentStatus: string) => {
    let nextStatus: string | null = null;

    if (currentStatus === 'PENDING') nextStatus = 'SHIPPED';
    else if (currentStatus === 'SHIPPED') nextStatus = 'DELIVERED';

    if (!nextStatus) return;

    try {
      setUpdatingId(orderId);
      await orderApi.updateStatus(orderId, nextStatus, token!);
      fetchOrders();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Status update failed');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <View style={[styles.loader, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!orders.length) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <Text style={[styles.empty, { color: colors.textSecondary }]}>No orders found</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        {orders.map(order => (
          <View key={order._id} style={[styles.card, { backgroundColor: colors.card }]}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={[styles.title, { color: colors.text }]}>
                {order.plant?.name || 'Plant Removed'}
              </Text>

              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: statusColors[order.status] || colors.border },
                ]}
              >
                <Text style={styles.statusText}>{order.status}</Text>
              </View>
            </View>

            {/* Details */}
            <Detail label="Qty" value={order.quantity} colors={colors} />
            <Detail
              label="Total"
              value={`PKR ${order.price || order.quantity * order.plant?.price}`}
              colors={colors}
            />
            <Detail label="Customer" value={order.name} colors={colors} />
            <Detail label="Phone" value={order.phone} colors={colors} />
            <Detail
              label="Address"
              value={`${order.address}, ${order.city}`}
              colors={colors}
            />
            <Detail label="Payment" value={order.paymentMethod} colors={colors} />

            {/* Action */}
            {order.status !== 'DELIVERED' && (
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: colors.primary }]}
                onPress={() => updateStatus(order._id, order.status)}
                disabled={updatingId === order._id}
              >
                <MaterialCommunityIcons name="progress-check" size={18} color="#fff" />
                <Text style={styles.actionText}>
                  {updatingId === order._id ? 'Updating...' : 'Next Status'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

/* ===================== SMALL COMPONENT ===================== */
const Detail = ({
  label,
  value,
  colors,
}: {
  label: string;
  value: string | number;
  colors: any;
}) => (
  <Text style={{ marginTop: 4, color: colors.text }}>
    <Text style={{ fontWeight: '600' }}>{label}: </Text>
    {value}
  </Text>
);

/* ===================== STYLES ===================== */
const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { marginTop: 60, textAlign: 'center', fontSize: 16 },

  card: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    elevation: 4,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },

  title: { fontSize: 18, fontWeight: '800' },

  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },

  statusText: { color: '#fff', fontWeight: '700', fontSize: 12 },

  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
    paddingVertical: 12,
    borderRadius: 999,
  },

  actionText: { color: '#fff', fontWeight: '800' },
});
