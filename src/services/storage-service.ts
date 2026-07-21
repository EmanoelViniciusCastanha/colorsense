import AsyncStorage from '@react-native-async-storage/async-storage'
import type { StateStorage } from 'zustand/middleware'

export const storageService: StateStorage = {
  async getItem(key) {
    try {
      return await AsyncStorage.getItem(key)
    } catch {
      return null
    }
  },
  async setItem(key, value) {
    try {
      await AsyncStorage.setItem(key, value)
    } catch {}
  },
  async removeItem(key) {
    try {
      await AsyncStorage.removeItem(key)
    } catch {}
  },
}
