/**
 * Service de gestion du stockage local
 * Utilise localStorage pour le stockage des données
 */

import { STORAGE_KEYS } from '../utils/constants.js';

/**
 * Récupère une valeur du localStorage
 * @param {string} key - Clé de stockage
 * @returns {any|null} - Valeur stockée ou null
 */
export function getStorage(key) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    } catch (error) {
        console.error(`Erreur lors de la récupération de ${key}:`, error);
        return null;
    }
}

/**
 * Sauvegarde une valeur dans le localStorage
 * @param {string} key - Clé de stockage
 * @param {any} value - Valeur à sauvegarder
 */
export function setStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error(`Erreur lors de la sauvegarde de ${key}:`, error);
    }
}

/**
 * Supprime une valeur du localStorage
 * @param {string} key - Clé de stockage
 */
export function removeStorage(key) {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        console.error(`Erreur lors de la suppression de ${key}:`, error);
    }
}

/**
 * Récupère tous les utilisateurs
 * @returns {Array} - Liste des utilisateurs
 */
export function getUsers() {
    return getStorage(STORAGE_KEYS.USERS) || [];
}

/**
 * Sauvegarde tous les utilisateurs
 * @param {Array} users - Liste des utilisateurs
 */
export function saveUsers(users) {
    setStorage(STORAGE_KEYS.USERS, users);
}

/**
 * Récupère l'utilisateur actuellement connecté
 * @returns {Object|null} - Utilisateur connecté ou null
 */
export function getCurrentUser() {
    return getStorage(STORAGE_KEYS.CURRENT_USER);
}

/**
 * Sauvegarde l'utilisateur actuellement connecté
 * @param {Object} user - Utilisateur à sauvegarder
 */
export function setCurrentUser(user) {
    setStorage(STORAGE_KEYS.CURRENT_USER, user);
}

/**
 * Déconnecte l'utilisateur actuel
 */
export function clearCurrentUser() {
    removeStorage(STORAGE_KEYS.CURRENT_USER);
}

/**
 * Récupère tous les entraînements
 * @returns {Array} - Liste des entraînements
 */
export function getWorkouts() {
    return getStorage(STORAGE_KEYS.WORKOUTS) || [];
}

/**
 * Sauvegarde tous les entraînements
 * @param {Array} workouts - Liste des entraînements
 */
export function saveWorkouts(workouts) {
    setStorage(STORAGE_KEYS.WORKOUTS, workouts);
}

/**
 * Récupère tous les objectifs
 * @returns {Array} - Liste des objectifs
 */
export function getGoals() {
    return getStorage(STORAGE_KEYS.GOALS) || [];
}

/**
 * Sauvegarde tous les objectifs
 * @param {Array} goals - Liste des objectifs
 */
export function saveGoals(goals) {
    setStorage(STORAGE_KEYS.GOALS, goals);
}

