/**
 * Service de calculs (calories, temps, etc.)
 */

import { ACTIVITY_CATEGORIES } from '../utils/constants.js';

/**
 * Calcule les calories brûlées
 * Formule : Calories = MET * poids (kg) * durée (heures)
 */
export function calculateCalories(met, weight, durationHours) {
    if (!met || !weight || !durationHours) return 0;
    return Math.round(met * weight * durationHours);
}

/**
 * Récupère le MET d'une catégorie
 */
export function getMETByCategory(category) {
    const activity = ACTIVITY_CATEGORIES.find(a => a.value === category);
    return activity ? activity.met : 0;
}

/**
 * Calcule les calories totales brûlées
 */
export function getTotalCalories(workouts, user) {
    if (!workouts || !user || !user.weight) return 0;
    
    return workouts.reduce((total, workout) => {
        const met = getMETByCategory(workout.category);
        const durationHours = workout.duration / 60; // Convertir minutes en heures
        return total + calculateCalories(met, user.weight, durationHours);
    }, 0);
}

/**
 * Calcule le temps total d'entraînement (en minutes)
 */
export function getTotalTime(workouts) {
    if (!workouts) return 0;
    return workouts.reduce((total, workout) => total + (workout.duration || 0), 0);
}

/**
 * Calcule les calories par date (pour graphique)
 */
export function getCaloriesByDate(workouts, user) {
    if (!workouts || !user || !user.weight) return [];
    
    const caloriesByDate = {};
    
    workouts.forEach(workout => {
        const date = workout.date ? workout.date.split('T')[0] : new Date(workout.createdAt).toISOString().split('T')[0];
        const met = getMETByCategory(workout.category);
        const durationHours = workout.duration / 60;
        const calories = calculateCalories(met, user.weight, durationHours);
        
        if (caloriesByDate[date]) {
            caloriesByDate[date] += calories;
        } else {
            caloriesByDate[date] = calories;
        }
    });
    
    // Convertir en tableau trié par date
    return Object.entries(caloriesByDate)
        .map(([date, calories]) => ({ date, calories }))
        .sort((a, b) => new Date(a.date) - new Date(b.date));
}

/**
 * Calcule le temps par date (pour graphique)
 */
export function getTimeByDate(workouts) {
    if (!workouts) return [];
    
    const timeByDate = {};
    
    workouts.forEach(workout => {
        const date = workout.date ? workout.date.split('T')[0] : new Date(workout.createdAt).toISOString().split('T')[0];
        const duration = workout.duration || 0;
        
        if (timeByDate[date]) {
            timeByDate[date] += duration;
        } else {
            timeByDate[date] = duration;
        }
    });
    
    // Convertir en tableau trié par date
    return Object.entries(timeByDate)
        .map(([date, time]) => ({ date, time }))
        .sort((a, b) => new Date(a.date) - new Date(b.date));
}

