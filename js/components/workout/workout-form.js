/**
 * Formulaire d'ajout/modification d'entraînement
 */

import { ACTIVITY_CATEGORIES } from '../../utils/constants.js';
import { getMETByCategory, calculateCalories } from '../../services/calculations.js';
import { getCurrentUser } from '../../services/auth.js';

class WorkoutForm extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.workout = null; // Pour l'édition
    }

    static get observedAttributes() {
        return ['workout-id'];
    }

    connectedCallback() {
        this.render();
        this.setupEventListeners();
        if (this.workout) {
            this.fillForm();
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
                .card {
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 0.75rem;
                    padding: 1.5rem;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                }
                h3 {
                    margin: 0 0 1rem 0;
                }
                .form-group {
                    margin-bottom: 1rem;
                }
                label {
                    display: block;
                    margin-bottom: 0.25rem;
                    font-weight: 500;
                }
                input, select, textarea {
                    width: 100%;
                    padding: 0.5rem;
                    border: 1px solid #e2e8f0;
                    border-radius: 0.5rem;
                    font-size: 1rem;
                }
                input:focus, select:focus, textarea:focus {
                    outline: none;
                    border-color: #2563eb;
                    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
                }
                .form-row {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1rem;
                }
                button {
                    padding: 0.5rem 1.5rem;
                    background: #2563eb;
                    color: white;
                    border: none;
                    border-radius: 0.5rem;
                    font-size: 1rem;
                    font-weight: 500;
                    cursor: pointer;
                    margin-right: 0.5rem;
                }
                button:hover {
                    background: #1e40af;
                }
                button.secondary {
                    background: #64748b;
                }
                button.secondary:hover {
                    background: #475569;
                }
                .calories-preview {
                    margin-top: 0.5rem;
                    padding: 0.5rem;
                    background: #dbeafe;
                    border-radius: 0.5rem;
                    font-size: 0.875rem;
                    color: #1e40af;
                }
            </style>
            <div class="card">
                <h3>${this.workout ? 'Modifier' : 'Ajouter'} un entraînement</h3>
                <form id="workout-form">
                    <div class="form-group">
                        <label>Type d'activité</label>
                        <select id="category" required>
                            <option value="">Sélectionner...</option>
                            ${categoriesOptions}
                        </select>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Durée (minutes)</label>
                            <input type="number" id="duration" min="1" required>
                        </div>
                        <div class="form-group">
                            <label>Date</label>
                            <input type="date" id="date" required>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Commentaire (optionnel)</label>
                        <textarea id="comment" rows="3"></textarea>
                    </div>
                    <div id="calories-preview"></div>
                    <div>
                        <button type="submit">${this.workout ? 'Modifier' : 'Ajouter'}</button>
                        ${this.workout ? '<button type="button" class="secondary" id="cancel-btn">Annuler</button>' : ''}
                    </div>
                </form>
            </div>
        `;
    }

    setupEventListeners() {
        const form = this.shadowRoot.getElementById('workout-form');
        const category = this.shadowRoot.getElementById('category');
        const duration = this.shadowRoot.getElementById('duration');
        const date = this.shadowRoot.getElementById('date');

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });

        // Calcul automatique des calories
        [category, duration].forEach(input => {
            input.addEventListener('change', () => {
                this.updateCaloriesPreview().catch(console.error);
            });
        });

        if (this.workout) {
            const cancelBtn = this.shadowRoot.getElementById('cancel-btn');
            cancelBtn.addEventListener('click', () => {
                this.dispatchEvent(new CustomEvent('cancel-edit'));
            });
        }

        // Date par défaut = aujourd'hui
        if (!this.workout) {
            date.value = new Date().toISOString().split('T')[0];
        }
    }

    fillForm() {
        if (!this.workout) return;
        
        this.shadowRoot.getElementById('category').value = this.workout.category || '';
        this.shadowRoot.getElementById('duration').value = this.workout.duration || '';
        this.shadowRoot.getElementById('date').value = this.workout.date ? this.workout.date.split('T')[0] : '';
        this.shadowRoot.getElementById('comment').value = this.workout.comment || '';
        
        this.updateCaloriesPreview();
    }

    async updateCaloriesPreview() {
        const user = await getCurrentUser();
        if (!user || !user.weight) return;

        const category = this.shadowRoot.getElementById('category').value;
        const duration = parseFloat(this.shadowRoot.getElementById('duration').value);

        if (category && duration) {
            const met = getMETByCategory(category);
            const durationHours = duration / 60;
            const calories = calculateCalories(met, user.weight, durationHours);
            
            const preview = this.shadowRoot.getElementById('calories-preview');
            preview.innerHTML = `<div class="calories-preview">Calories estimées : ${calories} kcal</div>`;
        } else {
            this.shadowRoot.getElementById('calories-preview').innerHTML = '';
        }
    }

    async handleSubmit() {
        const category = this.shadowRoot.getElementById('category').value;
        const duration = parseFloat(this.shadowRoot.getElementById('duration').value);
        const date = this.shadowRoot.getElementById('date').value;
        const comment = this.shadowRoot.getElementById('comment').value;

        const workoutData = {
            category,
            duration,
            date: date + 'T00:00:00',
            comment: comment.trim() || null
        };

        const { addWorkout, updateWorkout } = await import('../../services/workouts.js');
        
        let result;
        if (this.workout) {
            result = await updateWorkout(this.workout.id, workoutData);
        } else {
            result = await addWorkout(workoutData);
        }

        if (result.success) {
            this.dispatchEvent(new CustomEvent('workout-saved'));
            if (!this.workout) {
                // Réinitialiser le formulaire
                this.shadowRoot.getElementById('workout-form').reset();
                this.shadowRoot.getElementById('date').value = new Date().toISOString().split('T')[0];
                this.shadowRoot.getElementById('calories-preview').innerHTML = '';
            }
        }
    }

    setWorkout(workout) {
        this.workout = workout;
        if (this.shadowRoot) {
            this.render();
            this.setupEventListeners();
            this.fillForm();
        }
    }
}

customElements.define('workout-form', WorkoutForm);

