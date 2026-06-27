import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { SPORTS, User } from '../types';

const NYC: [number, number] = [40.7128, -74.006];
const PURPLE = '#5B4FE8';
const GOLD = '#F59E0B';

function makeIcon(user: User, isMe: boolean) {
  const emoji = SPORTS.find(s => s.key === user.activities[0])?.emoji ?? '🏅';
  const border = isMe ? GOLD : PURPLE;
  const img = user.photo
    ? `<img src="${user.photo}" style="width:44px;height:44px;border-radius:50%;border:3px solid ${border};object-fit:cover;display:block;" />`
    : `<div style="width:44px;height:44px;border-radius:50%;background:${border};display:flex;align-items:center;justify-content:center;font-size:22px;border:3px solid #fff;">${emoji}</div>`;
  return L.divIcon({
    className: '',
    html: `<div style="display:flex;flex-direction:column;align-items:center;">
      ${img}
      <div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:9px solid ${border};margin-top:-1px;"></div>
    </div>`,
    iconSize: [44, 54], iconAnchor: [22, 54], popupAnchor: [0, -54],
  });
}

export default function MapScreen() {
  const { allUsers, currentUser } = useAuth();
  const { showProfile, showToast } = useApp();

  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);
    return () => { document.head.removeChild(link); };
  }, []);

  return (
    <View style={styles.container}>
      <MapContainer center={NYC} zoom={11} style={{ width: '100%', height: '100%' }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
        {allUsers.map(user => {
          const isMe = user.id === currentUser?.id;
          return (
            <Marker key={user.id} position={[user.latitude, user.longitude]} icon={makeIcon(user, isMe)}>
              {!isMe && (
                <Popup>
                  <div style={{ textAlign: 'center', padding: 8, minWidth: 160 }}>
                    {user.photo
                      ? <img src={user.photo} style={{ width: 72, height: 72, borderRadius: '50%', border: `3px solid ${PURPLE}`, margin: '0 auto 8px', display: 'block' }} />
                      : <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#F0EEFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, margin: '0 auto 8px' }}>👤</div>}
                    <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 2 }}>{user.name}</div>
                    <div style={{ color: '#888', fontSize: 13, marginBottom: 6 }}>{user.age} · {user.zipCode}</div>
                    <div style={{ fontSize: 20, marginBottom: 10, letterSpacing: 3 }}>
                      {user.activities.map(a => SPORTS.find(s => s.key === a)?.emoji).join('')}
                    </div>
                    <button
                      onClick={() => {
                        if (!currentUser) { showToast({ type: 'info', message: 'Create a profile to connect!' }); return; }
                        showProfile(user);
                      }}
                      style={{ background: PURPLE, color: '#fff', border: 'none', padding: '8px 16px', borderRadius: 20, cursor: 'pointer', fontWeight: 700, fontSize: 13 }}
                    >
                      View Profile →
                    </button>
                  </div>
                </Popup>
              )}
            </Marker>
          );
        })}
      </MapContainer>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{allUsers.length} athletes in NYC</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  badge: {
    position: 'absolute', top: 12, alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)', paddingHorizontal: 16,
    paddingVertical: 8, borderRadius: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 6,
  },
  badgeText: { fontSize: 13, fontWeight: '700', color: PURPLE },
});
