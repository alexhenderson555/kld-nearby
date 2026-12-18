/**
 * Single, city-wide, anonymous group chat.
 *
 * Deliberately out of scope (do not add): chat rooms / geo-splitting,
 * online-user counts, message editing/deleting, moderation, read receipts.
 * This is an MVP test — keep it simple and working over polished.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import {
  addDoc,
  collection,
  limitToLast,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import ChatNamePrompt from '../components/ChatNamePrompt';
import { auth, db } from '../lib/firebase';
import { COLORS, SPACING } from '../constants/theme';

const DISPLAY_NAME_KEY = '@kld-nearby/chat-display-name';
const CHAT_COLLECTION = 'kaliningrad_chat';
// Cap how much history we pull into the listener — this is a single
// citywide firehose, not paginated, so keep it bounded for an MVP.
const MESSAGE_LIMIT = 200;

type ChatMessage = {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  createdAt: Timestamp | null;
};

export default function ChatScreen() {
  const [uid, setUid] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState<string | null>(null);
  const [nameLoaded, setNameLoaded] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const flatListRef = useRef<FlatList<ChatMessage>>(null);

  // Load the saved display name once on mount.
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(DISPLAY_NAME_KEY)
      .then((value) => {
        if (!cancelled) {
          setDisplayName(value);
        }
      })
      .catch(() => {
        // No saved name yet, or storage unavailable — fall through to the
        // name prompt either way.
      })
      .finally(() => {
        if (!cancelled) {
          setNameLoaded(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Sign in anonymously if we're not already signed in.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUid(user.uid);
      } else {
        signInAnonymously(auth).catch((error) => {
          setAuthError(
            error instanceof Error ? error.message : 'Sign-in failed'
          );
        });
      }
    });
    return unsubscribe;
  }, []);

  // Subscribe to the chat once we have an authenticated user.
  useEffect(() => {
    if (!uid) {
      return;
    }
    const messagesQuery = query(
      collection(db, CHAT_COLLECTION),
      orderBy('createdAt', 'asc'),
      limitToLast(MESSAGE_LIMIT)
    );
    const unsubscribe = onSnapshot(
      messagesQuery,
      (snapshot) => {
        const next: ChatMessage[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            text: typeof data.text === 'string' ? data.text : '',
            senderId: typeof data.senderId === 'string' ? data.senderId : '',
            senderName:
              typeof data.senderName === 'string' && data.senderName
                ? data.senderName
                : 'Anonymous',
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
          };
        });
        setMessages(next);
      },
      (error) => {
        setAuthError(error.message);
      }
    );
    return unsubscribe;
  }, [uid]);

  const handleNameSubmit = (name: string) => {
    setDisplayName(name);
    AsyncStorage.setItem(DISPLAY_NAME_KEY, name).catch(() => {
      // Best-effort — worst case we ask again next launch.
    });
  };

  const handleSend = async () => {
    const text = draft.trim();
    if (!text || !uid || !displayName || sending) {
      return;
    }
    setSending(true);
    setDraft('');
    try {
      await addDoc(collection(db, CHAT_COLLECTION), {
        text,
        senderId: uid,
        senderName: displayName,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Send failed');
      setDraft(text); // put the message back so it isn't lost
    } finally {
      setSending(false);
    }
  };

  const renderItem = ({ item }: { item: ChatMessage }) => {
    const isMine = item.senderId === uid;
    return (
      <View
        style={[
          styles.bubbleRow,
          isMine ? styles.bubbleRowMine : styles.bubbleRowOther,
        ]}
      >
        <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleOther]}>
          {!isMine && <Text style={styles.senderName}>{item.senderName}</Text>}
          <Text style={[styles.messageText, isMine && styles.messageTextMine]}>
            {item.text}
          </Text>
        </View>
      </View>
    );
  };

  const canSend = draft.trim().length > 0 && !!uid && !!displayName && !sending;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ChatNamePrompt
        visible={nameLoaded && !displayName}
        onSubmit={handleNameSubmit}
      />

      {authError && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{authError}</Text>
        </View>
      )}

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: true })
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {uid ? 'No messages yet — say hi!' : 'Connecting…'}
          </Text>
        }
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={draft}
          onChangeText={setDraft}
          placeholder="Message the city…"
          multiline
        />
        <Pressable
          style={[styles.sendButton, !canSend && styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={!canSend}
        >
          <Text style={styles.sendButtonText}>Send</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    padding: SPACING.md,
    flexGrow: 1,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textMuted,
    marginTop: 40,
  },
  bubbleRow: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  bubbleRowMine: {
    justifyContent: 'flex-end',
  },
  bubbleRowOther: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '82%',
    borderRadius: 16,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
  },
  bubbleMine: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderBottomLeftRadius: 4,
  },
  senderName: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 3,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
    color: COLORS.text,
  },
  messageTextMine: {
    color: '#111418',
    fontWeight: '500',
  },
  errorBanner: {
    backgroundColor: COLORS.errorBackground,
    padding: SPACING.sm,
  },
  errorText: {
    color: COLORS.errorText,
    fontSize: 13,
    textAlign: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: SPACING.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    color: COLORS.text,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: SPACING.sm,
    fontSize: 15,
    maxHeight: 100,
    marginRight: SPACING.sm,
  },
  sendButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 10,
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.primaryDisabled,
  },
  sendButtonText: {
    color: '#111418',
    fontWeight: '700',
  },
});
