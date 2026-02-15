import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '../../../context/AuthContext'; // adjust path if needed
import { useTheme } from '../../../../src/context/ThemeContext'; // your theme context
import { ThemeName } from '../../../../src/theme/colors';

export default function SettingsScreen({ navigation }: any) {
  const { user, logout } = useAuth();
  const { colors, themeName, setTheme } = useTheme();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            navigation.replace('Login'); // or use router.replace if using expo-router
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Title */}
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>

        {/* Profile Card */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Image
            source={{
              uri:
                'https://ui-avatars.com/api/?name=' +
                (user?.name || 'User') +
                '&background=' +
                colors.primary.replace('#', '') +
                '&color=fff',
            }}
            style={[
              styles.avatar,
              { borderColor: colors.border, borderWidth: 2 },
            ]}
          />
          <Text style={[styles.name, { color: colors.text }]}>
            {user?.name || 'User'}
          </Text>
          <Text style={[styles.email, { color: colors.textSecondary }]}>
            {user?.email || 'No email'}
          </Text>
          <Text style={[styles.role, { color: colors.primary }]}>
            {user?.role || 'User'}
          </Text>
        </View>

        {/* Theme Selection */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            App Theme
          </Text>

          {(['green', 'blue', 'purple', 'classicGreen'] as ThemeName[]).map(
            (t) => (
              <TouchableOpacity
                key={t}
                style={styles.themeOption}
                onPress={() => setTheme(t)}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.themeDot,
                    {
                      backgroundColor: themeName === t ? colors.primary : '#CCC',
                    },
                  ]}
                />
                <Text style={[styles.themeLabel, { color: colors.text }]}>
                  {t.charAt(0).toUpperCase() + t.slice(1)} Theme
                </Text>

                {themeName === t && (
                  <MaterialCommunityIcons
                    name="check-circle"
                    size={24}
                    color={colors.primary}
                  />
                )}
              </TouchableOpacity>
            )
          )}
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: colors.danger }]}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <MaterialCommunityIcons name="logout" size={22} color={colors.textLight} />
          <Text style={[styles.logoutText, { color: colors.textLight }]}>
            Logout
          </Text>
        </TouchableOpacity>

        {/* Bottom spacing */}
        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 24,
  },
  card: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignSelf: 'center',
    marginBottom: 16,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 6,
  },
  role: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  themeDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 14,
  },
  themeLabel: {
    fontSize: 16,
    flex: 1,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 12,
  },
  logoutText: {
    fontSize: 17,
    fontWeight: '700',
    marginLeft: 10,
  },
});