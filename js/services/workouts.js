/**
 * Service de gestion des entraînements avec localStorage
 */

import { getWorkouts, saveWorkouts } from './storage.js';
import { getCurrentUser } from './auth.js';

export async function addWorkout(workoutData) {
    try {
        const currentUser = await getCurrentUser();
        
        if (!currentUser) {
            return { success: false, message: 'Utilisateur non connecté' };
        }

        const workouts = getWorkouts();
        const newWorkout = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            userId: currentUser.id,
            category: workoutData.category,
            duration: workoutData.duration,
            date: workoutData.date,
            comment: workoutData.comment || null,
            createdAt: new Date().toISOString()
        };

        workouts.push(newWorkout);
        saveWorkouts(workouts);

        return { success: true, workout: newWorkout };
    } catch (error) {
        return { success: false, message: error.message || 'Erreur lors de l\'ajout de l\'entraînement' };
    }
}

export async function getWorkoutsByUser(userId) {
    try {
        const workouts = getWorkouts();
        return workouts
            .filter(workout => workout.userId === userId)
            .sort((a, b) => {
                const dateA = a.date ? new Date(a.date) : new Date(a.createdAt);
                const dateB = b.date ? new Date(b.date) : new Date(b.createdAt);
                return dateB - dateA;
            });
    } catch (error) {
        console.error('Error fetching workouts:', error);
        return [];
    }
}

export async function updateWorkout(workoutId, workoutData) {
    try {
        const currentUser = await getCurrentUser();
        
        if (!currentUser) {
            return { success: false, message: 'Utilisateur non connecté' };
        }

        const workouts = getWorkouts();
        const workoutIndex = workouts.findIndex(w => w.id === workoutId);

        if (workoutIndex === -1) {
            return { success: false, message: 'Entraînement non trouvé' };
        }

        // Vérifier que l'entraînement appartient à l'utilisateur
        if (workouts[workoutIndex].userId !== currentUser.id) {
            return { success: false, message: 'Vous n\'avez pas le droit de modifier cet entraînement' };
        }

        workouts[workoutIndex] = {
            ...workouts[workoutIndex],
            category: workoutData.category,
            duration: workoutData.duration,
            date: workoutData.date,
            comment: workoutData.comment || null
        };

        saveWorkouts(workouts);

        return { success: true, workout: workouts[workoutIndex] };
    } catch (error) {
        return { success: false, message: error.message || 'Erreur lors de la modification' };
    }
}

export async function deleteWorkout(workoutId) {
    try {
        const currentUser = await getCurrentUser();
        
        if (!currentUser) {
            return { success: false, message: 'Utilisateur non connecté' };
        }

        const workouts = getWorkouts();
        const workoutIndex = workouts.findIndex(w => w.id === workoutId);

        if (workoutIndex === -1) {
            return { success: false, message: 'Entraînement non trouvé' };
        }

        // Vérifier que l'entraînement appartient à l'utilisateur
        if (workouts[workoutIndex].userId !== currentUser.id) {
            return { success: false, message: 'Vous n\'avez pas le droit de supprimer cet entraînement' };
        }

        workouts.splice(workoutIndex, 1);
        saveWorkouts(workouts);

        return { success: true };
    } catch (error) {
        return { success: false, message: error.message || 'Erreur lors de la suppression' };
    }
}

export async function getWorkoutsByCategory(userId, category) {
    const workouts = await getWorkoutsByUser(userId);
    if (!category) return workouts;
    return workouts.filter(w => w.category === category);
}

