/**
 * Liste des entraînements
 */

import { getWorkoutsByUser, deleteWorkout } from '../../services/workouts.js';
import { getCurrentUser } from '../../services/auth.js';
import { getMETByCategory, calculateCalories } from '../../services/calculations.js';
import { ACTIVITY_CATEGORIES } from '../../utils/constants.js';

class WorkoutList extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.allWorkouts = []; // Tous les entraînements (non filtrés)
        this.workouts = []; // Entraînements filtrés à afficher
        this.filterCategory = null;
    }

    connectedCallback() {
        this.loadWorkouts();
    }

    async loadWorkouts() {
        const user = await getCurrentUser();
        if (!user) {
            this.allWorkouts = [];
            this.workouts = [];
            this.render();
            return;
        }

        // Récupérer tous les entraînements
        this.allWorkouts = await getWorkoutsByUser(user.id);
        
        // Trier par date (plus récent en premier)
        this.allWorkouts.sort((a, b) => {
            const dateA = a.date ? new Date(a.date) : new Date(a.createdAt);
            const dateB = b.date ? new Date(b.date) : new Date(b.createdAt);
            return dateB - dateA;
        });

        // Appliquer le filtre
        this.applyFilter();
        
        this.render();
    }

    applyFilter() {
        if (this.filterCategory) {
            this.workouts = this.allWorkouts.filter(w => w.category === this.filterCategory);
        } else {
            // Si pas de filtre, afficher tous les entraînements
            this.workouts = [...this.allWorkouts];
        }
    }

    render() {
        const categoriesOptions = ACTIVITY_CATEGORIES.map(cat => 
            `<option value="${cat.value}">${cat.label}</option>`
        ).join('');

        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                }
                .header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 1rem;
                }
                select {
                    padding: 0.5rem;
                    border: 1px solid #e2e8f0;
                    border-radius: 0.5rem;
                    font-size: 1rem;
                }
                .workout-item {
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 0.5rem;
                    padding: 1rem;
                    margin-bottom: 0.5rem;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .workout-info {
                    flex: 1;
                }
                .workout-title {
                    font-weight: 600;
                    margin-bottom: 0.25rem;
                }
                .workout-details {
                    font-size: 0.875rem;
                    color: #64748b;
                }
                .workout-actions {
                    display: flex;
                    gap: 0.5rem;
                }
                button {
                    padding: 0.25rem 0.75rem;
                    border: none;
                    border-radius: 0.5rem;
                    font-size: 0.875rem;
                    cursor: pointer;
                }
                button.edit {
                    background: #3b82f6;
                    color: white;
                }
                button.delete {
                    background: #ef4444;
                    color: white;
                }
                button:hover {
                    opacity: 0.9;
                }
            </style>
            <div class="header">
                <h3>Historique des entraînements</h3>
                <select id="filter-category">
                    <option value="">Toutes les catégories</option>
                    ${categoriesOptions}
                </select>
            </div>
            <div id="workouts-container">
                <!-- Les entraînements seront chargés ici -->
            </div>
        `;

        this.setupEventListeners();
        // Rendre les items de manière asynchrone après avoir créé le DOM
        this.renderWorkoutItems();
    }

    async renderWorkoutItem(workout) {
        const user = await getCurrentUser();
        const category = ACTIVITY_CATEGORIES.find(c => c.value === workout.category);
        const categoryLabel = category ? category.label : workout.category;
        const date = workout.date ? new Date(workout.date).toLocaleDateString('fr-FR') : new Date(workout.createdAt).toLocaleDateString('fr-FR');
        
        let caloriesHtml = '';
        if (user && user.weight) {
            const met = getMETByCategory(workout.category);
            const durationHours = workout.duration / 60;
            const calories = calculateCalories(met, user.weight, durationHours);
            caloriesHtml = ` • ${calories} kcal`;
        }

        return `
            <div class="workout-item" data-workout-id="${workout.id}">
                <div class="workout-info">
                    <div class="workout-title">${categoryLabel}</div>
                    <div class="workout-details">
                        ${date} • ${workout.duration} min${caloriesHtml}
                        ${workout.comment ? ` • ${workout.comment}` : ''}
                    </div>
                </div>
                <div class="workout-actions">
                    <button class="edit" data-action="edit" data-id="${workout.id}">Modifier</button>
                    <button class="delete" data-action="delete" data-id="${workout.id}">Supprimer</button>
                </div>
            </div>
        `;
    }

    async renderWorkoutItems() {
        const container = this.shadowRoot.getElementById('workouts-container');
        if (!container) return;

        if (this.workouts.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #64748b; padding: 2rem;">Aucun entraînement enregistré</p>';
            return;
        }

        // Rendre tous les items de manière asynchrone
        const items = await Promise.all(
            this.workouts.map(workout => this.renderWorkoutItem(workout))
        );
        container.innerHTML = items.join('');
        this.setupEventListeners();
    }

    setupEventListeners() {
        const filterSelect = this.shadowRoot.getElementById('filter-category');
        if (filterSelect) {
            // Restaurer la valeur du filtre si elle existe
            if (this.filterCategory) {
                filterSelect.value = this.filterCategory;
            }
            
            filterSelect.addEventListener('change', (e) => {
                this.filterCategory = e.target.value || null;
                // Appliquer le filtre sans recharger depuis la base
                this.applyFilter();
                this.renderWorkoutItems();
                this.dispatchEvent(new CustomEvent('filter-changed', { detail: { category: this.filterCategory } }));
            });
        }

        this.shadowRoot.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const action = e.target.dataset.action;
                const id = e.target.dataset.id;
                
                if (action === 'delete') {
                    if (confirm('Êtes-vous sûr de vouloir supprimer cet entraînement ?')) {
                        const result = await deleteWorkout(id);
                        if (result.success) {
                            await this.loadWorkouts();
                            this.dispatchEvent(new CustomEvent('workout-deleted'));
                        }
                    }
                } else if (action === 'edit') {
                    const workout = this.workouts.find(w => w.id === id);
                    if (workout) {
                        this.dispatchEvent(new CustomEvent('edit-workout', { detail: { workout } }));
                    }
                }
            });
        });
    }

    async refresh() {
        await this.loadWorkouts();
    }
}

customElements.define('workout-list', WorkoutList);

