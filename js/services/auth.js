/**
 * Service d'authentification avec localStorage
 */

import { getUsers, saveUsers, setCurrentUser, clearCurrentUser, getCurrentUser as getStoredCurrentUser } from './storage.js';

export async function signup(email, password, profile = {}) {
    if (!email || !password) {
        return { success: false, message: 'Email et mot de passe requis' };
    }

    try {
        const users = getUsers();
        const emailLower = email.toLowerCase();

        // Vérifier si l'utilisateur existe déjà
        if (users.find(u => u.email === emailLower)) {
            return { success: false, message: 'Cet email est déjà utilisé' };
        }

        // Créer un nouvel utilisateur
        const newUser = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            email: emailLower,
            password: password, // En production, il faudrait hasher le mot de passe
            weight: profile.weight || null,
            height: profile.height || null,
            age: profile.age || null,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        saveUsers(users);
        setCurrentUser(newUser);

        return { success: true, user: newUser };
    } catch (error) {
        return { success: false, message: error.message || 'Erreur lors de l\'inscription' };
    }
}

export async function login(email, password) {
    if (!email || !password) {
        return { success: false, message: 'Email et mot de passe requis' };
    }

    try {
        const users = getUsers();
        const emailLower = email.toLowerCase();
        const user = users.find(u => u.email === emailLower && u.password === password);

        if (!user) {
            return { success: false, message: 'Email ou mot de passe incorrect' };
        }

        // Créer un objet utilisateur sans le mot de passe
        const { password: _, ...userWithoutPassword } = user;
        setCurrentUser(userWithoutPassword);

        return { success: true, user: userWithoutPassword };
    } catch (error) {
        return { success: false, message: error.message || 'Erreur lors de la connexion' };
    }
}

export async function logout() {
    clearCurrentUser();
}

export async function getCurrentUser() {
    return getStoredCurrentUser();
}

