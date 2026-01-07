/**
 * Formulaire d'ajout/modification d'objectif
 */

import { GOAL_TYPES } from '../../utils/constants.js';

class GoalForm extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.goal = null;
    }

    connectedCallback() {
        this.render();
        this.setupEventListeners();
        if (this.goal) {
            this.fillForm();
        }
    }

    render() {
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
            </style>
            <div class="card">
                <h3>${this.goal ? 'Modifier' : 'Ajouter'} un objectif</h3>
                <form id="goal-form">
                    <div class="form-group">
                        <label>Type d'objectif</label>
                        <select id="type" required>
                            <option value="">Sélectionner...</option>
                            <option value="${GOAL_TYPES.CALORIES}">Calories brûlées</option>
                            <option value="${GOAL_TYPES.SESSIONS_PER_WEEK}">Séances par semaine</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label id="target-label">Valeur cible</label>
                        <input type="number" id="target-value" min="1" required>
                        <span id="target-unit"></span>
                    </div>
                    <div class="form-group">
                        <label>Date limite (optionnel)</label>
                        <input type="date" id="deadline">
                    </div>
                    <div class="form-group">
                        <label>Description (optionnel)</label>
                        <textarea id="description" rows="2"></textarea>
                    </div>
                    <div>
                        <button type="submit">${this.goal ? 'Modifier' : 'Ajouter'}</button>
                        ${this.goal ? '<button type="button" class="secondary" id="cancel-btn">Annuler</button>' : ''}
                    </div>
                </form>
            </div>
        `;
    }

    setupEventListeners() {
        const form = this.shadowRoot.getElementById('goal-form');
        const typeSelect = this.shadowRoot.getElementById('type');

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });

        typeSelect.addEventListener('change', () => {
            this.updateTargetLabel();
        });

        if (this.goal) {
            const cancelBtn = this.shadowRoot.getElementById('cancel-btn');
            cancelBtn.addEventListener('click', () => {
                this.dispatchEvent(new CustomEvent('cancel-edit'));
            });
        }
    }

    updateTargetLabel() {
        const type = this.shadowRoot.getElementById('type').value;
        const label = this.shadowRoot.getElementById('target-label');
        const unit = this.shadowRoot.getElementById('target-unit');
        
        if (type === GOAL_TYPES.CALORIES) {
            label.textContent = 'Calories à brûler';
            unit.textContent = ' kcal';
        } else if (type === GOAL_TYPES.SESSIONS_PER_WEEK) {
            label.textContent = 'Nombre de séances par semaine';
            unit.textContent = ' séances';
        } else {
            label.textContent = 'Valeur cible';
            unit.textContent = '';
        }
    }

    fillForm() {
        if (!this.goal) return;
        
        this.shadowRoot.getElementById('type').value = this.goal.type || '';
        this.shadowRoot.getElementById('target-value').value = this.goal.targetValue || '';
        this.shadowRoot.getElementById('deadline').value = this.goal.deadline ? this.goal.deadline.split('T')[0] : '';
        this.shadowRoot.getElementById('description').value = this.goal.description || '';
        
        this.updateTargetLabel();
    }

    async handleSubmit() {
        const type = this.shadowRoot.getElementById('type').value;
        const targetValue = parseFloat(this.shadowRoot.getElementById('target-value').value);
        const deadline = this.shadowRoot.getElementById('deadline').value;
        const description = this.shadowRoot.getElementById('description').value;

        const goalData = {
            type,
            targetValue,
            deadline: deadline ? deadline + 'T23:59:59' : null,
            description: description.trim() || null
        };

        const { addGoal, updateGoal } = await import('../../services/goals.js');
        
        let result;
        if (this.goal) {
            result = await updateGoal(this.goal.id, goalData);
        } else {
            result = await addGoal(goalData);
        }

        if (result.success) {
            this.dispatchEvent(new CustomEvent('goal-saved'));
            if (!this.goal) {
                this.shadowRoot.getElementById('goal-form').reset();
                this.updateTargetLabel();
            }
        }
    }

    setGoal(goal) {
        this.goal = goal;
        if (this.shadowRoot) {
            this.render();
            this.setupEventListeners();
            this.fillForm();
        }
    }
}

customElements.define('goal-form', GoalForm);

