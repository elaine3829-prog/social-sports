import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, Image, KeyboardAvoidingView, Platform,
  ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { SPORTS, GENDERS, Sport, Gender, GoogleProfile } from '../types';
import { isNYCZip, getCoords } from '../constants/nycZipCodes';
import { GOOGLE_CONFIG, GOOGLE_CONFIGURED } from '../config/google';

WebBrowser.maybeCompleteAuthSession();

const PURPLE = '#5B4FE8';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.label}>{label}</Text>
      {children}
    </View>
  );
}

function Input(props: React.ComponentProps<typeof TextInput>) {
  return <TextInput style={s.input} placeholderTextColor="#bbb" {...props} />;
}

function GoogleBtn({ onPress, loading }: { onPress: () => void; loading: boolean }) {
  return (
    <TouchableOpacity style={s.googleBtn} onPress={onPress} disabled={loading} activeOpacity={0.75}>
      {loading
        ? <ActivityIndicator color="#374151" />
        : <>
            <Text style={s.googleG}>G</Text>
            <Text style={s.googleBtnText}>Continue with Google</Text>
          </>}
    </TouchableOpacity>
  );
}

// ── Login ─────────────────────────────────────────────────────────────────────
function LoginForm({
  onSwitch,
  onGooglePress,
  googleLoading,
}: {
  onSwitch: () => void;
  onGooglePress: () => void;
  googleLoading: boolean;
}) {
  const { login } = useAuth();
  const { showToast } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const submit = async () => {
    if (!email || !password) { showToast({ type: 'error', message: 'Enter email and password.' }); return; }
    setLoading(true);
    const err = await login(email.trim(), password);
    setLoading(false);
    if (err) showToast({ type: 'error', message: err });
  };

  return (
    <View style={s.form}>
      <GoogleBtn onPress={onGooglePress} loading={googleLoading} />
      <View style={s.divider}><View style={s.dividerLine} /><Text style={s.dividerText}>or</Text><View style={s.dividerLine} /></View>

      <Field label="Email">
        <Input value={email} onChangeText={setEmail} placeholder="you@email.com" keyboardType="email-address" autoCapitalize="none" />
      </Field>
      <Field label="Password">
        <View style={s.pwRow}>
          <TextInput style={[s.input, { flex: 1, borderWidth: 0 }]} value={password} onChangeText={setPassword} placeholder="Password" placeholderTextColor="#bbb" secureTextEntry={!showPw} />
          <TouchableOpacity onPress={() => setShowPw(!showPw)} style={s.pwToggle}>
            <Text style={{ color: PURPLE }}>{showPw ? 'Hide' : 'Show'}</Text>
          </TouchableOpacity>
        </View>
      </Field>
      <TouchableOpacity style={s.primaryBtn} onPress={submit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.primaryBtnText}>Sign In</Text>}
      </TouchableOpacity>
      <TouchableOpacity onPress={onSwitch} style={s.switchRow}>
        <Text style={s.switchText}>No account? <Text style={{ color: PURPLE, fontWeight: '700' }}>Create one →</Text></Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Register ──────────────────────────────────────────────────────────────────
function RegisterForm({
  onSwitch,
  onGooglePress,
  googleLoading,
}: {
  onSwitch: () => void;
  onGooglePress: () => void;
  googleLoading: boolean;
}) {
  const { register } = useAuth();
  const { showToast } = useApp();
  const [loading, setLoading] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [gender, setGender] = useState<Gender>('prefer-not-to-say');
  const [age, setAge] = useState('');
  const [zip, setZip] = useState('');
  const [activities, setActivities] = useState<Sport[]>([]);
  const [education, setEducation] = useState('');
  const [worksIn, setWorksIn] = useState('');

  const pickPhoto = async () => {
    await ImagePicker.requestMediaLibraryPermissionsAsync();
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    if (!r.canceled) setPhoto(r.assets[0].uri);
  };

  const toggleActivity = (sp: Sport) =>
    setActivities(prev => prev.includes(sp) ? prev.filter(x => x !== sp) : [...prev, sp]);

  const submit = async () => {
    if (!name || !email || !phone || !password || !age || !zip) {
      showToast({ type: 'error', message: 'Please fill in all required fields.' }); return;
    }
    if (password !== confirmPw) { showToast({ type: 'error', message: 'Passwords do not match.' }); return; }
    if (activities.length === 0) { showToast({ type: 'error', message: 'Select at least one activity.' }); return; }
    const ageN = parseInt(age);
    if (isNaN(ageN) || ageN < 18 || ageN > 99) { showToast({ type: 'error', message: 'Enter a valid age (18–99).' }); return; }
    if (!isNYCZip(zip)) { showToast({ type: 'error', message: 'Enter a valid NYC zip code.' }); return; }

    const coords = getCoords(zip);
    if (!coords) return;

    setLoading(true);
    const err = await register({
      name, email: email.trim(), phone, password, gender, age: ageN,
      zipCode: zip, activities, photo, education, worksIn,
      latitude: coords.lat, longitude: coords.lng, authProvider: 'local',
    });
    setLoading(false);
    if (err) showToast({ type: 'error', message: err });
  };

  return (
    <View style={s.form}>
      <GoogleBtn onPress={onGooglePress} loading={googleLoading} />
      <View style={s.divider}><View style={s.dividerLine} /><Text style={s.dividerText}>or create with email</Text><View style={s.dividerLine} /></View>

      <TouchableOpacity style={s.photoPicker} onPress={pickPhoto}>
        {photo
          ? <Image source={{ uri: photo }} style={s.photoImg} />
          : <View style={s.photoEmpty}><Text style={{ fontSize: 36 }}>📷</Text><Text style={s.photoHint}>Add photo (optional)</Text></View>}
      </TouchableOpacity>

      <Field label="Full Name *"><Input value={name} onChangeText={setName} placeholder="Your name" /></Field>
      <Field label="Email *"><Input value={email} onChangeText={setEmail} placeholder="you@email.com" keyboardType="email-address" autoCapitalize="none" /></Field>
      <Field label="Phone *"><Input value={phone} onChangeText={setPhone} placeholder="10-digit number" keyboardType="phone-pad" maxLength={10} /></Field>

      <Field label="Password *">
        <View style={s.pwRow}>
          <TextInput style={[s.input, { flex: 1, borderWidth: 0 }]} value={password} onChangeText={setPassword} placeholder="Create password" placeholderTextColor="#bbb" secureTextEntry={!showPw} />
          <TouchableOpacity onPress={() => setShowPw(!showPw)} style={s.pwToggle}><Text style={{ color: PURPLE }}>{showPw ? 'Hide' : 'Show'}</Text></TouchableOpacity>
        </View>
      </Field>
      <Field label="Confirm Password *"><Input value={confirmPw} onChangeText={setConfirmPw} placeholder="Repeat password" secureTextEntry={!showPw} /></Field>

      <Field label="Gender *">
        <View style={s.segmented}>
          {GENDERS.map(g => (
            <TouchableOpacity key={g.key} style={[s.segment, gender === g.key && s.segmentActive]} onPress={() => setGender(g.key)}>
              <Text style={[s.segmentText, gender === g.key && s.segmentTextActive]}>{g.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Field>

      <Field label="Age *"><Input value={age} onChangeText={setAge} placeholder="Your age" keyboardType="numeric" maxLength={2} /></Field>
      <Field label="NYC Zip Code *"><Input value={zip} onChangeText={setZip} placeholder="e.g. 10001" keyboardType="numeric" maxLength={5} /></Field>

      <Field label="Activities *">
        <View style={s.chips}>
          {SPORTS.map(sp => (
            <TouchableOpacity key={sp.key} style={[s.chip, activities.includes(sp.key) && s.chipActive]} onPress={() => toggleActivity(sp.key)}>
              <Text style={s.chipText}>{sp.emoji} {sp.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Field>

      <Field label="Education (optional)"><Input value={education} onChangeText={setEducation} placeholder="e.g. NYU" /></Field>
      <Field label="Works In (optional)"><Input value={worksIn} onChangeText={setWorksIn} placeholder="e.g. Finance" /></Field>

      <TouchableOpacity style={s.primaryBtn} onPress={submit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.primaryBtnText}>📍  Create Profile</Text>}
      </TouchableOpacity>
      <TouchableOpacity onPress={onSwitch} style={s.switchRow}>
        <Text style={s.switchText}>Have an account? <Text style={{ color: PURPLE, fontWeight: '700' }}>Sign in →</Text></Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Complete profile after Google OAuth (new users only) ──────────────────────
function CompleteGoogleProfileForm({ google }: { google: GoogleProfile }) {
  const { register } = useAuth();
  const { showToast } = useApp();
  const [loading, setLoading] = useState(false);
  const [photo, setPhoto] = useState<string | null>(google.photo);
  const [name, setName] = useState(google.name);
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<Gender>('prefer-not-to-say');
  const [age, setAge] = useState('');
  const [zip, setZip] = useState('');
  const [activities, setActivities] = useState<Sport[]>([]);
  const [education, setEducation] = useState('');
  const [worksIn, setWorksIn] = useState('');

  const pickPhoto = async () => {
    await ImagePicker.requestMediaLibraryPermissionsAsync();
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    if (!r.canceled) setPhoto(r.assets[0].uri);
  };

  const toggleActivity = (sp: Sport) =>
    setActivities(prev => prev.includes(sp) ? prev.filter(x => x !== sp) : [...prev, sp]);

  const submit = async () => {
    if (!phone || !age || !zip) {
      showToast({ type: 'error', message: 'Please fill in all required fields.' }); return;
    }
    if (activities.length === 0) {
      showToast({ type: 'error', message: 'Select at least one activity.' }); return;
    }
    const ageN = parseInt(age);
    if (isNaN(ageN) || ageN < 18 || ageN > 99) {
      showToast({ type: 'error', message: 'Enter a valid age (18–99).' }); return;
    }
    if (!isNYCZip(zip)) {
      showToast({ type: 'error', message: 'Enter a valid NYC zip code.' }); return;
    }
    const coords = getCoords(zip);
    if (!coords) return;

    setLoading(true);
    const err = await register({
      name, email: google.email, phone,
      password: `__google__${google.googleId}`,
      gender, age: ageN, zipCode: zip, activities, photo,
      education, worksIn, latitude: coords.lat, longitude: coords.lng,
      googleId: google.googleId, authProvider: 'google',
    });
    setLoading(false);
    if (err) showToast({ type: 'error', message: err });
  };

  return (
    <View style={s.form}>
      <Text style={s.completeHint}>Just a few more details to put you on the map.</Text>

      <TouchableOpacity style={s.photoPicker} onPress={pickPhoto}>
        {photo
          ? <Image source={{ uri: photo }} style={s.photoImg} />
          : <View style={s.photoEmpty}><Text style={{ fontSize: 36 }}>📷</Text><Text style={s.photoHint}>Add photo</Text></View>}
      </TouchableOpacity>

      <Field label="Name *">
        <Input value={name} onChangeText={setName} placeholder="Your name" />
      </Field>

      <Field label="Email">
        <View style={[s.input, { justifyContent: 'center' }]}>
          <Text style={{ color: '#6B7280', fontSize: 15 }}>{google.email}</Text>
        </View>
      </Field>

      <Field label="Phone *">
        <Input value={phone} onChangeText={setPhone} placeholder="10-digit number" keyboardType="phone-pad" maxLength={10} />
      </Field>

      <Field label="Gender *">
        <View style={s.segmented}>
          {GENDERS.map(g => (
            <TouchableOpacity key={g.key} style={[s.segment, gender === g.key && s.segmentActive]} onPress={() => setGender(g.key)}>
              <Text style={[s.segmentText, gender === g.key && s.segmentTextActive]}>{g.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Field>

      <Field label="Age *">
        <Input value={age} onChangeText={setAge} placeholder="Your age" keyboardType="numeric" maxLength={2} />
      </Field>

      <Field label="NYC Zip Code *">
        <Input value={zip} onChangeText={setZip} placeholder="e.g. 10001" keyboardType="numeric" maxLength={5} />
      </Field>

      <Field label="Activities *">
        <View style={s.chips}>
          {SPORTS.map(sp => (
            <TouchableOpacity key={sp.key} style={[s.chip, activities.includes(sp.key) && s.chipActive]} onPress={() => toggleActivity(sp.key)}>
              <Text style={s.chipText}>{sp.emoji} {sp.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Field>

      <Field label="Education (optional)">
        <Input value={education} onChangeText={setEducation} placeholder="e.g. NYU" />
      </Field>
      <Field label="Works In (optional)">
        <Input value={worksIn} onChangeText={setWorksIn} placeholder="e.g. Finance" />
      </Field>

      <TouchableOpacity style={s.primaryBtn} onPress={submit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.primaryBtnText}>📍  Join Social Sports</Text>}
      </TouchableOpacity>
    </View>
  );
}

// ── Screen ────────────────────────────────────────────────────────────────────
export default function AuthScreen() {
  const { loginWithGoogle } = useAuth();
  const { showToast } = useApp();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [pendingGoogle, setPendingGoogle] = useState<GoogleProfile | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [, response, promptAsync] = Google.useAuthRequest({
    webClientId: GOOGLE_CONFIG.webClientId,
    iosClientId: GOOGLE_CONFIG.iosClientId,
    androidClientId: GOOGLE_CONFIG.androidClientId,
  });

  useEffect(() => {
    if (response?.type === 'success' && response.authentication?.accessToken) {
      fetchGoogleProfile(response.authentication.accessToken);
    } else if (response?.type === 'error' || response?.type === 'dismiss') {
      setGoogleLoading(false);
      if (response?.type === 'error') showToast({ type: 'error', message: 'Google sign-in failed.' });
    }
  }, [response]);

  const fetchGoogleProfile = async (accessToken: string) => {
    try {
      const res = await fetch('https://www.googleapis.com/userinfo/v2/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await res.json();
      const profile: GoogleProfile = {
        googleId: data.id,
        email: data.email,
        name: data.name,
        photo: data.picture ?? null,
      };
      const { isNewUser } = await loginWithGoogle(profile);
      if (isNewUser) setPendingGoogle(profile);
    } catch {
      showToast({ type: 'error', message: 'Failed to load your Google profile.' });
    } finally {
      setGoogleLoading(false);
    }
  };

  const onGooglePress = () => {
    if (!GOOGLE_CONFIGURED) {
      showToast({ type: 'info', message: 'Add your Client IDs to src/config/google.ts to enable Google sign-in.' });
      return;
    }
    setGoogleLoading(true);
    promptAsync();
  };

  const topSection = (title: string) => (
    <View style={s.topSection}>
      <View style={s.logoMark}><Text style={s.logoEmoji}>⚡</Text></View>
      <Text style={s.tagline}>{title}</Text>
    </View>
  );

  if (pendingGoogle) {
    return (
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={s.scroll} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
          {topSection(`Welcome,\n${pendingGoogle.name.split(' ')[0]}!`)}
          <CompleteGoogleProfileForm google={pendingGoogle} />
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={s.scroll} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        {topSection('Connect with\nathletes in NYC')}

        <View style={s.tabs}>
          {(['login', 'register'] as const).map(t => (
            <TouchableOpacity key={t} style={[s.tab, tab === t && s.tabActive]} onPress={() => setTab(t)}>
              <Text style={[s.tabText, tab === t && s.tabTextActive]}>{t === 'login' ? 'Sign In' : 'Create Account'}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {tab === 'login'
          ? <LoginForm onSwitch={() => setTab('register')} onGooglePress={onGooglePress} googleLoading={googleLoading} />
          : <RegisterForm onSwitch={() => setTab('login')} onGooglePress={onGooglePress} googleLoading={googleLoading} />}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#fff' },
  content: { paddingBottom: 60 },
  topSection: { paddingTop: 56, paddingBottom: 28, alignItems: 'center', paddingHorizontal: 32 },
  logoMark: {
    width: 68, height: 68, borderRadius: 20, backgroundColor: PURPLE,
    alignItems: 'center', justifyContent: 'center', marginBottom: 22,
    shadowColor: PURPLE, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.28, shadowRadius: 14, elevation: 10,
  },
  logoEmoji: { fontSize: 34 },
  tagline: { fontSize: 28, fontWeight: '900', color: '#111', textAlign: 'center', lineHeight: 36 },
  tabs: { flexDirection: 'row', margin: 20, backgroundColor: '#F3F4F6', borderRadius: 14, padding: 4 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  tabActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  tabText: { fontSize: 14, fontWeight: '600', color: '#9CA3AF' },
  tabTextActive: { color: PURPLE, fontWeight: '800' },
  form: { paddingHorizontal: 20 },
  label: { fontSize: 13, fontWeight: '700', color: '#374151', marginBottom: 6 },
  input: { borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: '#111', backgroundColor: '#FAFAFA' },
  pwRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 12, backgroundColor: '#FAFAFA' },
  pwToggle: { paddingHorizontal: 14 },
  segmented: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  segment: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, borderWidth: 1.5, borderColor: '#E5E7EB', backgroundColor: '#F9FAFB' },
  segmentActive: { backgroundColor: PURPLE, borderColor: PURPLE },
  segmentText: { fontSize: 13, fontWeight: '600', color: '#6B7280' },
  segmentTextActive: { color: '#fff' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, borderWidth: 1.5, borderColor: '#E5E7EB', backgroundColor: '#F9FAFB' },
  chipActive: { backgroundColor: PURPLE, borderColor: PURPLE },
  chipText: { fontSize: 13, fontWeight: '600', color: '#555' },
  primaryBtn: { backgroundColor: PURPLE, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 8, shadowColor: PURPLE, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 10, elevation: 6 },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  googleBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 14, paddingVertical: 14,
    backgroundColor: '#fff',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  googleG: { fontSize: 18, fontWeight: '900', color: '#4285F4' },
  googleBtnText: { fontSize: 15, fontWeight: '700', color: '#374151' },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 16, gap: 10 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  dividerText: { fontSize: 12, color: '#9CA3AF', fontWeight: '600' },
  switchRow: { alignItems: 'center', marginTop: 16 },
  switchText: { color: '#9CA3AF', fontSize: 14 },
  photoPicker: { alignSelf: 'center', marginBottom: 20 },
  photoImg: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: PURPLE },
  photoEmpty: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#F0EEFF', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#C4B8FF', borderStyle: 'dashed' },
  photoHint: { fontSize: 11, color: PURPLE, fontWeight: '600', marginTop: 4 },
  completeHint: { fontSize: 15, color: '#6B7280', textAlign: 'center', marginBottom: 20 },
});
