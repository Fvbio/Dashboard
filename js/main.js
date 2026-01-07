/**
 * Point d'entrée principal de l'application
 */

console.log('main.js: Début du chargement...');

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

console.log('main.js: Import des services...');

import { getCurrentUser, logout } from './services/auth.js';

console.log('main.js: Services importés');

let currentView = 'login'; // 'login', 'signup', ou 'dashboard'

/**
 * Initialise l'application
 */
async function init() {
    console.log('Application initialisée');
    
    // TEST: Essayer de charger Supabase
    console.log('=== TEST CHARGEMENT SUPABASE ===');
    console.log('Étape 1: Avant import de supabase.js');
    
    try {
        console.log('Étape 2: Tentative d\'import de supabase.js...');
        const { getSupabase } = await import('./utils/supabase.js');
        console.log('Étape 3: Import de supabase.js réussi');
        
        console.log('Étape 4: Appel de getSupabase()...');
        const startTime = Date.now();
        const client = await getSupabase();
        const loadTime = Date.now() - startTime;
        console.log('Étape 5: getSupabase() terminé en', loadTime, 'ms');
        
        if (client) {
            console.log('✅ Supabase chargé avec succès en', loadTime, 'ms');
            console.log('Client Supabase:', client);
            
            // Tester une requête simple
            try {
                console.log('Étape 6: Test de connexion à la base...');
                const { data, error } = await client.from('profiles').select('count').limit(1);
                if (error) {
                    console.warn('⚠️ Erreur requête test:', error.message);
                } else {
                    console.log('✅ Connexion à Supabase OK');
                }
            } catch (testError) {
                console.warn('⚠️ Erreur lors du test de connexion:', testError);
            }
        } else {
            console.error('❌ Supabase n\'a pas pu être chargé (client est null)');
        }
    } catch (error) {
        console.error('❌ Erreur lors du chargement de Supabase:', error);
        console.error('Stack:', error.stack);
    }
    console.log('=== FIN TEST SUPABASE ===');
    
    // Vérifier si un utilisateur est connecté
    await checkAuthAndRedirect();
}

async function checkAuthAndRedirect() {
    try {
        const currentUser = await getCurrentUser();
        
        if (currentUser) {
            console.log('Utilisateur connecté:', currentUser.email);
            showDashboard();
        } else {
            console.log('Aucun utilisateur connecté');
            showLogin();
        }
    } catch (error) {
        console.error('Erreur lors de la vérification de l\'authentification:', error);
        // En cas d'erreur, afficher le formulaire de connexion
        showLogin();
    }
}

/**
 * Affiche la page de connexion
 */
function showLogin() {
    console.log('showLogin: Affichage du formulaire de connexion');
    currentView = 'login';
    const app = document.getElementById('app');
    
    if (!app) {
        console.error('showLogin: Élément #app non trouvé!');
        return;
    }
    
    app.innerHTML = '<login-form></login-form>';
    console.log('showLogin: login-form ajouté au DOM');
    
    // Attendre un peu pour que le composant soit créé
    setTimeout(() => {
        // Écouter les événements du composant
        const loginForm = app.querySelector('login-form');
        if (loginForm) {
            console.log('showLogin: login-form trouvé, ajout des listeners');
            loginForm.addEventListener('login-success', () => {
                // Recharger la page pour afficher le dashboard
                window.location.reload();
            });
            
            loginForm.addEventListener('switch-to-signup', () => {
                showSignup();
            });
        } else {
            console.error('showLogin: login-form non trouvé après ajout au DOM');
        }
    }, 100);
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
            // Temporairement désactivé pour voir les logs
            // Afficher les logs dans la console avant de recharger
            console.log('✅ Inscription réussie, rechargement dans 3 secondes...');
            setTimeout(() => {
                window.location.reload();
            }, 6000);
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
            <header style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                <h1>Tableau de bord</h1>
                <div>
                    <span style="margin-right: 1rem;">${currentUser?.email || ''}</span>
                    <button id="logout-btn">Déconnexion</button>
                </div>
            </header>
            
            <div id="dashboard-stats-container" style="margin-bottom: 2rem;"></div>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
                <div id="activity-chart-container"></div>
                <div id="calories-chart-container"></div>
                <div id="time-chart-container"></div>
            </div>
            
            <div id="goals-form-container" style="margin-bottom: 2rem;"></div>
            <div id="goals-list-container" style="margin-bottom: 2rem;"></div>
            
            <div id="workout-form-container" style="margin-bottom: 2rem;"></div>
            <div id="workout-list-container"></div>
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
console.log('main.js: État du DOM:', document.readyState);

if (document.readyState === 'loading') {
    console.log('main.js: Attente du DOMContentLoaded...');
    document.addEventListener('DOMContentLoaded', () => {
        console.log('main.js: DOMContentLoaded déclenché');
        init();
    });
} else {
    console.log('main.js: DOM déjà prêt, initialisation immédiate');
    init();
}

