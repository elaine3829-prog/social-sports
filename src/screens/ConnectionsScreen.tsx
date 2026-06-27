import React, { useState } from 'react';
import {
  FlatList, Image, KeyboardAvoidingView, Platform, ScrollView,
  StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { useApp as useApp2 } from '../context/AppContext';
import { User, SPORTS, Message } from '../types';

const PURPLE = '#5B4FE8';

function Avatar({ user, size = 48 }: { user: User; size?: number }) {
  const emoji = SPORTS.find(s => s.key === user.activities[0])?.emoji ?? '🏅';
  if (user.photo) return <Image source={{ uri: user.photo }} style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]} />;
  return <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: '#EEE9FF' }]}><Text style={{ fontSize: size * 0.45 }}>{emoji}</Text></View>;
}

// ── User Row ──────────────────────────────────────────────────────────────────
function UserRow({ user, sublabel, onPress }: { user: User; sublabel?: string; onPress?: () => void }) {
  const sports = user.activities.map(a => SPORTS.find(s => s.key === a)?.emoji).join(' ');
  return (
    <TouchableOpacity style={styles.row} onPress={onPress}>
      <Avatar user={user} />
      <View style={styles.rowInfo}>
        <Text style={styles.rowName}>{user.name}</Text>
        <Text style={styles.rowSub}>{sublabel ?? sports}</Text>
      </View>
      {onPress && <Text style={styles.rowArrow}>›</Text>}
    </TouchableOpacity>
  );
}

// ── Chat View ─────────────────────────────────────────────────────────────────
function ChatView({ partner, onBack }: { partner: User; onBack: () => void }) {
  const { currentUser } = useAuth();
  const { conversations, sendMessage } = useApp();
  const msgs: Message[] = conversations[partner.id] ?? [];
  const [text, setText] = useState('');

  const send = () => {
    const t = text.trim();
    if (!t) return;
    sendMessage(partner.id, t);
    setText('');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.chatHeader}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backBtnText}>‹ Back</Text>
        </TouchableOpacity>
        <Avatar user={partner} size={34} />
        <Text style={styles.chatHeaderName}>{partner.name}</Text>
      </View>

      <ScrollView style={styles.msgList} contentContainerStyle={{ padding: 16, gap: 8 }}>
        {msgs.length === 0 && (
          <View style={styles.emptyChat}>
            <Text style={styles.emptyChatEmoji}>💬</Text>
            <Text style={styles.emptyChatText}>Say hello to {partner.name}!</Text>
          </View>
        )}
        {msgs.map(msg => {
          const isMe = msg.fromUserId === currentUser?.id;
          return (
            <View key={msg.id} style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
              <Text style={[styles.bubbleText, isMe && styles.bubbleTextMe]}>{msg.text}</Text>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.chatInput}
          value={text}
          onChangeText={setText}
          placeholder={`Message ${partner.name}…`}
          placeholderTextColor="#bbb"
          onSubmitEditing={send}
          returnKeyType="send"
        />
        <TouchableOpacity style={styles.sendBtn} onPress={send}>
          <Text style={styles.sendBtnText}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// ── Screen ────────────────────────────────────────────────────────────────────
export default function ConnectionsScreen() {
  const { currentUser, allUsers } = useAuth();
  const { getMatches, getRequested, conversations } = useApp();
  const [tab, setTab] = useState<'requested' | 'confirmed'>('confirmed');
  const [chatPartner, setChatPartner] = useState<User | null>(null);

  if (!currentUser) return null;
  if (chatPartner) return <ChatView partner={chatPartner} onBack={() => setChatPartner(null)} />;

  const matches = getMatches();
  const requested = getRequested();

  const list = tab === 'confirmed' ? matches : requested;

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      {/* Tabs */}
      <View style={styles.tabs}>
        {(['confirmed', 'requested'] as const).map(t => (
          <TouchableOpacity key={t} style={[styles.tabBtn, tab === t && styles.tabBtnActive]} onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'confirmed' ? '💚 Confirmed' : '⏳ Requested'}
            </Text>
            {(t === 'confirmed' ? matches : requested).length > 0 && (
              <View style={styles.badge}><Text style={styles.badgeText}>{(t === 'confirmed' ? matches : requested).length}</Text></View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {list.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>{tab === 'confirmed' ? '💚' : '⏳'}</Text>
          <Text style={styles.emptyTitle}>{tab === 'confirmed' ? 'No matches yet' : 'No pending requests'}</Text>
          <Text style={styles.emptySub}>
            {tab === 'confirmed' ? 'Swipe right on the map to connect!' : 'Your sent requests will appear here.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={list}
          keyExtractor={u => u.id}
          contentContainerStyle={{ paddingTop: 8 }}
          renderItem={({ item }) => {
            const lastMsgs = conversations[item.id];
            const lastMsg = lastMsgs?.[lastMsgs.length - 1]?.text;
            return (
              <UserRow
                user={item}
                sublabel={tab === 'confirmed' ? (lastMsg ?? 'Tap to start chatting') : 'Waiting for response…'}
                onPress={tab === 'confirmed' ? () => setChatPartner(item) : undefined}
              />
            );
          }}
          ItemSeparatorComponent={() => <View style={styles.divider} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  tabBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 6 },
  tabBtnActive: { borderBottomWidth: 2.5, borderBottomColor: PURPLE },
  tabText: { fontSize: 14, fontWeight: '600', color: '#9CA3AF' },
  tabTextActive: { color: PURPLE, fontWeight: '800' },
  badge: { backgroundColor: PURPLE, borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },

  row: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14 },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  rowInfo: { flex: 1 },
  rowName: { fontSize: 15, fontWeight: '700', color: '#111' },
  rowSub: { fontSize: 13, color: '#9CA3AF', marginTop: 2 },
  rowArrow: { fontSize: 22, color: '#D1D5DB' },
  divider: { height: 1, backgroundColor: '#F9FAFB', marginHorizontal: 16 },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyEmoji: { fontSize: 52, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: '#111', marginBottom: 8 },
  emptySub: { fontSize: 15, color: '#9CA3AF', textAlign: 'center' },

  // Chat
  chatHeader: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 10, borderBottomWidth: 1, borderBottomColor: '#F3F4F6', backgroundColor: '#fff' },
  backBtn: { marginRight: 4 },
  backBtnText: { color: PURPLE, fontSize: 17, fontWeight: '600' },
  chatHeaderName: { fontSize: 16, fontWeight: '800', color: '#111' },
  msgList: { flex: 1, backgroundColor: '#FAFAFA' },
  emptyChat: { alignItems: 'center', marginTop: 60 },
  emptyChatEmoji: { fontSize: 40, marginBottom: 12 },
  emptyChatText: { color: '#9CA3AF', fontSize: 15 },
  bubble: { maxWidth: '80%', borderRadius: 18, padding: 12 },
  bubbleMe: { alignSelf: 'flex-end', backgroundColor: PURPLE, borderBottomRightRadius: 4 },
  bubbleThem: { alignSelf: 'flex-start', backgroundColor: '#F3F4F6', borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: 15, color: '#111' },
  bubbleTextMe: { color: '#fff' },
  inputRow: { flexDirection: 'row', padding: 12, gap: 8, borderTopWidth: 1, borderTopColor: '#F3F4F6', backgroundColor: '#fff' },
  chatInput: { flex: 1, borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 24, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, color: '#111' },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: PURPLE, alignItems: 'center', justifyContent: 'center' },
  sendBtnText: { color: '#fff', fontSize: 18 },
});
