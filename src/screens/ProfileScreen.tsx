import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  Alert,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useProfileStore } from '../store/useProfileStore';
import { deviceService } from '../services/device';
import { PrimaryButton } from '../components/PrimaryButton';

export const ProfileScreen: React.FC = () => {
  const { user, signOut } = useAuth();
  const photoUri = useProfileStore((state) => state.photoUri);
  const setPhotoUri = useProfileStore((state) => state.setPhotoUri);

  const handleChooseFromLibrary = async () => {
    const uri = await deviceService.pickImageFromLibrary();
    if (uri) {
      setPhotoUri(uri);
    }
  };

  const handleTakePhoto = async () => {
    const uri = await deviceService.takePhotoWithCamera();
    if (uri) {
      setPhotoUri(uri);
    }
  };

  const handleSignOut = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out of TutorHub?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          try {
            await signOut();
          } catch (err: any) {
            Alert.alert('Sign Out Error', err.message);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        {/* Avatar Section */}
        <View style={styles.avatarContainer}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitial}>
                {user?.email ? user.email.charAt(0).toUpperCase() : 'T'}
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.userEmail}>{user?.email || 'Student User'}</Text>

        {/* Photo Actions (F13) */}
        <View style={styles.buttonGroup}>
          <PrimaryButton
            title="Choose Photo"
            onPress={handleChooseFromLibrary}
            variant="secondary"
            style={styles.actionBtn}
          />
          <PrimaryButton
            title="Take Photo"
            onPress={handleTakePhoto}
            variant="secondary"
            style={styles.actionBtn}
          />
        </View>

        <View style={styles.divider} />

        {/* Sign Out Button (F16) */}
        <PrimaryButton
          title="Log Out"
          onPress={handleSignOut}
          variant="danger"
          style={styles.signOutBtn}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  content: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#1E3A8A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  userEmail: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 20,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  actionBtn: {
    flex: 1,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 16,
  },
  signOutBtn: {
    width: '100%',
  },
});
