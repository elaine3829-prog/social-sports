import React, { useState } from 'react';
import { Image, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { AppProvider, useApp } from './src/context/AppContext';
import AuthScreen from './src/screens/AuthScreen';
import MapScreen from './src/screens/MapScreen';
import ConnectionsScreen from './src/screens/ConnectionsScreen';
import ProfileDetailCard from './src/components/ProfileDetailCard';
import SidePanel from './src/components/SidePanel';
import Toast from './src/components/Toast';

const PURPLE = '#5B4FE8';

// ── Floating avatar (Waze-style, over the map) ────────────────────────────────
function FloatingAvatar({ onPress }: { onPress: () => void }) {
  const { currentUser } = useAuth();
  const { getMatches } = useApp();
  const matchCount = getMatches().length;

  return (
    <View style={styles.floatingAvatarWrap} pointerEvents="box-none">
      <TouchableOpacity onPress={onPress} style={styles.floatingAvatarBtn} activeOpacity={0.85}>
        {currentUser?.photo
          ? <Image source={{ uri: currentUser.photo }} style={styles.floatingAvatarImg} />
          : <View style={styles.floatingAvatarEmpty}><Text style={{ fontSize: 20 }}>👤</Text></View>}
        {matchCount > 0 && (
          <View style={styles.matchDot}><Text style={styles.matchDotText}>{matchCount}</Text></View>
        )}
      </TouchableOpacity>
    </View>
  );
}

// ── Bottom Tab Bar ─────────────────────────────────────────────────────────────
function BottomTabBar({ active, onChange }: { active: 'map' | 'connections'; onChange: (t: 'map' | 'connections') => void }) {
  const { getMatches, getRequested } = useApp();
  const notifCount = getMatches().length + getRequested().length;

  return (
    <View style={styles.tabBar}>
      {(['map', 'connections'] as const).map(tab => (
        <TouchableOpacity key={tab} style={styles.tabBtn} onPress={() => onChange(tab)}>
          <Text style={[styles.tabIcon, active === tab && styles.tabIconActive]}>
            {tab === 'map' ? '🗺️' : '💬'}
          </Text>
          <Text style={[styles.tabLabel, active === tab && styles.tabLabelActive]}>
            {tab === 'map' ? 'Map' : 'Connections'}
          </Text>
          {tab === 'connections' && notifCount > 0 && (
            <View style={styles.notifBadge}><Text style={styles.notifBadgeText}>{notifCount}</Text></View>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ── Main App (authenticated) ───────────────────────────────────────────────────
function MainApp() {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'map' | 'connections'>('map');
  const [panelOpen, setPanelOpen] = useState(false);

  if (!currentUser) return <AuthScreen />;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Content fills all space, avatar floats over it */}
      <View style={styles.content}>
        {activeTab === 'map' ? <MapScreen /> : <ConnectionsScreen />}
        <FloatingAvatar onPress={() => setPanelOpen(true)} />
      </View>
      <BottomTabBar active={activeTab} onChange={setActiveTab} />

      {/* Overlays */}
      <ProfileDetailCard />
      <SidePanel visible={panelOpen} onClose={() => setPanelOpen(false)} />
      <Toast />
    </SafeAreaView>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
function RootNavigator() {
  const { currentUser, loading } = useAuth();
  if (loading) return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
      <View style={{ width: 64, height: 64, borderRadius: 18, backgroundColor: PURPLE, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 30 }}>⚡</Text>
      </View>
    </View>
  );
  if (!currentUser) return (
    <SafeAreaView style={styles.safe}>
      <AuthScreen />
      {/* Toast still works on auth screen */}
      <Toast />
    </SafeAreaView>
  );
  return <MainApp />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <RootNavigator />
      </AppProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  content: { flex: 1, position: 'relative' },

  // Floating avatar (Waze-style)
  floatingAvatarWrap: { position: 'absolute', top: 14, right: 16, zIndex: 100 },
  floatingAvatarBtn: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: '#fff',
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.18, shadowRadius: 10, elevation: 8,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  floatingAvatarImg: { width: 46, height: 46, borderRadius: 23 },
  floatingAvatarEmpty: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#F0EEFF', alignItems: 'center', justifyContent: 'center' },
  matchDot: { position: 'absolute', top: -2, right: -2, width: 16, height: 16, borderRadius: 8, backgroundColor: '#22C55E', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#fff' },
  matchDotText: { color: '#fff', fontSize: 9, fontWeight: '800' },

  // Bottom tab bar (Tinder-style)
  tabBar: {
    flexDirection: 'row', backgroundColor: '#fff', paddingBottom: 6,
    shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 12,
  },
  tabBtn: { flex: 1, alignItems: 'center', paddingVertical: 12, position: 'relative' },
  tabIcon: { fontSize: 24, opacity: 0.28 },
  tabIconActive: { opacity: 1 },
  tabLabel: { fontSize: 11, fontWeight: '700', color: '#C4C4CC', marginTop: 3, letterSpacing: 0.2 },
  tabLabelActive: { color: PURPLE },
  notifBadge: { position: 'absolute', top: 8, right: 22, width: 16, height: 16, borderRadius: 8, backgroundColor: '#EF4444', alignItems: 'center', justifyContent: 'center' },
  notifBadgeText: { color: '#fff', fontSize: 9, fontWeight: '800' },
});
