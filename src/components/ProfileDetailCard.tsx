import React, { useRef, useEffect } from 'react';
import {
  Animated, Dimensions, Image, Modal, PanResponder,
  ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { SPORTS } from '../types';

const { width: W, height: H } = Dimensions.get('window');
const SWIPE_THRESHOLD = 100;
const PURPLE = '#5B4FE8';

function AnonBubble({ size = 80 }: { size?: number }) {
  return (
    <View style={[styles.anonBubble, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={{ fontSize: size * 0.45 }}>👤</Text>
    </View>
  );
}

export default function ProfileDetailCard() {
  const { currentUser } = useAuth();
  const { selectedUser, hideProfile, swipeRight, swipeLeft, showToast, mySwipes } = useApp();

  const translateX = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(H)).current;

  useEffect(() => {
    if (selectedUser) {
      translateX.setValue(0);
      Animated.spring(slideUp, { toValue: 0, useNativeDriver: true, tension: 80, friction: 10 }).start();
    }
  }, [selectedUser]);

  const rotate = translateX.interpolate({ inputRange: [-W, 0, W], outputRange: ['-20deg', '0deg', '20deg'] });
  const connectOpacity = translateX.interpolate({ inputRange: [0, SWIPE_THRESHOLD], outputRange: [0, 1], extrapolate: 'clamp' });
  const passOpacity = translateX.interpolate({ inputRange: [-SWIPE_THRESHOLD, 0], outputRange: [1, 0], extrapolate: 'clamp' });

  const animateOut = (dir: 'right' | 'left', cb: () => void) => {
    Animated.parallel([
      Animated.timing(translateX, { toValue: dir === 'right' ? W * 1.5 : -W * 1.5, duration: 280, useNativeDriver: true }),
      Animated.timing(slideUp, { toValue: H, duration: 280, useNativeDriver: true }),
    ]).start(cb);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, g) => translateX.setValue(g.dx),
      onPanResponderRelease: (_, g) => {
        if (g.dx > SWIPE_THRESHOLD) {
          handleConnect();
        } else if (g.dx < -SWIPE_THRESHOLD) {
          handlePass();
        } else {
          Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
        }
      },
    })
  ).current;

  const handleConnect = () => {
    if (!currentUser) return;
    if (!currentUser.emailVerified || !currentUser.phoneVerified) {
      Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
      showToast({ type: 'error', message: 'Verify your email & phone to connect with people.' });
      return;
    }
    if (!selectedUser) return;
    animateOut('right', () => swipeRight(selectedUser));
  };

  const handlePass = () => {
    if (!selectedUser) return;
    animateOut('left', () => swipeLeft(selectedUser));
  };

  const handleClose = () => {
    Animated.timing(slideUp, { toValue: H, duration: 280, useNativeDriver: true }).start(hideProfile);
  };

  if (!selectedUser) return null;

  const alreadySwiped = !!mySwipes[selectedUser.id];

  return (
    <Modal transparent visible={!!selectedUser} animationType="none" onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={handleClose} />

        <Animated.View
          style={[styles.card, { transform: [{ translateY: slideUp }, { translateX }, { rotate }] }]}
          {...panResponder.panHandlers}
        >
          {/* Swipe indicators */}
          <Animated.View style={[styles.stamp, styles.stampConnect, { opacity: connectOpacity }]}>
            <Text style={styles.stampText}>💚 CONNECT</Text>
          </Animated.View>
          <Animated.View style={[styles.stamp, styles.stampPass, { opacity: passOpacity }]}>
            <Text style={styles.stampText}>✕ PASS</Text>
          </Animated.View>

          {/* Photo */}
          <View style={styles.photoContainer}>
            {selectedUser.photo
              ? <Image source={{ uri: selectedUser.photo }} style={styles.photo} />
              : <AnonBubble size={180} />}
            <View style={styles.photoOverlay} />
            <View style={styles.nameOverlay}>
              <Text style={styles.overlayName}>{selectedUser.name}, {selectedUser.age}</Text>
              <Text style={styles.overlayLocation}>📍 {selectedUser.zipCode}</Text>
            </View>
          </View>

          {/* Info */}
          <ScrollView style={styles.info} showsVerticalScrollIndicator={false}>
            <View style={styles.activitiesRow}>
              {selectedUser.activities.map(a => {
                const s = SPORTS.find(sp => sp.key === a);
                return s ? (
                  <View key={a} style={styles.activityChip}>
                    <Text style={styles.activityEmoji}>{s.emoji}</Text>
                    <Text style={styles.activityLabel}>{s.label}</Text>
                  </View>
                ) : null;
              })}
            </View>
            {selectedUser.education && (
              <Text style={styles.infoLine}>🎓 {selectedUser.education}</Text>
            )}
            {selectedUser.worksIn && (
              <Text style={styles.infoLine}>💼 Works in {selectedUser.worksIn}</Text>
            )}
            <Text style={styles.swipeHint}>← swipe to pass  •  swipe to connect →</Text>
          </ScrollView>

          {/* Buttons */}
          {!alreadySwiped ? (
            <View style={styles.actions}>
              <TouchableOpacity style={styles.passBtn} onPress={handlePass}>
                <Text style={styles.passBtnText}>✕</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.connectBtn} onPress={handleConnect}>
                <Text style={styles.connectBtnText}>💚</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.alreadySwiped}>
              <Text style={styles.alreadySwipedText}>
                {mySwipes[selectedUser.id] === 'right' ? '💚 Connection requested' : '✕ Passed'}
              </Text>
            </View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  card: {
    backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28,
    height: H * 0.86, overflow: 'hidden',
  },
  stamp: {
    position: 'absolute', top: 40, zIndex: 10, paddingHorizontal: 18, paddingVertical: 10,
    borderRadius: 12, borderWidth: 3,
  },
  stampConnect: { right: 20, borderColor: '#22C55E', backgroundColor: 'rgba(34,197,94,0.15)' },
  stampPass: { left: 20, borderColor: '#EF4444', backgroundColor: 'rgba(239,68,68,0.15)' },
  stampText: { fontWeight: '900', fontSize: 17, color: '#111' },

  photoContainer: { width: '100%', height: H * 0.42, position: 'relative', backgroundColor: '#f0eeff' },
  photo: { width: '100%', height: '100%', resizeMode: 'cover' },
  photoOverlay: {
    ...StyleSheet.absoluteFillObject,
    background: 'transparent',
    backgroundImage: 'linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.65) 100%)',
  } as any,
  nameOverlay: { position: 'absolute', bottom: 16, left: 20 },
  overlayName: { color: '#fff', fontSize: 26, fontWeight: '800', textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  overlayLocation: { color: 'rgba(255,255,255,0.85)', fontSize: 14, marginTop: 2 },

  anonBubble: { backgroundColor: '#EEE9FF', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: 24 },

  info: { flex: 1, padding: 20 },
  activitiesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  activityChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#F0EEFF', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20,
  },
  activityEmoji: { fontSize: 16 },
  activityLabel: { fontSize: 13, fontWeight: '600', color: PURPLE },
  infoLine: { fontSize: 14, color: '#555', marginBottom: 8 },
  swipeHint: { textAlign: 'center', color: '#bbb', fontSize: 12, marginTop: 8 },

  actions: { flexDirection: 'row', justifyContent: 'center', gap: 40, padding: 20, paddingBottom: 36 },
  passBtn: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: '#FEE2E2',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#EF4444', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  passBtnText: { fontSize: 24 },
  connectBtn: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: '#DCFCE7',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#22C55E', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  connectBtnText: { fontSize: 28 },
  alreadySwiped: { padding: 20, alignItems: 'center' },
  alreadySwipedText: { color: '#888', fontSize: 15, fontWeight: '600' },
});
