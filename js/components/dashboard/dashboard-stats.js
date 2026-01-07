/**
 * Statistiques générales du tableau de bord
 */

import { getWorkoutsByUser } from '../../services/workouts.js';
import { getTotalCalories, getTotalTime } from '../../services/calculations.js';
import { getCurrentUser } from '../../services/auth.js';

class DashboardStats extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.render();
        this.updateStats();
    }

    async updateStats() {
        const user = await getCurrentUser();
        if (!user) return;

        const workouts = await getWorkoutsByUser(user.id);
        const totalCalories = getTotalCalories(workouts, user);
        const totalTime = getTotalTime(workouts);
        const totalSessions = workouts.length;

        this.shadowRoot.getElementById('total-calories').textContent = totalCalories;
        this.shadowRoot.getElementById('total-time').textContent = totalTime;
        this.shadowRoot.getElementById('total-sessions').textContent = totalSessions;
    }

    async refresh() {
        await this.updateStats();
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                }
                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 1rem;
                    margin-bottom: 2rem;
                }
                .stat-card {
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 0.75rem;
                    padding: 1.5rem;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                }
                .stat-label {
                    font-size: 0.875rem;
                    color: #64748b;
                    margin-bottom: 0.5rem;
                }
                .stat-value {
                    font-size: 2rem;
                    font-weight: 600;
                    color: #1e293b;
                }
                .stat-unit {
                    font-size: 1rem;
                    color: #64748b;
                    margin-left: 0.25rem;
                }
            </style>
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-label">Total calories brûlées</div>
                    <div class="stat-value">
                        <span id="total-calories">0</span>
                        <span class="stat-unit">kcal</span>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Temps total</div>
                    <div class="stat-value">
                        <span id="total-time">0</span>
                        <span class="stat-unit">min</span>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Nombre de séances</div>
                    <div class="stat-value">
                        <span id="total-sessions">0</span>
                        <span class="stat-unit">séances</span>
                    </div>
                </div>
            </div>
        `;
    }

}

customElements.define('dashboard-stats', DashboardStats);

