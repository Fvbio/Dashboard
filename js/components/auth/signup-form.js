/**
 * Formulaire d'inscription
 */

class SignupForm extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.render();
        this.shadowRoot.querySelector('form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });
        this.shadowRoot.querySelector('#switch-to-login').addEventListener('click', () => {
            this.dispatchEvent(new CustomEvent('switch-to-login'));
        });
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                    max-width: 400px;
                    margin: 2rem auto;
                }
                .card {
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 0.75rem;
                    padding: 2rem;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                }
                h2 {
                    margin: 0 0 1.5rem 0;
                    text-align: center;
                }
                .form-group {
                    margin-bottom: 1rem;
                }
                label {
                    display: block;
                    margin-bottom: 0.25rem;
                    font-weight: 500;
                }
                input {
                    width: 100%;
                    padding: 0.5rem;
                    border: 1px solid #e2e8f0;
                    border-radius: 0.5rem;
                    font-size: 1rem;
                }
                input:focus {
                    outline: none;
                    border-color: #2563eb;
                    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
                }
                button {
                    width: 100%;
                    padding: 0.5rem 1.5rem;
                    background: #2563eb;
                    color: white;
                    border: none;
                    border-radius: 0.5rem;
                    font-size: 1rem;
                    font-weight: 500;
                    cursor: pointer;
                    margin-top: 1rem;
                }
                button:hover {
                    background: #1e40af;
                }
                .link {
                    text-align: center;
                    margin-top: 1rem;
                    color: #64748b;
                    font-size: 0.875rem;
                }
                .link a {
                    color: #2563eb;
                    text-decoration: none;
                    cursor: pointer;
                }
                .link a:hover {
                    text-decoration: underline;
                }
                .alert-error {
                    padding: 1rem;
                    background: #fee2e2;
                    color: #991b1b;
                    border: 1px solid #ef4444;
                    border-radius: 0.5rem;
                    margin-bottom: 1rem;
                }
            </style>
            <div class="card">
                <h2>Inscription</h2>
                <div id="alert"></div>
                <form>
                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" id="email" required>
                    </div>
                    <div class="form-group">
                        <label>Mot de passe</label>
                        <input type="password" id="password" required>
                    </div>
                    <div class="form-group">
                        <label>Poids (kg) - Optionnel</label>
                        <input type="number" id="weight" min="0">
                    </div>
                    <div class="form-group">
                        <label>Taille (cm) - Optionnel</label>
                        <input type="number" id="height" min="0">
                    </div>
                    <div class="form-group">
                        <label>Âge - Optionnel</label>
                        <input type="number" id="age" min="0">
                    </div>
                    <button type="submit">S'inscrire</button>
                </form>
                <p class="link">Déjà un compte ? <a id="switch-to-login">Se connecter</a></p>
            </div>
        `;
    }

    async handleSubmit() {
        const email = this.shadowRoot.getElementById('email').value;
        const password = this.shadowRoot.getElementById('password').value;
        const weight = this.shadowRoot.getElementById('weight').value;
        const height = this.shadowRoot.getElementById('height').value;
        const age = this.shadowRoot.getElementById('age').value;
        const alert = this.shadowRoot.getElementById('alert');

        const profile = {
            weight: weight ? parseFloat(weight) : null,
            height: height ? parseInt(height) : null,
            age: age ? parseInt(age) : null
        };

        const { signup } = await import('../../services/auth.js');
        const result = await signup(email, password, profile);

        if (result.success) {
            this.dispatchEvent(new CustomEvent('signup-success'));
        } else {
            alert.innerHTML = `<div class="alert-error">${result.message}</div>`;
        }
    }
}

customElements.define('signup-form', SignupForm);
