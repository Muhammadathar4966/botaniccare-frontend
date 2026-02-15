import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import messaging from '@react-native-firebase/messaging';

import { useAuth } from '../../../context/AuthContext';
import { sellPlantApi, notificationApi } from '../../../../src/services/api';
import { useTheme } from '../../../../src/context/ThemeContext';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.55;
const CARD_HEIGHT = 220;
const SPACING = 16;

export default function UserDashboard({ navigation }: any) {
  const { user, token } = useAuth();     // ✅ CLI auth
  const { colors } = useTheme();         // 🎨 Expo theme

  const [plants, setPlants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<FlatList>(null);

  // 🌿 Fetch plants (CLI logic untouched)
  useEffect(() => {
    (async () => {
      try {
        const res = await sellPlantApi.getAll();
        setPlants(res.plants || []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // 🔔 FCM foreground notifications
  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      Alert.alert(
        remoteMessage.notification?.title || 'Notification',
        remoteMessage.notification?.body || ''
      );
    });

    return unsubscribe;
  }, []);

  // 🔥 Backend dashboard entry notification
  useEffect(() => {
    if (!token) return;
    notificationApi.dashboardEntry(token).catch(() => {});
  }, [token]);

  const renderPlant = ({ item, index }: any) => {
    const inputRange = [
      (index - 1) * CARD_WIDTH,
      index * CARD_WIDTH,
      (index + 1) * CARD_WIDTH,
    ];

    const scale = scrollX.interpolate({
      inputRange,
      outputRange: [0.9, 1, 0.9],
      extrapolate: 'clamp',
    });

    const opacity = scrollX.interpolate({
      inputRange,
      outputRange: [0.6, 1, 0.6],
      extrapolate: 'clamp',
    });

    return (
      <Animated.View
        style={[
          styles.card,
          {
            height: CARD_HEIGHT,
            transform: [{ scale }],
            opacity,
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() =>
            navigation.navigate('PlantDetails', { id: item._id })
          }
        >
          <Image source={{ uri: item.images[0] }} style={styles.image} />

          <Text
            style={[styles.name, { color: colors.text }]}
            numberOfLines={1}
          >
            {item.name}
          </Text>

          <Text style={[styles.price, { color: colors.primary }]}>
            PKR {item.price}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.backgroundLight, paddingTop: 40 },
      ]}
    >
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Botanic Care 360
        </Text>

        <TouchableOpacity
          onPress={() => navigation.navigate('Notifications')}
        >
          <MaterialIcons
            name="notifications-none"
            size={28}
            color={colors.primary}
          />
        </TouchableOpacity>
      </View>

      {/* WELCOME */}
      <Text style={[styles.welcome, { color: colors.textSecondary }]}>
        Welcome back, {user?.name || 'User'} 🌿
      </Text>

      {/* SECTION HEADER */}
      <View style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Featured Plants
        </Text>

        <TouchableOpacity
          onPress={() => navigation.navigate('PlantList')}
        >
          <Text style={[styles.viewAll, { color: colors.primary }]}>
            View All →
          </Text>
        </TouchableOpacity>
      </View>

      {/* CAROUSEL */}
      {loading ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={{ marginTop: 24 }}
        />
      ) : (
        <>
          <Animated.FlatList
            ref={flatListRef}
            data={plants}
            keyExtractor={item => item._id}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={CARD_WIDTH + SPACING / 2}
            decelerationRate="fast"
            contentContainerStyle={{ paddingHorizontal: SPACING }}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { x: scrollX } } }],
              { useNativeDriver: true }
            )}
            renderItem={renderPlant}
            
          />

          {/* PAGINATION DOTS */}
          <View style={styles.dotsContainer}>
            {plants.map((_, i) => {
              const opacity = scrollX.interpolate({
                inputRange: [
                  (i - 1) * CARD_WIDTH,
                  i * CARD_WIDTH,
                  (i + 1) * CARD_WIDTH,
                ],
                outputRange: [0.3, 1, 0.3],
                extrapolate: 'clamp',
              });

              return (
                <Animated.View
                  key={`dot-${i}`}
                  style={[
                    styles.dot,
                    {
                      opacity,
                      backgroundColor: colors.primary,
                    },
                  ]}
                />
              );
            })}
          </View>
        </>
      )}

      {/* FLOATING CHATBOT */}
      <TouchableOpacity
        activeOpacity={0.85}
        style={[
          styles.chatbotButton,
          { backgroundColor: colors.primary, bottom: 150 },
        ]}
        onPress={() => navigation.navigate('Support')}
      >
        <Text style={styles.chatbotEmoji}>🌱</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginBottom: 10,
  },

  title: { fontSize: 26, fontWeight: '800' },

  welcome: {
    fontSize: 18,
    marginHorizontal: 20,
    marginBottom: 14,
  },

  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginBottom: 12,
  },

  sectionTitle: { fontSize: 22, fontWeight: '700' },

  viewAll: { fontSize: 15, fontWeight: '600' },

  card: {
    width: CARD_WIDTH,
    marginRight: SPACING,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    elevation: 4,
  },

  image: {
    height: 140,
    width: '100%',
    borderRadius: 14,
  },

  name: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 8,
  },

  price: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 4,
  },

  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 20,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },

  chatbotButton: {
    position: 'absolute',
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },

  chatbotEmoji: { fontSize: 28 },
});
