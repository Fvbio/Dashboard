/**
 * Point d'entrée principal de l'application
 */

// Importer les composants d'authentification
import './components/auth/login-form.js';
import './components/auth/signup-form.js';

// Importer les composants d'entraînements
import './components/workout/workout-form.js';
import './components/workout/workout-list.js';

// Importer les composants du dashboard
import './components/dashboard/dashboard-stats.js';
import './components/dashboard/activity-chart.js';
import './components/dashboard/calories-chart.js';
import './components/dashboard/time-chart.js';

// Importer les composants d'objectifs
import './components/goals/goal-form.js';
import './components/goals/goals-list.js';

import { getCurrentUser, logout } from './services/auth.js';

let currentView = 'login'; // 'login', 'signup', ou 'dashboard'

/**
 * Initialise l'application
 */
async function init() {
    // Vérifier si un utilisateur est connecté
    await checkAuthAndRedirect();
}

async function checkAuthAndRedirect() {
    try {
        const currentUser = await getCurrentUser();
        
        if (currentUser) {
            showDashboard();
        } else {
            showLogin();
        }
    } catch (error) {
        // En cas d'erreur, afficher le formulaire de connexion
        showLogin();
    }
}

/**
 * Affiche la page de connexion
 */
function showLogin() {
    currentView = 'login';
    const app = document.getElementById('app');
    app.innerHTML = '<login-form></login-form>';
    
    // Écouter les événements du composant
    const loginForm = app.querySelector('login-form');
    if (loginForm) {
        loginForm.addEventListener('login-success', () => {
            // Recharger la page pour afficher le dashboard
            window.location.reload();
        });
        
        loginForm.addEventListener('switch-to-signup', () => {
            showSignup();
        });
    }
}

/**
 * Affiche la page d'inscription
 */
function showSignup() {
    currentView = 'signup';
    const app = document.getElementById('app');
    app.innerHTML = '<signup-form></signup-form>';
    
    // Écouter les événements du composant
    const signupForm = app.querySelector('signup-form');
    if (signupForm) {
        signupForm.addEventListener('signup-success', () => {
            // Recharger la page pour afficher le dashboard
            window.location.reload();
        });
        
        signupForm.addEventListener('switch-to-login', () => {
            showLogin();
        });
    }
}

/**
 * Affiche le tableau de bord
 */
async function showDashboard() {
    currentView = 'dashboard';
    const app = document.getElementById('app');
    const currentUser = await getCurrentUser();
    
    app.innerHTML = `
        <div class="container">
            <header class="dashboard-header">
                <div>
                    <h1>Tableau de bord</h1>
                    <p class="user-email">${currentUser?.email || ''}</p>
                </div>
                <button id="logout-btn" class="logout-button">Déconnexion</button>
            </header>
            
            <section class="dashboard-section">
                <h2>Statistiques</h2>
                <div id="dashboard-stats-container"></div>
            </section>
            
            <section class="dashboard-section">
                <h2>Graphiques</h2>
                <div class="charts-grid">
                    <div id="activity-chart-container"></div>
                    <div id="calories-chart-container"></div>
                    <div id="time-chart-container"></div>
                </div>
            </section>
            
            <section class="dashboard-section">
                <h2>Objectifs</h2>
                <div class="goals-layout">
                    <div id="goals-form-container"></div>
                    <div id="goals-list-container"></div>
                </div>
            </section>
            
            <section class="dashboard-section">
                <h2>Entraînements</h2>
                <div class="workouts-layout">
                    <div id="workout-form-container"></div>
                    <div id="workout-list-container"></div>
                </div>
            </section>
        </div>
    `;
    
    // Gérer la déconnexion
    const logoutBtn = app.querySelector('#logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            logout();
            window.location.reload();
        });
    }
    
    // Initialiser les composants du dashboard
    setupDashboardComponents();
    setupGoalsComponents();
    setupWorkoutComponents();
}

function setupDashboardComponents() {
    // Statistiques
    const statsContainer = document.getElementById('dashboard-stats-container');
    const dashboardStats = document.createElement('dashboard-stats');
    statsContainer.appendChild(dashboardStats);
    
    // Graphiques
    const activityChartContainer = document.getElementById('activity-chart-container');
    const activityChart = document.createElement('activity-chart');
    activityChartContainer.appendChild(activityChart);
    
    const caloriesChartContainer = document.getElementById('calories-chart-container');
    const caloriesChart = document.createElement('calories-chart');
    caloriesChartContainer.appendChild(caloriesChart);
    
    const timeChartContainer = document.getElementById('time-chart-container');
    const timeChart = document.createElement('time-chart');
    timeChartContainer.appendChild(timeChart);
    
    // Stocker les références pour les rafraîchir
    window.dashboardComponents = {
        stats: dashboardStats,
        activityChart: activityChart,
        caloriesChart: caloriesChart,
        timeChart: timeChart
    };
}

function setupGoalsComponents() {
    const formContainer = document.getElementById('goals-form-container');
    const listContainer = document.getElementById('goals-list-container');
    
    // Créer le formulaire
    const goalForm = document.createElement('goal-form');
    formContainer.appendChild(goalForm);
    
    // Créer la liste
    const goalsList = document.createElement('goals-list');
    listContainer.appendChild(goalsList);
    
    // Écouter les événements
    goalForm.addEventListener('goal-saved', () => {
        goalsList.refresh();
        goalForm.setGoal(null); // Réinitialiser le formulaire
    });
    
    goalForm.addEventListener('cancel-edit', () => {
        goalForm.setGoal(null);
    });
    
    goalsList.addEventListener('edit-goal', (e) => {
        goalForm.setGoal(e.detail.goal);
        goalForm.scrollIntoView({ behavior: 'smooth' });
    });
    
    goalsList.addEventListener('goal-deleted', () => {
        goalForm.setGoal(null); // Réinitialiser le formulaire si on était en mode édition
    });
}

function setupWorkoutComponents() {
    const formContainer = document.getElementById('workout-form-container');
    const listContainer = document.getElementById('workout-list-container');
    
    // Créer le formulaire
    const workoutForm = document.createElement('workout-form');
    formContainer.appendChild(workoutForm);
    
    // Créer la liste
    const workoutList = document.createElement('workout-list');
    listContainer.appendChild(workoutList);
    
    // Écouter les événements
    workoutForm.addEventListener('workout-saved', async () => {
        await workoutList.refresh();
        workoutForm.setWorkout(null); // Réinitialiser le formulaire
        // Rafraîchir les graphiques, statistiques et objectifs
        await refreshDashboard();
        await refreshGoals();
    });
    
    workoutForm.addEventListener('cancel-edit', () => {
        workoutForm.setWorkout(null);
    });
    
    workoutList.addEventListener('edit-workout', (e) => {
        workoutForm.setWorkout(e.detail.workout);
        workoutForm.scrollIntoView({ behavior: 'smooth' });
    });
    
    workoutList.addEventListener('workout-deleted', async () => {
        workoutForm.setWorkout(null); // Réinitialiser le formulaire si on était en mode édition
        // Rafraîchir les graphiques, statistiques et objectifs
        await refreshDashboard();
        await refreshGoals();
    });
    
    workoutList.addEventListener('filter-changed', () => {
        // Les graphiques ne changent pas avec le filtre, mais on peut les laisser tels quels
    });
}

async function refreshDashboard() {
    if (window.dashboardComponents) {
        if (window.dashboardComponents.stats) {
            await window.dashboardComponents.stats.refresh();
        }
        if (window.dashboardComponents.activityChart) {
            await window.dashboardComponents.activityChart.refresh();
        }
        if (window.dashboardComponents.caloriesChart) {
            await window.dashboardComponents.caloriesChart.refresh();
        }
        if (window.dashboardComponents.timeChart) {
            await window.dashboardComponents.timeChart.refresh();
        }
    }
}

async function refreshGoals() {
    const goalsList = document.querySelector('goals-list');
    if (goalsList) {
        await goalsList.refresh();
    }
}

// Initialiser l'application quand le DOM est prêt
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

