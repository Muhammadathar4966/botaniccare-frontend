/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

// ================================================
// 🔥 BACKGROUND NOTIFICATION HANDLER (React Native Firebase + Notifee)
// Place this BEFORE AppRegistry.registerComponent
// ================================================
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';

// Background/Quit state notification handling
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('📩 Background notification received:', remoteMessage);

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
  });
});

// Create default channel immediately (background notifications ke liye)
notifee.createChannel({
  id: 'default',
  name: 'Default Notifications',
  sound: 'default',
  importance: AndroidImportance.HIGH,
  vibration: true,
  vibrationPattern: [300, 500],
});
// ================================================

// ✅ Normal App registration
AppRegistry.registerComponent(appName, () => App);
