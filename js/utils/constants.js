/**
 * Constantes de l'application
 */

// Coefficients MET (Metabolic Equivalent of Task)
// Représente le nombre de calories brûlées par kilogramme de poids par heure
export const MET_VALUES = {
    MUSCULATION: 5,
    CARDIO: 10,
    YOGA: 3,
    NATATION: 8
};

// Catégories d'activités disponibles
export const ACTIVITY_CATEGORIES = [
    { value: 'musculation', label: 'Musculation', met: MET_VALUES.MUSCULATION },
    { value: 'cardio', label: 'Cardio', met: MET_VALUES.CARDIO },
    { value: 'yoga', label: 'Yoga', met: MET_VALUES.YOGA },
    { value: 'natation', label: 'Natation', met: MET_VALUES.NATATION }
];

// Types d'objectifs
export const GOAL_TYPES = {
    CALORIES: 'calories',
    SESSIONS_PER_WEEK: 'sessions_per_week'
};

// Clés localStorage
export const STORAGE_KEYS = {
    USERS: 'fitness_users',
    CURRENT_USER: 'fitness_current_user',
    WORKOUTS: 'fitness_workouts',
    GOALS: 'fitness_goals'
};

