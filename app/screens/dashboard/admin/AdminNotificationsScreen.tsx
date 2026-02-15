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

export default function AdminNotificationsScreen({ navigation }: any) {
  const { token } = useAuth();
  const { colors } = useTheme();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 🔹 Create notification channel for Android
  const createChannel = async () => {
    try {
      await notifee.createChannel({
        id: 'admin_channel',
        name: 'Admin Notifications',
        importance: AndroidImportance.HIGH,
        vibration: true,
        sound: 'default',
      });
    } catch (err) {
      console.log('Channel creation error:', err);
    }
  };

  // 🔹 Load notifications from API
  const loadNotifications = async () => {
    if (!token) return;
    try {
      const res = await notificationApi.getMy(token);
      const sorted = (res.notifications || []).sort(
        (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setNotifications(sorted);
    } catch (err) {
      console.log('Fetch notifications error:', err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Display notification in system tray (notification bucket)
  const displayInTray = async (remoteMessage: any) => {
    try {
      await notifee.displayNotification({
        title: remoteMessage.notification?.title || 'Admin Notification',
        body: remoteMessage.notification?.body || '',
        data: remoteMessage.data,
        android: {
          channelId: 'admin_channel',
          smallIcon: 'ic_launcher',
          importance: AndroidImportance.HIGH,
          pressAction: { id: 'default' },
        },
        ios: {
          sound: 'default',
        },
      });
    } catch (err) {
      console.log('Display notification error:', err);
    }
  };

  // 🔹 Foreground listener - jab app open ho aur notification aaye
  const setupForegroundListeners = () =>
    messaging().onMessage(async remoteMessage => {
      console.log('📩 Foreground notification received:', remoteMessage);
      // System tray mein show karo
      await displayInTray(remoteMessage);
      // List ko update karo
      await loadNotifications();
    });

  // 🔹 Handle notification click / navigation
  const handleNotificationClick = (data: any) => {
    if (!data) return;

    // Navigate to detail screen
    navigation.navigate('AdminNotificationDetail', {
      notificationId: data.notificationId,
    });
  };

  // 🔹 Initialize everything
  useEffect(() => {
    createChannel();
    loadNotifications();

    // Foreground listener
    const unsubscribeForeground = setupForegroundListeners();

    // Background listener - jab app background mein ho aur notification pe tap karo
    const unsubscribeBackground = messaging().onNotificationOpenedApp(remoteMessage => {
      console.log('📩 Background notification opened:', remoteMessage);
      handleNotificationClick(remoteMessage.data);
    });

    // App closed state - jab app completely band ho aur notification se open karo
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log('📩 App opened from quit state:', remoteMessage);
          handleNotificationClick(remoteMessage.data);
        }
      });

    // Notifee foreground event handler
    const unsubscribeNotifee = notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.PRESS) {
        console.log('📩 Notifee notification pressed:', detail);
        handleNotificationClick(detail.notification?.data);
      }
    });

    // Notifee background event handler
    notifee.onBackgroundEvent(async ({ type, detail }) => {
      if (type === EventType.PRESS) {
        console.log('📩 Notifee background notification pressed:', detail);
        // Background events are handled differently
      }
    });

    return () => {
      unsubscribeForeground();
      unsubscribeBackground();
      unsubscribeNotifee();
    };
  }, []);

  // 🔹 Press on notification item in list
  const handlePress = async (item: any) => {
    // Mark as read if unread
    if (!item.read) {
      setNotifications(prev =>
        prev.map(n => (n._id === item._id ? { ...n, read: true } : n))
      );
      if (token) {
        await notificationApi.markRead(item._id, token).catch(() => {});
      }
    }
    // Navigate to detail
    handleNotificationClick({ ...item.data, notificationId: item._id });
  };

  // 🔹 Get icon based on notification type
  const getIcon = (type: string) => {
    switch (type) {
      case 'MAINTENANCE_REQUEST':
        return 'tools';
      case 'ORDER':
      case 'ORDER_UPDATE':
        return 'package-variant';
      case 'SYSTEM':
        return 'alert-circle-outline';
      default:
        return 'bell-outline';
    }
  };

  // 🔹 Render notification item
  const renderItem = ({ item }: any) => {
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
          <MaterialCommunityIcons name={getIcon(item.type)} size={26} color={colors.primary} />
        </View>

        <View style={styles.textWrap}>
          <Text style={[styles.title, { color: colors.text }, !item.read && { fontWeight: '800' }]}>
            {item.title}
          </Text>
          <Text style={[styles.time, { color: colors.textSecondary }]}>
            {createdAt.toLocaleDateString()} • {createdAt.toLocaleTimeString()}
          </Text>
          <Text style={[styles.body, { color: colors.textSecondary }]} numberOfLines={2}>
            {item.body}
          </Text>
        </View>

        {!item.read && <View style={[styles.dot, { backgroundColor: colors.primary }]} />}
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.backgroundLight }]}>
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back-ios" size={22} color={colors.text} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: colors.primary }]}>
          Admin Notifications
        </Text>

        <TouchableOpacity
          onPress={() =>
            notifee.displayNotification({
              title: 'Test Admin Notification 🔔',
              body: 'This is a test notification for admin',
              android: {
                channelId: 'admin_channel',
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
  body: { fontSize: 14, marginTop: 2, lineHeight: 20 },
  time: { fontSize: 12, marginTop: 2, marginBottom: 4 },
  dot: { width: 10, height: 10, borderRadius: 5, alignSelf: 'center' },
  empty: { textAlign: 'center', marginTop: 60, fontSize: 15 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});