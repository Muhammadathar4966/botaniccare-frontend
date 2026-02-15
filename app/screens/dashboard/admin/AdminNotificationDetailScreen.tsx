// 🔔 AdminNotificationDetailScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

import { useAuth } from '../../../context/AuthContext';
import { notificationApi } from '../../../../src/services/api';
import { useTheme } from '../../../../src/context/ThemeContext';

export default function AdminNotificationDetailScreen({ route, navigation }: any) {
  const { token } = useAuth();
  const { colors } = useTheme();
  const { notificationId } = route.params;

  const [notification, setNotification] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotification();
    markAsRead();
  }, []);

  const fetchNotification = async () => {
    if (!token) return;
    try {
      const res = await notificationApi.getMy(token);
      const notif = res.notifications.find((n: any) => n._id === notificationId);
      setNotification(notif || null);
    } catch (err) {
      console.log('Fetch notification error:', err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async () => {
    if (!token) return;
    try {
      await notificationApi.markRead(notificationId, token);
    } catch (err) {
      console.log('Mark as read error:', err);
    }
  };

  const navigateToRelated = () => {
    if (!notification?.type) return;

    switch (notification.type) {
      case 'MAINTENANCE_REQUEST':
        navigation.navigate('Maintenance');
        break;
      case 'ORDER':
      case 'ORDER_UPDATE':
        navigation.navigate('Orders');
        break;
      default:
        break;
    }
  };

  const getActionButtonText = () => {
    if (!notification?.type) return null;
    
    switch (notification.type) {
      case 'MAINTENANCE_REQUEST':
        return 'View Maintenance Request';
      case 'ORDER':
      case 'ORDER_UPDATE':
        return 'View Order';
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!notification) {
    return (
      <View style={styles.center}>
        <MaterialIcons name="notifications-off" size={80} color={colors.textSecondary} />
        <Text style={[styles.notFound, { color: colors.text }]}>Notification not found</Text>
      </View>
    );
  }

  const actionText = getActionButtonText();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.backgroundLight }]}
      contentContainerStyle={{ padding: 20 }}
    >
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {/* Header */}
        <View style={styles.cardHeader}>
          <MaterialIcons 
            name={notification.type === 'MAINTENANCE_REQUEST' ? 'build' : 
                  notification.type === 'ORDER' || notification.type === 'ORDER_UPDATE' ? 'shopping-bag' : 
                  'notifications'} 
            size={32} 
            color={colors.primary} 
          />
          <View style={styles.headerText}>
            <Text style={[styles.typeLabel, { color: colors.textSecondary }]}>
              {notification.type?.replace('_', ' ')}
            </Text>
          </View>
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: colors.text }]}>
          {notification.title}
        </Text>

        {/* Time */}
        <Text style={[styles.time, { color: colors.textSecondary }]}>
          {new Date(notification.createdAt).toLocaleString()}
        </Text>

        {/* Body */}
        <Text style={[styles.body, { color: colors.text }]}>
          {notification.body}
        </Text>

        {/* Additional Details */}
        {notification.data?.userName && (
          <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
            <MaterialIcons name="person" size={18} color={colors.textSecondary} />
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              {notification.data.userName}
            </Text>
          </View>
        )}

        {notification.data?.userEmail && (
          <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
            <MaterialIcons name="email" size={18} color={colors.textSecondary} />
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              {notification.data.userEmail}
            </Text>
          </View>
        )}

        {notification.data?.message && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Message:
            </Text>
            <View style={[styles.messageBox, { backgroundColor: colors.backgroundLight }]}>
              <Text style={[styles.message, { color: colors.text }]}>
                {notification.data.message}
              </Text>
            </View>
          </>
        )}

        {/* IDs if present */}
        {notification.data?.requestId && (
          <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
            <MaterialIcons name="confirmation-number" size={18} color={colors.textSecondary} />
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              Request ID: {notification.data.requestId}
            </Text>
          </View>
        )}

        {notification.data?.orderId && (
          <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
            <MaterialIcons name="shopping-cart" size={18} color={colors.textSecondary} />
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              Order ID: {notification.data.orderId}
            </Text>
          </View>
        )}

        {/* Action Button */}
        {actionText && (
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: colors.primary }]}
            onPress={navigateToRelated}
            activeOpacity={0.8}
          >
            <Text style={styles.actionText}>{actionText}</Text>
            <MaterialIcons name="arrow-forward" size={20} color="#fff" />
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFound: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  card: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerText: {
    marginLeft: 12,
    flex: 1,
  },
  typeLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 10,
    lineHeight: 28,
  },
  time: {
    fontSize: 14,
    marginBottom: 16,
  },
  body: {
    fontSize: 16,
    marginBottom: 16,
    lineHeight: 24,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  meta: {
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 10,
  },
  messageBox: {
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  message: {
    fontSize: 14,
    lineHeight: 22,
  },
  actionBtn: {
    marginTop: 20,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  actionText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
    marginRight: 8,
  },
});