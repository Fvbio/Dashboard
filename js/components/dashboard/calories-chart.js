/**
 * Graphique courbe des calories brûlées dans le temps
 */

import { Chart } from '../../utils/chart.js';
import { getWorkoutsByUser } from '../../services/workouts.js';
import { getCaloriesByDate } from '../../services/calculations.js';
import { getCurrentUser } from '../../services/auth.js';

class CaloriesChart extends HTMLElement {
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
                <h3>Calories brûlées</h3>
                <canvas id="chart"></canvas>
            </div>
        `;
    }

    async createChart() {
        const user = await getCurrentUser();
        if (!user || !user.weight) {
            const canvas = this.shadowRoot.getElementById('chart');
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#64748b';
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Poids requis pour calculer les calories', canvas.width / 2, canvas.height / 2);
            return;
        }

        const workouts = await getWorkoutsByUser(user.id);
        const caloriesData = getCaloriesByDate(workouts, user);

        if (caloriesData.length === 0) {
            const canvas = this.shadowRoot.getElementById('chart');
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#64748b';
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Aucune donnée disponible', canvas.width / 2, canvas.height / 2);
            return;
        }

        // Formater les dates pour l'affichage
        const labels = caloriesData.map(item => {
            const date = new Date(item.date);
            return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
        });
        const data = caloriesData.map(item => item.calories);

        const canvas = this.shadowRoot.getElementById('chart');
        const ctx = canvas.getContext('2d');

        if (this.chart) {
            this.chart.destroy();
        }

        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Calories brûlées',
                    data: data,
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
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

customElements.define('calories-chart', CaloriesChart);

