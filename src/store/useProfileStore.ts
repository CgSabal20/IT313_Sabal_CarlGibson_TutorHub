import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ProfileState = {
  photoUri: string | null;
  setPhotoUri: (uri: string | null) => void;
};

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      photoUri: null,
      setPhotoUri: (uri) => set({ photoUri: uri }),
    }),
    {
      name: 'tutorhub:profile:v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
