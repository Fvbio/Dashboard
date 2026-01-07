/**
 * Service de gestion des entraînements avec Supabase (fallback localStorage)
 */

import { getWorkouts, saveWorkouts } from './storage.js';
import { getCurrentUser } from './auth.js';

// Flag pour activer/désactiver Supabase (utile pour les tests)
const USE_SUPABASE = true;

// Fonction helper pour obtenir le client Supabase (chargement dynamique)
async function getSupabaseClient() {
    if (!USE_SUPABASE) {
        return null;
    }
    
    try {
        // Charger Supabase dynamiquement seulement si nécessaire
        const { getSupabase, supabase } = await import('../utils/supabase.js');
        if (supabase) {
            return supabase;
        }
        return await getSupabase();
    } catch (error) {
        console.warn('Impossible de charger Supabase:', error);
        return null;
    }
}

export async function addWorkout(workoutData) {
    try {
        const currentUser = await getCurrentUser();
        
        if (!currentUser) {
            return { success: false, message: 'Utilisateur non connecté' };
        }

        if (USE_SUPABASE) {
            const supabaseClient = await getSupabaseClient();
            if (supabaseClient) {
                try {
                    // Vérifier qu'il y a une session Supabase active
                    const { data: { session }, error: sessionError } = await supabaseClient.auth.getSession();
                    
                    if (sessionError || !session) {
                        console.warn('Pas de session Supabase active, fallback sur localStorage');
                        // Fallback sur localStorage
                    } else {
                        // Il y a une session, on peut insérer dans Supabase
                        const { data, error } = await supabaseClient
                            .from('workouts')
                            .insert({
                                user_id: currentUser.id,
                                category: workoutData.category,
                                duration: workoutData.duration,
                                date: workoutData.date,
                                comment: workoutData.comment || null
                            })
                            .select()
                            .single();

                        if (error) {
                            console.warn('Erreur Supabase addWorkout:', error);
                            // Fallback sur localStorage
                        } else {
                            // Convertir le format Supabase vers le format local
                            const workout = {
                                id: data.id,
                                userId: data.user_id,
                                category: data.category,
                                duration: data.duration,
                                date: data.date,
                                comment: data.comment,
                                createdAt: data.created_at
                            };
                            return { success: true, workout };
                        }
                    }
                } catch (supabaseError) {
                    console.warn('Erreur Supabase, fallback sur localStorage:', supabaseError);
                }
            }
        }

        // Fallback localStorage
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
        if (USE_SUPABASE) {
            const supabaseClient = await getSupabaseClient();
            if (supabaseClient) {
                try {
                    // Vérifier qu'il y a une session Supabase active
                    const { data: { session }, error: sessionError } = await supabaseClient.auth.getSession();
                    
                    if (sessionError || !session) {
                        console.warn('Pas de session Supabase active, fallback sur localStorage');
                        // Fallback sur localStorage
                    } else {
                        const { data, error } = await supabaseClient
                            .from('workouts')
                            .select('*')
                            .eq('user_id', userId)
                            .order('date', { ascending: false })
                            .order('created_at', { ascending: false });

                        if (error) {
                            console.warn('Erreur Supabase getWorkoutsByUser:', error);
                            // Fallback sur localStorage
                        } else {
                            // Convertir le format Supabase vers le format local
                            return data.map(workout => ({
                                id: workout.id,
                                userId: workout.user_id,
                                category: workout.category,
                                duration: workout.duration,
                                date: workout.date,
                                comment: workout.comment,
                                createdAt: workout.created_at
                            })).sort((a, b) => {
                                const dateA = a.date ? new Date(a.date) : new Date(a.createdAt);
                                const dateB = b.date ? new Date(b.date) : new Date(b.createdAt);
                                return dateB - dateA;
                            });
                        }
                    }
                } catch (supabaseError) {
                    console.warn('Erreur Supabase, fallback sur localStorage:', supabaseError);
                }
            }
        }

        // Fallback localStorage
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

        if (USE_SUPABASE) {
            const supabaseClient = await getSupabaseClient();
            if (supabaseClient) {
                try {
                    // Vérifier qu'il y a une session Supabase active
                    const { data: { session }, error: sessionError } = await supabaseClient.auth.getSession();
                    
                    if (sessionError || !session) {
                        console.warn('Pas de session Supabase active, fallback sur localStorage');
                        // Fallback sur localStorage
                    } else {
                        // Vérifier que l'entraînement appartient à l'utilisateur
                        const { data: existingWorkout, error: checkError } = await supabaseClient
                            .from('workouts')
                            .select('*')
                            .eq('id', workoutId)
                            .eq('user_id', currentUser.id)
                            .single();

                        if (checkError || !existingWorkout) {
                            return { success: false, message: 'Entraînement non trouvé ou accès refusé' };
                        }

                        const { data, error } = await supabaseClient
                            .from('workouts')
                            .update({
                                category: workoutData.category,
                                duration: workoutData.duration,
                                date: workoutData.date,
                                comment: workoutData.comment || null
                            })
                            .eq('id', workoutId)
                            .eq('user_id', currentUser.id)
                            .select()
                            .single();

                        if (error) {
                            console.warn('Erreur Supabase updateWorkout:', error);
                            // Fallback sur localStorage
                        } else {
                            // Convertir le format Supabase vers le format local
                            const workout = {
                                id: data.id,
                                userId: data.user_id,
                                category: data.category,
                                duration: data.duration,
                                date: data.date,
                                comment: data.comment,
                                createdAt: data.created_at
                            };
                            return { success: true, workout };
                        }
                    }
                } catch (supabaseError) {
                    console.warn('Erreur Supabase, fallback sur localStorage:', supabaseError);
                }
            }
        }

        // Fallback localStorage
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

        if (USE_SUPABASE) {
            const supabaseClient = await getSupabaseClient();
            if (supabaseClient) {
                try {
                    // Vérifier qu'il y a une session Supabase active
                    const { data: { session }, error: sessionError } = await supabaseClient.auth.getSession();
                    
                    if (sessionError || !session) {
                        console.warn('Pas de session Supabase active, fallback sur localStorage');
                        // Fallback sur localStorage
                    } else {
                        const { error } = await supabaseClient
                            .from('workouts')
                            .delete()
                            .eq('id', workoutId)
                            .eq('user_id', currentUser.id);

                        if (error) {
                            console.warn('Erreur Supabase deleteWorkout:', error);
                            // Fallback sur localStorage
                        } else {
                            return { success: true };
                        }
                    }
                } catch (supabaseError) {
                    console.warn('Erreur Supabase, fallback sur localStorage:', supabaseError);
                }
            }
        }

        // Fallback localStorage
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

