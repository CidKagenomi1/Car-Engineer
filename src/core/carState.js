/**
 * Car State Manager - Central Reactive State
 * Car Engineer: Character Tuning Foundation
 */

import { DEFAULT_CAR_CONFIG } from './carSchema.js';
import { CharacterEngine } from './characterEngine.js';

class CarState {
    constructor() {
        this.config = JSON.parse(JSON.stringify(DEFAULT_CAR_CONFIG));
        this.character = CharacterEngine.evaluate(this.config);
        this.listeners = new Set();
    }

    /**
     * Dapatkan konfigurasi mobil saat ini (Deep Clone)
     */
    getConfig() {
        return JSON.parse(JSON.stringify(this.config));
    }

    /**
     * Dapatkan analisis karakter saat ini
     */
    getCharacter() {
        return this.character;
    }

    /**
     * Update variabel tuning spesifik dalam kategori
     * @param {string} category - 'chassis' | 'powertrain' | 'drivetrain' | 'suspension' | 'tires' | 'controlSystem'
     * @param {string} key - nama variabel
     * @param {any} value - nilai baru
     */
    setVariable(category, key, value) {
        if (!this.config[category] || !(key in this.config[category])) {
            console.warn(`[CarState] Variabel ${category}.${key} tidak ditemukan.`);
            return;
        }

        this.config[category][key] = value;
        this.recalculate();
    }

    /**
     * Muat konfigurasi mobil baru secara menyeluruh
     * @param {Object} newConfig 
     */
    loadConfig(newConfig) {
        this.config = JSON.parse(JSON.stringify(newConfig));
        this.recalculate();
    }

    /**
     * Hitung ulang karakter mobil dan panggil seluruh subscriber
     */
    recalculate() {
        this.character = CharacterEngine.evaluate(this.config);
        this.notify();
    }

    /**
     * Tambahkan listener untuk perubahan state
     * @param {Function} callback 
     */
    subscribe(callback) {
        this.listeners.add(callback);
        // Langsung panggil sekali saat awal subscribe
        callback(this.config, this.character);
        return () => this.listeners.delete(callback);
    }

    /**
     * Notifikasi semua subscriber
     */
    notify() {
        for (const cb of this.listeners) {
            try {
                cb(this.config, this.character);
            } catch (err) {
                console.error('[CarState] Error in subscriber:', err);
            }
        }
    }
}

// Global Singleton Export
export const carState = new CarState();
