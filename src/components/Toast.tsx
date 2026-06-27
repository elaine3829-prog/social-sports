import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';

export default function Toast() {
  const { toast } = useApp();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    if (toast) {
      Animated.parallel([
        Animated.spring(opacity, { toValue: 1, useNativeDriver: true, tension: 300 }),
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true, tension: 300 }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: -20, duration: 300, useNativeDriver: true }),
      ]).start();
    }
  }, [toast]);

  if (!toast) return null;

  const bg = toast?.type === 'match' ? '#22C55E'
    : toast?.type === 'success' ? '#5B4FE8'
    : toast?.type === 'error' ? '#EF4444'
    : '#374151';

  return (
    <Animated.View style={[styles.container, { opacity, transform: [{ translateY }], backgroundColor: bg }]}>
      {toast?.type === 'match' && toast.matchedUser?.photo && (
        <Image source={{ uri: toast.matchedUser.photo }} style={styles.matchPhoto} />
      )}
      <Text style={styles.text}>{toast?.message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    zIndex: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 12,
    gap: 12,
  },
  matchPhoto: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: '#fff' },
  text: { color: '#fff', fontWeight: '700', fontSize: 14, flex: 1 },
});
