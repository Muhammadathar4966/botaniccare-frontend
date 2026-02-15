// 🔔 NotificationDetailScreen.tsx (User) - FINAL FIXED WITH DETAILED SENSOR INFO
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

export default function NotificationDetailScreen({ route, navigation }: any) {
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
    try {
      if (!token) return;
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
    try {
      if (!token) return;
      await notificationApi.markRead(notificationId, token);
    } catch (err) {
      console.log('Mark as read error:', err);
    }
  };

  const navigateToRelated = () => {
    if (!notification) return;

    const { type, data } = notification;

    switch (type) {
      case 'ORDER':
      case 'ORDER_UPDATE':
        navigation.navigate('UserTabs', { screen: 'Orders' });
        break;
      
      case 'PLANT':
      case 'SYSTEM':
        return;
      
      case 'DISEASE_DETECTION':
        if (data?.plantId) {
          navigation.navigate('PlantDetails', { id: data.plantId });
        }
        break;
      
      case 'MAINTENANCE_RESPONSE':
        navigation.navigate('UserTabs', { screen: 'Maintenance' });
        break;
      
      default:
        break;
    }
  };

  const getActionButtonText = () => {
    if (!notification?.type) return null;

    const { type, data } = notification;

    switch (type) {
      case 'ORDER':
      case 'ORDER_UPDATE':
        return 'View My Orders';
      case 'PLANT':
      case 'SYSTEM':
      case 'DISEASE_DETECTION':
        return data?.plantId ? 'View Plant Details' : null;
      case 'MAINTENANCE_RESPONSE':
        return 'View Maintenance';
      default:
        return null;
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'ORDER':
      case 'ORDER_UPDATE':
        return 'shopping-bag';
      case 'PLANT':
        return 'local-florist';
      case 'SYSTEM':
        return 'sensors';
      case 'LOGIN':
      case 'REGISTRATION':
        return 'account-circle';
      case 'DEVICE_ASSIGNED':
        return 'devices';
      case 'DISEASE_DETECTION':
        return 'bug-report';
      case 'MAINTENANCE_RESPONSE':
        return 'build';
      default:
        return 'notifications';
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
  const { type, data } = notification;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.backgroundLight }]}
      contentContainerStyle={{ padding: 20 }}
    >
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {/* Header with Icon */}
        <View style={styles.cardHeader}>
          <MaterialIcons
            name={getNotificationIcon(type)}
            size={32}
            color={colors.primary}
          />
          <View style={styles.headerText}>
            <Text style={[styles.typeLabel, { color: colors.textSecondary }]}>
              {type?.replace('_', ' ')}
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

        {/* Type-specific detailed information */}
        {type === 'SYSTEM' && data ? (
          <>
            {/* Sensor Alert Card */}
            <View style={[styles.alertCard, { 
              backgroundColor: data.status === 'TOO_LOW' ? '#FFF3E0' : '#FFEBEE',
              borderColor: data.status === 'TOO_LOW' ? '#FF9800' : '#F44336'
            }]}>
              <View style={styles.alertHeader}>
                <MaterialIcons 
                  name={data.status === 'TOO_LOW' ? 'arrow-downward' : 'arrow-upward'} 
                  size={24} 
                  color={data.status === 'TOO_LOW' ? '#FF9800' : '#F44336'} 
                />
                <Text style={[styles.alertTitle, { 
                  color: data.status === 'TOO_LOW' ? '#E65100' : '#C62828'
                }]}>
                  {data.sensorLabel || data.sensorType} {data.status === 'TOO_LOW' ? 'Too Low' : 'Too High'}
                </Text>
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>📊 Sensor Reading:</Text>

            {/* Plant Info */}
            {data.plantName && (
              <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
                <MaterialIcons name="local-florist" size={18} color={colors.textSecondary} />
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Plant:</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{data.plantName}</Text>
              </View>
            )}

            {/* Plant Type */}
            {data.plantType && (
              <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
                <MaterialIcons name="category" size={18} color={colors.textSecondary} />
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Plant Type:</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{data.plantType}</Text>
              </View>
            )}

            {/* Sensor Type */}
            <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
              <MaterialIcons name="sensors" size={18} color={colors.textSecondary} />
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Sensor:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {data.sensorLabel || data.sensorType}
              </Text>
            </View>

            {/* Current Value - HIGHLIGHTED */}
            <View style={[styles.infoRow, { 
              backgroundColor: colors.primary + '15',
              borderLeftWidth: 3,
              borderLeftColor: colors.danger || '#F44336'
            }]}>
              <MaterialIcons name="thermostat" size={18} color={colors.danger || '#F44336'} />
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Current Value:</Text>
              <Text style={[styles.infoValue, { 
                color: colors.danger || '#F44336',
                fontWeight: '800',
                fontSize: 16
              }]}>
                {data.value}{data.unit}
              </Text>
            </View>

            {/* Ideal Range - HIGHLIGHTED */}
            {data.range?.ideal && (
              <View style={[styles.infoRow, { 
                backgroundColor: colors.success ? colors.success + '15' : '#E8F5E9',
                borderLeftWidth: 3,
                borderLeftColor: colors.success || '#4CAF50'
              }]}>
                <MaterialIcons name="check-circle" size={18} color={colors.success || '#4CAF50'} />
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Ideal Range:</Text>
                <Text style={[styles.infoValue, { 
                  color: colors.success || '#4CAF50',
                  fontWeight: '700',
                  fontSize: 16
                }]}>
                  {data.range.ideal.min}-{data.range.ideal.max}{data.unit}
                </Text>
              </View>
            )}

            {/* Safe Limits */}
            {data.range && (
              <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
                <MaterialIcons name="security" size={18} color={colors.textSecondary} />
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Safe Limits:</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>
                  {data.range.min}-{data.range.max}{data.unit}
                </Text>
              </View>
            )}

            {/* Status Badge */}
            <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
              <MaterialIcons name="info" size={18} color={colors.textSecondary} />
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Status:</Text>
              <View style={[styles.statusBadge, { 
                backgroundColor: data.status === 'TOO_LOW' ? '#FF9800' : '#F44336'
              }]}>
                <Text style={styles.statusText}>
                  {data.status === 'TOO_LOW' ? '📉 TOO LOW' : '📈 TOO HIGH'}
                </Text>
              </View>
            </View>

            {/* Action Steps */}
            {data.suggestion && (
              <>
                <View style={[styles.divider, { backgroundColor: colors.border, marginTop: 20 }]} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  🎯 Recommended Actions:
                </Text>
                <View style={[styles.suggestionBox, { 
                  backgroundColor: colors.primary + '15', 
                  borderColor: colors.primary 
                }]}>
                  <MaterialIcons name="lightbulb" size={24} color={colors.primary} />
                  <Text style={[styles.suggestionText, { color: colors.text }]}>
                    {data.suggestion}
                  </Text>
                </View>
              </>
            )}
          </>
        ) : (
          <>
            {/* Body for non-SYSTEM notifications */}
            <Text style={[styles.body, { color: colors.text }]}>
              {notification.body}
            </Text>
          </>
        )}

        {/* Other notification types remain unchanged */}
        {type === 'ORDER_UPDATE' && data && (
          <>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Order Details:</Text>

            {data.plantName && (
              <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
                <MaterialIcons name="local-florist" size={18} color={colors.textSecondary} />
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Plant:</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{data.plantName}</Text>
              </View>
            )}

            {data.previousStatus && (
              <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
                <MaterialIcons name="history" size={18} color={colors.textSecondary} />
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Previous Status:</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{data.previousStatus}</Text>
              </View>
            )}

            {data.status && (
              <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
                <MaterialIcons name="update" size={18} color={colors.primary} />
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Current Status:</Text>
                <Text style={[styles.infoValue, { color: colors.primary, fontWeight: '700' }]}>
                  {data.status}
                </Text>
              </View>
            )}

            {data.orderId && (
              <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
                <MaterialIcons name="confirmation-number" size={18} color={colors.textSecondary} />
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Order ID:</Text>
                <Text style={[styles.infoValue, { color: colors.text }]} numberOfLines={1}>
                  {data.orderId}
                </Text>
              </View>
            )}
          </>
        )}

        {type === 'ORDER' && data && (
          <>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Order Information:</Text>

            {data.orderId && (
              <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
                <MaterialIcons name="confirmation-number" size={18} color={colors.textSecondary} />
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Order ID:</Text>
                <Text style={[styles.infoValue, { color: colors.text }]} numberOfLines={1}>
                  {data.orderId}
                </Text>
              </View>
            )}
          </>
        )}

        {type === 'DISEASE_DETECTION' && data && (
          <>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Disease Information:</Text>

            {data.diseaseName && (
              <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
                <MaterialIcons name="bug-report" size={18} color={colors.danger || '#F44336'} />
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Disease:</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{data.diseaseName}</Text>
              </View>
            )}

            {data.confidence && (
              <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
                <MaterialIcons name="analytics" size={18} color={colors.textSecondary} />
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Confidence:</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{data.confidence}%</Text>
              </View>
            )}

            {data.plantName && (
              <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
                <MaterialIcons name="local-florist" size={18} color={colors.textSecondary} />
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Affected Plant:</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{data.plantName}</Text>
              </View>
            )}

            {data.suggestion && (
              <View style={[styles.suggestionBox, { backgroundColor: colors.primary + '15', borderColor: colors.primary }]}>
                <MaterialIcons name="lightbulb" size={20} color={colors.primary} />
                <Text style={[styles.suggestionText, { color: colors.primary }]}>
                  {data.suggestion}
                </Text>
              </View>
            )}
          </>
        )}

        {type === 'MAINTENANCE_RESPONSE' && data && (
          <>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Maintenance Update:</Text>

            {data.status && (
              <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
                <MaterialIcons name="info" size={18} color={colors.textSecondary} />
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Status:</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{data.status}</Text>
              </View>
            )}

            {data.response && (
              <>
                <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 12 }]}>
                  Admin Response:
                </Text>
                <View style={[styles.responseBox, { backgroundColor: colors.backgroundLight }]}>
                  <Text style={[styles.responseText, { color: colors.text }]}>
                    "{data.response}"
                  </Text>
                </View>
              </>
            )}
          </>
        )}

        {type === 'DEVICE_ASSIGNED' && data && (
          <>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Device Information:</Text>

            {data.deviceId && (
              <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
                <MaterialIcons name="devices" size={18} color={colors.textSecondary} />
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Device ID:</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{data.deviceId}</Text>
              </View>
            )}

            {data.plantName && (
              <View style={[styles.infoRow, { backgroundColor: colors.backgroundLight }]}>
                <MaterialIcons name="local-florist" size={18} color={colors.textSecondary} />
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Plant:</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{data.plantName}</Text>
              </View>
            )}
          </>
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
  alertCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 2,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginLeft: 12,
  },
  divider: {
    height: 1,
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    maxWidth: '50%',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  suggestionBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: 12,
    marginTop: 12,
    borderWidth: 1.5,
  },
  suggestionText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 12,
    flex: 1,
    lineHeight: 22,
  },
  responseBox: {
    padding: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  responseText: {
    fontSize: 14,
    lineHeight: 22,
    fontStyle: 'italic',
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