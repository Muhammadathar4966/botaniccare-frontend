import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import messaging from '@react-native-firebase/messaging';

import { useAuth } from '../../../context/AuthContext';
import { adminApi, notificationApi } from '../../../../src/services/api';

const { width } = Dimensions.get('window');

export default function AdminDashboard({ navigation }: any) {
  const { token, user } = useAuth();
  const [pendingOrders, setPendingOrders] = useState(0);
  const [pendingMaintenance, setPendingMaintenance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  // 🔹 Load dashboard stats
  const loadCounts = async () => {
    if (!token) return;
    setRefreshing(true);
    try {
      const stats = await adminApi.getDashboardStats(token);
      setPendingOrders(stats.ordersPending || 0);
      setPendingMaintenance(stats.maintenancePending || 0);
    } catch (err) {
      console.log('Error fetching admin stats:', err);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadCounts();
  }, [token]);

  // 🔔 FCM foreground notification listener
  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      Alert.alert(
        remoteMessage.notification?.title || 'Notification',
        remoteMessage.notification?.body || ''
      );
    });
    return unsubscribe;
  }, []);

  // ✅ Notify backend that admin dashboard mounted
  useEffect(() => {
    if (!token) return;
    notificationApi.dashboardEntry(token)
      .catch(err => console.log('Dashboard entry notification error:', err));
  }, [token]);

  // ✅ Admin menu
  const menu = [
    { title: 'Users', icon: 'account-group', screen: 'Users' },
    { title: 'Sell Plants', icon: 'sprout', screen: 'SellPlants' },
    { title: 'Maintenance', icon: 'tools', screen: 'Maintenance', badge: pendingMaintenance },
    { title: 'Orders', icon: 'receipt', screen: 'Orders', badge: pendingOrders },
  ];

  return (
    <LinearGradient colors={['#2e7d32', '#2e7d32cc']} style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={loadCounts}
            tintColor="#fff"
          />
        }
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.heading}>Welcome Admin, {user?.name}</Text>

          {/* 🔔 Bell icon navigation */}
          <TouchableOpacity
            onPress={() =>
              navigation.getParent()?.navigate('AdminRoot', {
                screen: 'AdminNotifications', // correct nested navigation
              })
            }
          >
            <MaterialIcons name="notifications-none" size={28} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* GRID */}
        <View style={styles.grid}>
          {menu.map(item => (
            <TouchableOpacity
              key={item.title}
              style={styles.card}
              onPress={() => navigation.navigate(item.screen)}
              activeOpacity={0.85}
            >
              <MaterialCommunityIcons name={item.icon} size={38} color="#fff" />
              <Text style={styles.cardText}>{item.title}</Text>
              {item.badge ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.badge}</Text>
                </View>
              ) : null}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

// 🔹 Styles
const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 60,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },

  heading: {
    fontSize: 28,
    fontWeight: '900',
    color: '#fff',
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  card: {
    width: (width - 60) / 2,
    height: 140,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },

  cardText: {
    color: '#fff',
    marginTop: 10,
    fontWeight: '700',
  },

  badge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#ef4444',
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },

  badgeText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 12,
  },
});
