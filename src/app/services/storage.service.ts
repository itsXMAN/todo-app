import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { Capacitor } from '@capacitor/core';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private isNativePlatform: boolean;

  constructor() {
    // Detect if running on native platform (iOS/Android) or web
    this.isNativePlatform = Capacitor.isNativePlatform();
    console.log(`Storage Service initialized - Platform: ${this.isNativePlatform ? 'Native (iOS/Android)' : 'Web'}`);
  }

  /**
   * Get a value from storage
   * @param key The key to retrieve
   * @returns Promise resolving to the value or null if not found
   */
  async get(key: string): Promise<string | null> {
    if (this.isNativePlatform) {
      // Use Capacitor Preferences for iOS/Android
      const { value } = await Preferences.get({ key });
      return value;
    } else {
      // Use localStorage for web
      return localStorage.getItem(key);
    }
  }

  /**
   * Set a value in storage
   * @param key The key to store
   * @param value The value to store
   */
  async set(key: string, value: string): Promise<void> {
    if (this.isNativePlatform) {
      // Use Capacitor Preferences for iOS/Android
      await Preferences.set({ key, value });
    } else {
      // Use localStorage for web
      localStorage.setItem(key, value);
    }
  }

  /**
   * Remove a value from storage
   * @param key The key to remove
   */
  async remove(key: string): Promise<void> {
    if (this.isNativePlatform) {
      // Use Capacitor Preferences for iOS/Android
      await Preferences.remove({ key });
    } else {
      // Use localStorage for web
      localStorage.removeItem(key);
    }
  }

  /**
   * Clear all storage
   */
  async clear(): Promise<void> {
    if (this.isNativePlatform) {
      // Use Capacitor Preferences for iOS/Android
      await Preferences.clear();
    } else {
      // Use localStorage for web
      localStorage.clear();
    }
  }
}
