import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  SafeAreaView,
  Dimensions,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

import { useTheme } from '../../../../src/context/ThemeContext';
import { chatbotApi } from '../../../../src/services/api';

const { width } = Dimensions.get('window');

interface Message {
  id: string;
  type: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

export default function SupportScreen() {
  const { colors } = useTheme();

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'assistant',
      text:
        '🌱 Hi! I\'m your Plant Care Assistant.\n\n' +
        '• Plant care tips\n' +
        '• Problem diagnosis\n' +
        '• Treatment recommendations\n' +
        '• General plant questions\n\n' +
        'How can I help you today?',
      timestamp: new Date(),
    },
  ]);

  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const scrollViewRef = useRef<any>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

  const clearChat = () => {
    setMessages([
      {
        id: Date.now().toString(),
        type: 'assistant',
        text: '🌱 Chat cleared! Ask me anything about your plants.',
        timestamp: new Date(),
      },
    ]);
  };

  const sendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userText = inputText.trim();

    setMessages(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        type: 'user',
        text: userText,
        timestamp: new Date(),
      },
    ]);

    setInputText('');
    setIsLoading(true);

    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      const data = await chatbotApi.query(userText);

      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          type: 'assistant',
          text:
            data.reply ||
            '⚠️ I could not understand that. Please try again.',
          timestamp: new Date(),
        },
      ]);
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          type: 'assistant',
          text:
            '❌ Connection issue. Please check internet and try again.',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
      setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    header: {
      height: 70,
      backgroundColor: colors.card,
      alignItems: 'center',
      justifyContent: 'center',
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },

    headerTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.primary,
    },

    headerSubtitle: {
      fontSize: 12,
      color: colors.textSecondary,
    },

    clearButton: {
      position: 'absolute',
      right: 16,
      top: 18,
    },

    chatArea: {
      flex: 1,
      padding: 16,
    },

    row: {
      flexDirection: 'row',
      marginVertical: 8,
    },

    userRow: {
      justifyContent: 'flex-end',
    },

    assistantBubble: {
      backgroundColor: colors.card,
      padding: 14,
      borderRadius: 18,
      borderTopLeftRadius: 4,
      maxWidth: width * 0.75,
      borderWidth: 1,
      borderColor: colors.border,
    },

    userBubble: {
      backgroundColor: colors.primary,
      padding: 14,
      borderRadius: 18,
      borderTopRightRadius: 4,
      maxWidth: width * 0.75,
    },

    assistantText: {
      color: colors.text,
      fontSize: 15,
    },

    userText: {
      color: colors.textLight,
      fontSize: 15,
    },

    time: {
      fontSize: 11,
      color: colors.textSecondary,
      marginTop: 4,
    },

    inputBar: {
      flexDirection: 'row',
      padding: 12,
      backgroundColor: colors.card,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      alignItems: 'center',
    },

    input: {
      flex: 1,
      backgroundColor: colors.inputBackground,
      borderRadius: 24,
      paddingHorizontal: 18,
      paddingVertical: 10,
      color: colors.text,
      borderWidth: 1,
      borderColor: colors.border,
    },

    sendBtn: {
      marginLeft: 10,
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },

    typing: {
      backgroundColor: colors.card,
      padding: 14,
      borderRadius: 18,
      borderTopLeftRadius: 4,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🌱 Plant Assistant</Text>
          <Text style={styles.headerSubtitle}>Botanic Care 360</Text>

          {messages.length > 1 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={clearChat}
            >
              <Icon
                name="delete-outline"
                size={22}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          )}
        </View>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            ref={scrollViewRef}
            style={styles.chatArea}
            onContentSizeChange={() =>
              scrollViewRef.current?.scrollToEnd({ animated: true })
            }
          >
            {messages.map((msg, i) => (
              <View
                key={i}
                style={[
                  styles.row,
                  msg.type === 'user' && styles.userRow,
                ]}
              >
                <View
                  style={
                    msg.type === 'user'
                      ? styles.userBubble
                      : styles.assistantBubble
                  }
                >
                  <Text
                    style={
                      msg.type === 'user'
                        ? styles.userText
                        : styles.assistantText
                    }
                  >
                    {msg.text}
                  </Text>
                  <Text style={styles.time}>
                    {formatTime(msg.timestamp)}
                  </Text>
                </View>
              </View>
            ))}

            {isLoading && (
              <View style={styles.row}>
                <View style={styles.typing}>
                  <ActivityIndicator color={colors.primary} />
                </View>
              </View>
            )}
          </ScrollView>

          <View style={styles.inputBar}>
            <TextInput
              style={styles.input}
              placeholder="Ask about your plant..."
              placeholderTextColor={colors.placeholder}
              value={inputText}
              onChangeText={setInputText}
              multiline
              editable={!isLoading}
            />

            <TouchableOpacity
              style={styles.sendBtn}
              onPress={sendMessage}
              disabled={!inputText.trim() || isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Icon name="send" size={20} color="#fff" />
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Animated.View>
    </SafeAreaView>
  );
}
