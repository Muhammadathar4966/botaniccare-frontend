// 🔔 NotificationsScreen.tsx (User) - FINAL FIXED
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';

import { useAuth } from '../../../context/AuthContext';
import { notificationApi } from '../../../../src/services/api';
import { useTheme } from '../../../../src/context/ThemeContext';

export default function NotificationsScreen({ navigation }: any) {
  const { token } = useAuth();
  const { colors } = useTheme();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 🔹 Create notification channel
  const createNotificationChannel = async () => {
    try {
      await notifee.createChannel({
        id: 'default',
        name: 'Default Notifications',
        sound: 'default',
        importance: AndroidImportance.HIGH,
        vibration: true,
        vibrationPattern: [300, 500],
      });
    } catch (error) {
      console.error('Channel creation error:', error);
    }
  };

  // 🔹 Fetch notifications
  const loadNotifications = async () => {
    try {
      if (!token) return;
      const res = await notificationApi.getMy(token);
      const sorted = (res.notifications || []).sort(
        (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setNotifications(sorted);
    } catch (err) {
      console.log('Notification fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Display notification in system tray
  const displayNotificationInTray = async (remoteMessage: any) => {
    await notifee.displayNotification({
      title: remoteMessage.notification?.title || 'Notification',
      body: remoteMessage.notification?.body || '',
      data: remoteMessage.data,
      android: {
        channelId: 'default',
        sound: 'default',
        smallIcon: 'ic_launcher',
        importance: AndroidImportance.HIGH,
        pressAction: { id: 'default' },
      },
      ios: {
        sound: 'default',
      },
    });
  };

  // 🔹 Foreground push listener
  const setupForegroundListeners = () =>
    messaging().onMessage(async remoteMessage => {
      console.log('📩 Foreground notification received:', remoteMessage);
      await displayNotificationInTray(remoteMessage);
      loadNotifications();
    });

  // 🔹 Handle notification click - FIXED FOR SYSTEM NOTIFICATIONS
  const handleNotificationClick = (data: any) => {
    if (!data) return;

    switch (data.type) {
      case 'LOGIN':
      case 'REGISTRATION':
        navigation.navigate('NotificationDetail', { notificationId: data.notificationId || '' });
        break;
      
      case 'ORDER':
      case 'ORDER_UPDATE':
        // Always go to detail screen, not Order screen (which doesn't exist in navigation)
        navigation.navigate('NotificationDetail', { notificationId: data.notificationId || '' });
        break;
      
      case 'PLANT':
      case 'SYSTEM':
        navigation.navigate('NotificationDetail', {
          notificationId: data.notificationId || '',
        });
        break;
      case 'DISEASE_DETECTION':
        // Navigate to PlantDetails if plantId exists, otherwise to detail screen
        if (data.plantId) {
          navigation.navigate('PlantDetails', { id: data.plantId });
        } else {
          navigation.navigate('NotificationDetail', { notificationId: data.notificationId || '' });
        }
        break;
      
      case 'DEVICE_ASSIGNED':
      case 'MAINTENANCE_RESPONSE':
      default:
        // All other types go to detail screen
        navigation.navigate('NotificationDetail', { notificationId: data.notificationId || '' });
        break;
    }
  };

  // 🔹 Init: channel + fetch + listeners
  useEffect(() => {
    createNotificationChannel();
    loadNotifications();
    const unsubscribeForeground = setupForegroundListeners();

    const unsubscribeBackground = messaging().onNotificationOpenedApp(remoteMessage => {
      console.log('📩 Background notification opened:', remoteMessage);
      handleNotificationClick(remoteMessage.data);
    });

    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log('📩 App opened from quit state:', remoteMessage);
          handleNotificationClick(remoteMessage.data);
        }
      });

    const unsubscribeNotifee = notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.PRESS) {
        console.log('📩 Notifee notification pressed:', detail);
        handleNotificationClick(detail.notification?.data);
      }
    });

    return () => {
      unsubscribeForeground();
      unsubscribeBackground();
      unsubscribeNotifee();
    };
  }, []);

  // 🔹 Notification item press
  const handlePress = async (item: any) => {
    if (!item.read) {
      setNotifications(prev =>
        prev.map(n => (n._id === item._id ? { ...n, read: true } : n))
      );
      if (token) await notificationApi.markRead(item._id, token).catch(() => {});
    }

    handleNotificationClick({ ...item.data, notificationId: item._id, type: item.type });
  };

  // 🔹 Get icon based on notification type
  const getIcon = (type: string) => {
    switch (type) {
      case 'ORDER':
      case 'ORDER_UPDATE':
        return 'package-variant';
      case 'PLANT':
        return 'leaf';
      case 'SYSTEM':
        return 'alert-circle-outline';
      case 'LOGIN':
      case 'REGISTRATION':
        return 'account-check';
      case 'DEVICE_ASSIGNED':
        return 'devices';
      case 'DISEASE_DETECTION':
        return 'bug';
      case 'MAINTENANCE_RESPONSE':
        return 'tools';
      default:
        return 'bell-outline';
    }
  };

  // 🔹 Render each notification with detailed info
  const renderItem = ({ item }: any) => {
    const { data } = item;
    const createdAt = new Date(item.createdAt);

    return (
      <TouchableOpacity
        style={[
          styles.item,
          { backgroundColor: colors.card, borderColor: colors.border },
          !item.read && { borderLeftWidth: 4, borderLeftColor: colors.primary }
        ]}
        onPress={() => handlePress(item)}
        activeOpacity={0.85}
      >
        <View style={[styles.iconWrap, { backgroundColor: colors.primary + '22' }]}>
          <MaterialCommunityIcons
            name={getIcon(item.type)}
            size={26}
            color={colors.primary}
          />
        </View>

        <View style={styles.textWrap}>
          {/* Title */}
          <Text style={[styles.title, { color: colors.text }, !item.read && { fontWeight: '800' }]}>
            {item.title}
          </Text>

          {/* Time */}
          <Text style={[styles.time, { color: colors.textSecondary }]}>
            {createdAt.toLocaleDateString()} • {createdAt.toLocaleTimeString()}
          </Text>

          {/* Detailed content based on type */}
          {item.type === 'SYSTEM' && data ? (
            <View style={styles.detailsContainer}>
              <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                📊 {data.sensorType}: {data.value}
              </Text>
              {data.range?.ideal && (
                <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                  ✅ Ideal: {data.range.ideal.min} - {data.range.ideal.max}
                </Text>
              )}
              {data.suggestion && (
                <Text style={[styles.suggestionText, { color: colors.primary }]}>
                  💡 {data.suggestion}
                </Text>
              )}
            </View>
          ) : item.type === 'ORDER_UPDATE' && data ? (
            <View style={styles.detailsContainer}>
              <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                📦 {data.plantName || 'Order'}
              </Text>
              <Text style={[styles.statusText, { color: colors.primary }]}>
                {data.previousStatus} → {data.status}
              </Text>
            </View>
          ) : item.type === 'DISEASE_DETECTION' && data ? (
            <View style={styles.detailsContainer}>
              <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                🦠 {data.diseaseName}
              </Text>
              {data.confidence && (
                <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                  Confidence: {data.confidence}%
                </Text>
              )}
              {data.suggestion && (
                <Text style={[styles.suggestionText, { color: colors.primary }]}>
                  💡 {data.suggestion}
                </Text>
              )}
            </View>
          ) : item.type === 'MAINTENANCE_RESPONSE' && data ? (
            <View style={styles.detailsContainer}>
              <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                Status: {data.status}
              </Text>
              {data.response && (
                <Text style={[styles.responseText, { color: colors.text }]} numberOfLines={2}>
                  "{data.response}"
                </Text>
              )}
            </View>
          ) : item.type === 'DEVICE_ASSIGNED' && data ? (
            <View style={styles.detailsContainer}>
              <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                🔌 Device: {data.deviceId}
              </Text>
              <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                Plant: {data.plantName}
              </Text>
            </View>
          ) : (
            <Text style={[styles.body, { color: colors.textSecondary }]} numberOfLines={2}>
              {item.body}
            </Text>
          )}
        </View>

        {!item.read && <View style={[styles.dot, { backgroundColor: colors.primary }]} />}
      </TouchableOpacity>
    );
  };

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundLight }]}>
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back-ios" size={22} color={colors.text} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: colors.primary }]}>Notifications</Text>

        <TouchableOpacity
          onPress={() =>
            notifee.displayNotification({
              title: 'Test Notification 🔔',
              body: 'Sound check - kya sun rahe ho?',
              android: {
                channelId: 'default',
                smallIcon: 'ic_launcher',
                importance: AndroidImportance.HIGH,
                pressAction: { id: 'default' },
              },
            })
          }
        >
          <MaterialIcons name="notifications-active" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={notifications}
        keyExtractor={item => item._id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.textSecondary }]}>
            No notifications yet 🌱
          </Text>
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: Platform.OS === 'android' ? 36 : 56,
    paddingBottom: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitle: { fontSize: 20, fontWeight: '800' },
  item: {
    flexDirection: 'row',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 18,
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  iconWrap: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  textWrap: { flex: 1 },
  title: { fontSize: 16, marginBottom: 4 },
  time: { fontSize: 12, marginTop: 2, marginBottom: 6 },
  body: { fontSize: 14, marginTop: 2, lineHeight: 20 },
  detailsContainer: {
    marginTop: 4,
    gap: 4,
  },
  detailText: {
    fontSize: 13,
    lineHeight: 18,
  },
  suggestionText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    marginTop: 2,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  responseText: {
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 18,
    marginTop: 2,
  },
  dot: { width: 10, height: 10, borderRadius: 5, alignSelf: 'center' },
  empty: { textAlign: 'center', marginTop: 60, fontSize: 15 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});