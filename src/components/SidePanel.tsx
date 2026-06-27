import React, { useRef, useEffect, useState } from 'react';
import {
  Animated, Dimensions, Image, KeyboardAvoidingView, Modal, Platform,
  ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { SPORTS, GENDERS, Sport } from '../types';

const { width: W } = Dimensions.get('window');
const PANEL_W = Math.min(W * 0.85, 360);
const PURPLE = '#5B4FE8';

interface Props { visible: boolean; onClose: () => void; }

export default function SidePanel({ visible, onClose }: Props) {
  const { currentUser, logout, updateProfile, verifyEmail, verifyPhone } = useAuth();
  const { showToast } = useApp();
  const slideX = useRef(new Animated.Value(PANEL_W)).current;

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [education, setEducation] = useState('');
  const [worksIn, setWorksIn] = useState('');
  const [activities, setActivities] = useState<Sport[]>([]);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setEducation(currentUser.education ?? '');
      setWorksIn(currentUser.worksIn ?? '');
      setActivities(currentUser.activities);
    }
  }, [currentUser]);

  useEffect(() => {
    Animated.spring(slideX, {
      toValue: visible ? 0 : PANEL_W,
      useNativeDriver: true,
      tension: 120,
      friction: 14,
    }).start();
  }, [visible]);

  const pickPhoto = async () => {
    await ImagePicker.requestMediaLibraryPermissionsAsync();
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [1, 1], quality: 0.7,
    });
    if (!result.canceled) await updateProfile({ photo: result.assets[0].uri });
  };

  const saveEdits = async () => {
    await updateProfile({ name, education, worksIn, activities });
    setEditing(false);
    showToast({ type: 'success', message: 'Profile updated!' });
  };

  const toggleActivity = (s: Sport) =>
    setActivities(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);

  const handleVerifyEmail = async () => {
    if (currentUser?.emailVerified) return;
    Alert.alert('Verify Email', `A verification link was sent to ${currentUser?.email}.\n\n(Demo: tap OK to verify)`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'OK — Verify Now', onPress: async () => { await verifyEmail(); showToast({ type: 'success', message: 'Email verified! ✓' }); } },
    ]);
  };

  const handleVerifyPhone = async () => {
    if (currentUser?.phoneVerified) return;
    Alert.alert('Verify Phone', `A code was sent to ${currentUser?.phone}.\n\n(Demo: tap OK to verify)`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'OK — Verify Now', onPress: async () => { await verifyPhone(); showToast({ type: 'success', message: 'Phone verified! ✓' }); } },
    ]);
  };

  if (!currentUser) return null;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} />
        <Animated.View style={[styles.panel, { transform: [{ translateX: slideX }] }]}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {/* Header */}
              <View style={styles.header}>
                <TouchableOpacity onPress={pickPhoto}>
                  {currentUser.photo
                    ? <Image source={{ uri: currentUser.photo }} style={styles.avatar} />
                    : <View style={[styles.avatar, styles.anonAvatar]}><Text style={{ fontSize: 28 }}>👤</Text></View>}
                  <View style={styles.editPhotoBtn}><Text style={{ color: '#fff', fontSize: 12 }}>📷</Text></View>
                </TouchableOpacity>
                <Text style={styles.headerName}>{currentUser.name}</Text>
                <Text style={styles.headerEmail}>{currentUser.email}</Text>
              </View>

              {/* Verification */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Verification</Text>
                <TouchableOpacity style={[styles.verifyRow, currentUser.emailVerified && styles.verified]} onPress={handleVerifyEmail}>
                  <Text style={styles.verifyText}>{currentUser.emailVerified ? '✓ Email verified' : '✉️ Verify email'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.verifyRow, currentUser.phoneVerified && styles.verified]} onPress={handleVerifyPhone}>
                  <Text style={styles.verifyText}>{currentUser.phoneVerified ? '✓ Phone verified' : '📱 Verify phone'}</Text>
                </TouchableOpacity>
              </View>

              {/* Settings */}
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Settings</Text>
                  <TouchableOpacity onPress={() => editing ? saveEdits() : setEditing(true)}>
                    <Text style={styles.editBtn}>{editing ? 'Save' : 'Edit'}</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.fieldLabel}>Name</Text>
                <TextInput style={[styles.input, !editing && styles.inputDisabled]} value={name} onChangeText={setName} editable={editing} />
                <Text style={styles.fieldLabel}>Education</Text>
                <TextInput style={[styles.input, !editing && styles.inputDisabled]} value={education} onChangeText={setEducation} editable={editing} placeholder="e.g. NYU" placeholderTextColor="#ccc" />
                <Text style={styles.fieldLabel}>Works In</Text>
                <TextInput style={[styles.input, !editing && styles.inputDisabled]} value={worksIn} onChangeText={setWorksIn} editable={editing} placeholder="e.g. Finance" placeholderTextColor="#ccc" />
                {editing && (
                  <>
                    <Text style={styles.fieldLabel}>Activities</Text>
                    <View style={styles.chips}>
                      {SPORTS.map(s => (
                        <TouchableOpacity key={s.key} style={[styles.chip, activities.includes(s.key) && styles.chipActive]} onPress={() => toggleActivity(s.key)}>
                          <Text style={styles.chipText}>{s.emoji} {s.label}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </>
                )}
              </View>

              {/* Logout */}
              <TouchableOpacity style={styles.logoutBtn} onPress={() => { onClose(); logout(); }}>
                <Text style={styles.logoutText}>Log Out</Text>
              </TouchableOpacity>
            </ScrollView>
          </KeyboardAvoidingView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end' },
  panel: { width: PANEL_W, backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: -4, height: 0 }, shadowOpacity: 0.15, shadowRadius: 16, elevation: 16 },
  header: { backgroundColor: PURPLE, padding: 24, paddingTop: 56, alignItems: 'center' },
  avatar: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)' },
  anonAvatar: { backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  editPhotoBtn: { position: 'absolute', bottom: 0, right: 0, width: 24, height: 24, borderRadius: 12, backgroundColor: PURPLE, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  headerName: { color: '#fff', fontSize: 18, fontWeight: '800', marginTop: 10 },
  headerEmail: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 2 },
  section: { padding: 20, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12 },
  verifyRow: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 10, backgroundColor: '#FEF3C7', marginBottom: 8 },
  verified: { backgroundColor: '#DCFCE7' },
  verifyText: { fontSize: 14, fontWeight: '600', color: '#374151' },
  editBtn: { color: PURPLE, fontWeight: '700', fontSize: 15 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: '#9CA3AF', marginBottom: 4, marginTop: 10 },
  input: { borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 10, padding: 10, fontSize: 14, color: '#111' },
  inputDisabled: { backgroundColor: '#F9FAFB', borderColor: 'transparent' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: '#E5E7EB', backgroundColor: '#F9FAFB' },
  chipActive: { backgroundColor: PURPLE, borderColor: PURPLE },
  chipText: { fontSize: 13, fontWeight: '600', color: '#555' },
  logoutBtn: { margin: 20, padding: 16, borderRadius: 14, backgroundColor: '#FEE2E2', alignItems: 'center' },
  logoutText: { color: '#EF4444', fontWeight: '800', fontSize: 15 },
});
