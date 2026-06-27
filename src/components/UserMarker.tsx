import React, { useRef, useState } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { Marker } from 'react-native-maps';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { User, SPORTS } from '../types';

const PURPLE = '#5B4FE8';

export default function UserMarker({ user }: { user: User }) {
  const { currentUser } = useAuth();
  const { showProfile, showToast } = useApp();
  const scale = useRef(new Animated.Value(1)).current;
  const [tracks, setTracks] = useState(false);

  const isMe = user.id === currentUser?.id;
  const emoji = SPORTS.find(s => s.key === user.activities[0])?.emoji ?? '🏅';

  const pop = () => {
    setTracks(true);
    Animated.sequence([
      Animated.spring(scale, { toValue: 1.5, useNativeDriver: true, tension: 400, friction: 4 }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 200, friction: 6 }),
    ]).start(() => setTracks(false));
  };

  const handlePress = () => {
    pop();
    if (isMe) return;
    if (!currentUser) {
      showToast({ type: 'info', message: 'Create a profile to connect with people!' });
      return;
    }
    showProfile(user);
  };

  return (
    <Marker
      coordinate={{ latitude: user.latitude, longitude: user.longitude }}
      onPress={handlePress}
      tracksViewChanges={tracks}
    >
      <Animated.View style={[styles.pin, isMe && styles.pinMe, { transform: [{ scale }] }]}>
        {user.photo
          ? <Image source={{ uri: user.photo }} style={[styles.avatar, isMe && styles.avatarMe]} />
          : <View style={[styles.avatarFallback, isMe && styles.avatarMe]}><Text style={styles.emoji}>{isMe ? '😊' : emoji}</Text></View>}
        <View style={[styles.tip, isMe && styles.tipMe]} />
      </Animated.View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  pin: { alignItems: 'center' },
  pinMe: {},
  avatar: { width: 44, height: 44, borderRadius: 22, borderWidth: 3, borderColor: PURPLE },
  avatarMe: { borderColor: '#F59E0B', borderWidth: 3 },
  avatarFallback: { width: 44, height: 44, borderRadius: 22, backgroundColor: PURPLE, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#fff' },
  emoji: { fontSize: 20 },
  tip: { width: 0, height: 0, borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 9, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: PURPLE, marginTop: -1 },
  tipMe: { borderTopColor: '#F59E0B' },
});
