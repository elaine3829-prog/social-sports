import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView from 'react-native-maps';
import { useAuth } from '../context/AuthContext';
import UserMarker from '../components/UserMarker';

const NYC = { latitude: 40.7128, longitude: -74.006, latitudeDelta: 0.28, longitudeDelta: 0.28 };
const PURPLE = '#5B4FE8';

export default function MapScreen() {
  const { allUsers } = useAuth();

  return (
    <View style={styles.container}>
      <MapView style={styles.map} initialRegion={NYC}>
        {allUsers.map(u => <UserMarker key={u.id} user={u} />)}
      </MapView>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{allUsers.length} athletes in NYC</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  badge: {
    position: 'absolute', top: 12, alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)', paddingHorizontal: 16,
    paddingVertical: 8, borderRadius: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 4,
  },
  badgeText: { fontSize: 13, fontWeight: '700', color: PURPLE },
});
