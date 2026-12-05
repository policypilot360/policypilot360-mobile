import { useState, useEffect, useRef } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { fetchSmsConversation, sendSmsMessage } from '@/lib/api';
import type { SmsConversation, SmsMessage } from '@/types';
import { safeFormat } from '@/lib/utils';

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const [conversation, setConversation] = useState<SmsConversation | null>(null);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const flatListRef = useRef<FlatList>(null);

  const loadConversation = async () => {
    setIsLoading(true);
    try {
      const data = await fetchSmsConversation(id);
      setConversation(data);
    } catch {
      Alert.alert('Error', 'Failed to load conversation.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadConversation();
  }, [id]);

  const handleSend = async () => {
    if (!message.trim()) return;
    setSending(true);
    try {
      await sendSmsMessage(id, message.trim());
      setMessage('');
      await loadConversation();
    } catch (error) {
      Alert.alert('Error', 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  if (isLoading || !conversation) return <LoadingScreen />;

  const messages = conversation.messages || [];

  const renderMessage = ({ item }: { item: SmsMessage }) => {
    const isOutbound = item.direction === 'outbound';
    return (
      <View style={[styles.messageBubbleContainer, isOutbound ? styles.outbound : styles.inbound]}>
        <View
          style={[
            styles.bubble,
            isOutbound
              ? { backgroundColor: colors.primary }
              : { backgroundColor: colors.secondary },
          ]}
        >
          <Text
            variant="body"
            color={isOutbound ? colors.primaryForeground : colors.foreground}
          >
            {item.body}
          </Text>
        </View>
        <Text variant="caption" muted style={styles.time}>
          {safeFormat(item.created_at, 'h:mm a')}
        </Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesContainer}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        inverted={false}
      />

      <View style={[styles.inputBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Type a message..."
          placeholderTextColor={colors.mutedForeground}
          style={[styles.input, { backgroundColor: colors.secondary, color: colors.foreground }]}
          multiline
          maxLength={1600}
        />
        <TouchableOpacity
          onPress={handleSend}
          disabled={!message.trim() || sending}
          style={[styles.sendBtn, { backgroundColor: colors.primary, opacity: message.trim() ? 1 : 0.5 }]}
        >
          <Ionicons name="send" size={18} color={colors.primaryForeground} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  messagesContainer: { padding: Spacing.lg, paddingBottom: Spacing.sm },
  messageBubbleContainer: { marginBottom: Spacing.md, maxWidth: '80%' },
  outbound: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  inbound: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  bubble: { padding: Spacing.md, borderRadius: BorderRadius.xl },
  time: { marginTop: 2, fontSize: 10 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    maxHeight: 100,
    fontSize: 16,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.sm,
  },
});
