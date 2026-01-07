/**
 * Service de gestion des objectifs avec Supabase (fallback localStorage)
 */

import { getGoals, saveGoals } from './storage.js';
import { getCurrentUser } from './auth.js';
import { getWorkoutsByUser } from './workouts.js';
import { getTotalCalories } from './calculations.js';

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

export async function addGoal(goalData) {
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
                            .from('goals')
                            .insert({
                                user_id: currentUser.id,
                                type: goalData.type,
                                target_value: goalData.targetValue,
                                deadline: goalData.deadline || null,
                                description: goalData.description || null
                            })
                            .select()
                            .single();

                        if (error) {
                            console.warn('Erreur Supabase addGoal:', error);
                            // Fallback sur localStorage
                        } else {
                            // Convertir le format Supabase vers le format local
                            const goal = {
                                id: data.id,
                                userId: data.user_id,
                                type: data.type,
                                targetValue: data.target_value,
                                deadline: data.deadline,
                                description: data.description,
                                createdAt: data.created_at
                            };
                            return { success: true, goal };
                        }
                    }
                } catch (supabaseError) {
                    console.warn('Erreur Supabase, fallback sur localStorage:', supabaseError);
                }
            }
        }

        // Fallback localStorage
        const goals = getGoals();
        const newGoal = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            userId: currentUser.id,
            type: goalData.type,
            targetValue: goalData.targetValue,
            deadline: goalData.deadline || null,
            description: goalData.description || null,
            createdAt: new Date().toISOString()
        };

        goals.push(newGoal);
        saveGoals(goals);

        return { success: true, goal: newGoal };
    } catch (error) {
        return { success: false, message: error.message || 'Erreur lors de l\'ajout de l\'objectif' };
    }
}

export async function getGoalsByUser(userId) {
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
                            .from('goals')
                            .select('*')
                            .eq('user_id', userId)
                            .order('created_at', { ascending: false });

                        if (error) {
                            console.warn('Erreur Supabase getGoalsByUser:', error);
                            // Fallback sur localStorage
                        } else {
                            // Convertir le format Supabase vers le format local
                            return data.map(goal => ({
                                id: goal.id,
                                userId: goal.user_id,
                                type: goal.type,
                                targetValue: goal.target_value,
                                deadline: goal.deadline,
                                description: goal.description,
                                createdAt: goal.created_at
                            })).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                        }
                    }
                } catch (supabaseError) {
                    console.warn('Erreur Supabase, fallback sur localStorage:', supabaseError);
                }
            }
        }

        // Fallback localStorage
        const goals = getGoals();
        return goals
            .filter(goal => goal.userId === userId)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } catch (error) {
        console.error('Error fetching goals:', error);
        return [];
    }
}

export async function updateGoal(goalId, goalData) {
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
                        // Vérifier que l'objectif appartient à l'utilisateur
                        const { data: existingGoal, error: checkError } = await supabaseClient
                            .from('goals')
                            .select('*')
                            .eq('id', goalId)
                            .eq('user_id', currentUser.id)
                            .single();

                        if (checkError || !existingGoal) {
                            return { success: false, message: 'Objectif non trouvé ou accès refusé' };
                        }

                        const { data, error } = await supabaseClient
                            .from('goals')
                            .update({
                                type: goalData.type,
                                target_value: goalData.targetValue,
                                deadline: goalData.deadline || null,
                                description: goalData.description || null
                            })
                            .eq('id', goalId)
                            .eq('user_id', currentUser.id)
                            .select()
                            .single();

                        if (error) {
                            console.warn('Erreur Supabase updateGoal:', error);
                            // Fallback sur localStorage
                        } else {
                            // Convertir le format Supabase vers le format local
                            const goal = {
                                id: data.id,
                                userId: data.user_id,
                                type: data.type,
                                targetValue: data.target_value,
                                deadline: data.deadline,
                                description: data.description,
                                createdAt: data.created_at
                            };
                            return { success: true, goal };
                        }
                    }
                } catch (supabaseError) {
                    console.warn('Erreur Supabase, fallback sur localStorage:', supabaseError);
                }
            }
        }

        // Fallback localStorage
        const goals = getGoals();
        const goalIndex = goals.findIndex(g => g.id === goalId);

        if (goalIndex === -1) {
            return { success: false, message: 'Objectif non trouvé' };
        }

        // Vérifier que l'objectif appartient à l'utilisateur
        if (goals[goalIndex].userId !== currentUser.id) {
            return { success: false, message: 'Vous n\'avez pas le droit de modifier cet objectif' };
        }

        goals[goalIndex] = {
            ...goals[goalIndex],
            type: goalData.type,
            targetValue: goalData.targetValue,
            deadline: goalData.deadline || null,
            description: goalData.description || null
        };

        saveGoals(goals);

        return { success: true, goal: goals[goalIndex] };
    } catch (error) {
        return { success: false, message: error.message || 'Erreur lors de la modification' };
    }
}

export async function deleteGoal(goalId) {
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
                            .from('goals')
                            .delete()
                            .eq('id', goalId)
                            .eq('user_id', currentUser.id);

                        if (error) {
                            console.warn('Erreur Supabase deleteGoal:', error);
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
        const goals = getGoals();
        const goalIndex = goals.findIndex(g => g.id === goalId);

        if (goalIndex === -1) {
            return { success: false, message: 'Objectif non trouvé' };
        }

        // Vérifier que l'objectif appartient à l'utilisateur
        if (goals[goalIndex].userId !== currentUser.id) {
            return { success: false, message: 'Vous n\'avez pas le droit de supprimer cet objectif' };
        }

        goals.splice(goalIndex, 1);
        saveGoals(goals);

        return { success: true };
    } catch (error) {
        return { success: false, message: error.message || 'Erreur lors de la suppression' };
    }
}

/**
 * Calcule la progression d'un objectif
 */
export async function calculateGoalProgress(goal, user) {
    const workouts = await getWorkoutsByUser(user.id);
    
    if (goal.type === 'calories') {
        const totalCalories = getTotalCalories(workouts, user);
        const progress = (totalCalories / goal.targetValue) * 100;
        const isAchieved = totalCalories >= goal.targetValue;
        const remaining = Math.max(0, goal.targetValue - totalCalories);
        
        return {
            current: totalCalories,
            target: goal.targetValue,
            progress: Math.min(100, Math.max(0, progress)),
            isAchieved,
            remaining
        };
    } else if (goal.type === 'sessions_per_week') {
        // Compter les séances de la semaine en cours
        const now = new Date();
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
        startOfWeek.setHours(0, 0, 0, 0);
        
        const weekWorkouts = workouts.filter(w => {
            const workoutDate = w.date ? new Date(w.date) : new Date(w.createdAt);
            return workoutDate >= startOfWeek;
        });
        
        const currentSessions = weekWorkouts.length;
        const progress = (currentSessions / goal.targetValue) * 100;
        const isAchieved = currentSessions >= goal.targetValue;
        const remaining = Math.max(0, goal.targetValue - currentSessions);
        
        return {
            current: currentSessions,
            target: goal.targetValue,
            progress: Math.min(100, Math.max(0, progress)),
            isAchieved,
            remaining
        };
    }
    
    return null;
}

/**
 * Récupère les alertes pour les objectifs non respectés
 */
export async function getGoalsAlerts(userId) {
    const user = await getCurrentUser();
    if (!user) return [];
    
    const goals = await getGoalsByUser(userId);
    const alerts = [];
    
    for (const goal of goals) {
        const progress = await calculateGoalProgress(goal, user);
        if (progress && !progress.isAchieved) {
            // Vérifier si on est proche de la date limite
            if (goal.deadline) {
                const deadline = new Date(goal.deadline);
                const now = new Date();
                const daysRemaining = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
                
                if (daysRemaining <= 7 && daysRemaining > 0) {
                    alerts.push({
                        goal,
                        progress,
                        message: `Objectif "${goal.description || goal.type}" : ${progress.remaining} ${goal.type === 'calories' ? 'kcal' : 'séances'} restantes (${daysRemaining} jours)`
                    });
                } else if (daysRemaining <= 0) {
                    alerts.push({
                        goal,
                        progress,
                        message: `Objectif "${goal.description || goal.type}" non atteint (délai dépassé)`
                    });
                }
            } else {
                // Pas de deadline, alerte si progression faible
                if (progress.progress < 50) {
                    alerts.push({
                        goal,
                        progress,
                        message: `Objectif "${goal.description || goal.type}" : ${progress.remaining} ${goal.type === 'calories' ? 'kcal' : 'séances'} restantes`
                    });
                }
            }
        }
    }
    
    return alerts;
}

