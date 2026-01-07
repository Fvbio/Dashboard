/**
 * Liste des objectifs avec progression et alertes
 */

import { getGoalsByUser, deleteGoal, calculateGoalProgress, getGoalsAlerts } from '../../services/goals.js';
import { getCurrentUser } from '../../services/auth.js';
import { GOAL_TYPES } from '../../utils/constants.js';

class GoalsList extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.goals = [];
    }

    connectedCallback() {
        this.loadGoals();
    }

    async loadGoals() {
        const user = await getCurrentUser();
        if (!user) {
            this.goals = [];
            this.render();
            return;
        }

        this.goals = await getGoalsByUser(user.id);
        
        // Calculer la progression pour chaque objectif
        const goalsWithProgress = await Promise.all(
            this.goals.map(async (goal) => {
                const progress = await calculateGoalProgress(goal, user);
                return { ...goal, progress };
            })
        );
        
        this.goals = goalsWithProgress;
        
        // Trier : objectifs non atteints en premier
        this.goals.sort((a, b) => {
            if (a.progress.isAchieved !== b.progress.isAchieved) {
                return a.progress.isAchieved ? 1 : -1;
            }
            return new Date(b.createdAt) - new Date(a.createdAt);
        });
        
        this.render();
    }

    async render() {
        const user = await getCurrentUser();
        if (!user) {
            this.shadowRoot.innerHTML = '<p>Aucun utilisateur connecté</p>';
            return;
        }

        const alerts = await getGoalsAlerts(user.id);
        
        const alertsHtml = alerts.length > 0 
            ? `<div style="background: #fef3c7; border: 1px solid #f59e0b; border-radius: 0.5rem; padding: 1rem; margin-bottom: 1rem;">
                <strong style="color: #92400e;">Alertes :</strong>
                <ul style="margin: 0.5rem 0 0 0; padding-left: 1.5rem; color: #92400e;">
                    ${alerts.map(alert => `<li>${alert.message}</li>`).join('')}
                </ul>
            </div>`
            : '';

        const goalsHtml = this.goals.length === 0 
            ? '<p style="text-align: center; color: #64748b; padding: 2rem;">Aucun objectif défini</p>'
            : this.goals.map(goal => this.renderGoalItem(goal)).join('');

        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                }
                .goal-item {
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 0.5rem;
                    padding: 1rem;
                    margin-bottom: 0.5rem;
                }
                .goal-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: start;
                    margin-bottom: 0.5rem;
                }
                .goal-title {
                    font-weight: 600;
                    margin-bottom: 0.25rem;
                }
                .goal-description {
                    font-size: 0.875rem;
                    color: #64748b;
                }
                .goal-progress {
                    margin: 0.75rem 0;
                }
                .progress-bar {
                    width: 100%;
                    height: 8px;
                    background: #e2e8f0;
                    border-radius: 4px;
                    overflow: hidden;
                    margin-bottom: 0.25rem;
                }
                .progress-fill {
                    height: 100%;
                    background: #10b981;
                    transition: width 0.3s;
                }
                .progress-fill.warning {
                    background: #f59e0b;
                }
                .progress-fill.danger {
                    background: #ef4444;
                }
                .progress-text {
                    font-size: 0.875rem;
                    color: #64748b;
                }
                .goal-actions {
                    display: flex;
                    gap: 0.5rem;
                    margin-top: 0.5rem;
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
                .achieved-badge {
                    display: inline-block;
                    background: #10b981;
                    color: white;
                    padding: 0.25rem 0.5rem;
                    border-radius: 0.25rem;
                    font-size: 0.75rem;
                    font-weight: 600;
                }
            </style>
            <h3>Objectifs</h3>
            ${alertsHtml}
            <div id="goals-container">
                ${goalsHtml}
            </div>
        `;

        this.setupEventListeners();
    }

    renderGoalItem(goal) {
        const progress = goal.progress;
        const typeLabel = goal.type === GOAL_TYPES.CALORIES ? 'Calories brûlées' : 'Séances par semaine';
        const unit = goal.type === GOAL_TYPES.CALORIES ? 'kcal' : 'séances';
        
        let progressClass = 'progress-fill';
        if (progress.progress >= 100) {
            progressClass += '';
        } else if (progress.progress >= 50) {
            progressClass += ' warning';
        } else {
            progressClass += ' danger';
        }

        const deadlineHtml = goal.deadline 
            ? `<div style="font-size: 0.875rem; color: #64748b; margin-top: 0.25rem;">
                Date limite : ${new Date(goal.deadline).toLocaleDateString('fr-FR')}
            </div>`
            : '';

        return `
            <div class="goal-item">
                <div class="goal-header">
                    <div>
                        <div class="goal-title">
                            ${goal.description || typeLabel}
                            ${progress.isAchieved ? '<span class="achieved-badge">✓ Atteint</span>' : ''}
                        </div>
                        ${goal.description ? `<div class="goal-description">${typeLabel}</div>` : ''}
                    </div>
                </div>
                <div class="goal-progress">
                    <div class="progress-bar">
                        <div class="${progressClass}" style="width: ${progress.progress}%"></div>
                    </div>
                    <div class="progress-text">
                        ${progress.current} / ${progress.target} ${unit} 
                        ${!progress.isAchieved ? `(${progress.remaining} restantes)` : ''}
                    </div>
                </div>
                ${deadlineHtml}
                <div class="goal-actions">
                    <button class="edit" data-action="edit" data-id="${goal.id}">Modifier</button>
                    <button class="delete" data-action="delete" data-id="${goal.id}">Supprimer</button>
                </div>
            </div>
        `;
    }

    setupEventListeners() {
        this.shadowRoot.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const action = e.target.dataset.action;
                const id = e.target.dataset.id;
                
                if (action === 'delete') {
                    if (confirm('Êtes-vous sûr de vouloir supprimer cet objectif ?')) {
                        const result = await deleteGoal(id);
                        if (result.success) {
                            await this.loadGoals();
                            this.dispatchEvent(new CustomEvent('goal-deleted'));
                        }
                    }
                } else if (action === 'edit') {
                    const goal = this.goals.find(g => g.id === id);
                    if (goal) {
                        // Retirer la progression avant d'éditer
                        const { progress, ...goalData } = goal;
                        this.dispatchEvent(new CustomEvent('edit-goal', { detail: { goal: goalData } }));
                    }
                }
            });
        });
    }

    async refresh() {
        await this.loadGoals();
    }
}

customElements.define('goals-list', GoalsList);

