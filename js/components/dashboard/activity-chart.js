/**
 * Graphique camembert des activités par catégorie
 */

import { Chart } from '../../utils/chart.js';
import { ACTIVITY_CATEGORIES } from '../../utils/constants.js';
import { getWorkoutsByUser } from '../../services/workouts.js';
import { getCurrentUser } from '../../services/auth.js';

class ActivityChart extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.chart = null;
    }

    connectedCallback() {
        this.render();
        this.createChart();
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
                canvas {
                    max-height: 300px;
                }
            </style>
            <div class="card">
                <h3>Activités par catégorie</h3>
                <canvas id="chart"></canvas>
            </div>
        `;
    }

    async createChart() {
        const user = await getCurrentUser();
        if (!user) return;

        const workouts = await getWorkoutsByUser(user.id);
        
        // Compter les activités par catégorie
        const categoryCount = {};
        ACTIVITY_CATEGORIES.forEach(cat => {
            categoryCount[cat.value] = 0;
        });

        workouts.forEach(workout => {
            if (workout.category && categoryCount[workout.category] !== undefined) {
                categoryCount[workout.category]++;
            }
        });

        // Préparer les données pour le graphique
        const labels = [];
        const data = [];
        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

        ACTIVITY_CATEGORIES.forEach((cat, index) => {
            if (categoryCount[cat.value] > 0) {
                labels.push(cat.label);
                data.push(categoryCount[cat.value]);
            }
        });

        const canvas = this.shadowRoot.getElementById('chart');
        const ctx = canvas.getContext('2d');

        if (this.chart) {
            this.chart.destroy();
        }

        this.chart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors.slice(0, labels.length),
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    async refresh() {
        if (this.chart) {
            this.chart.destroy();
        }
        await this.createChart();
    }
}

customElements.define('activity-chart', ActivityChart);

