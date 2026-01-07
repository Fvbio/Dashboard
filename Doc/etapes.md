# Plan de développement - Étapes à suivre

## Étape 1 : Structure de base et configuration

### 1.1 Initialisation du projet
- [ ] Créer la structure de dossiers (css/, js/services/, js/components/, js/utils/)
- [ ] Créer `index.html` avec structure HTML de base
- [ ] Créer `package.json` avec Chart.js
- [ ] Créer `.gitignore`
- [ ] Créer `README.md` avec nom des membres du groupe

### 1.2 Styles de base
- [ ] Créer `css/style.css` avec design minimaliste et neutre
- [ ] Définir palette de couleurs, typographie, espacements
- [ ] Styles de base pour formulaires, boutons, cartes

### 1.3 Utilitaires de base
- [ ] Créer `js/utils/constants.js` avec :
  - Constantes MET (Musculation: 5, Cardio: 10, Yoga: 3, Natation: 8)
  - Liste des catégories d'activités
- [ ] Créer `js/services/storage.js` avec fonctions localStorage de base
- [ ] Créer `js/main.js` comme point d'entrée

---

## Étape 2 : Authentification

### 2.1 Service d'authentification
- [ ] Créer `js/services/auth.js` avec :
  - Fonction `signup(email, password)` - stockage dans localStorage
  - Fonction `login(email, password)` - vérification et session
  - Fonction `logout()`
  - Fonction `getCurrentUser()` - récupérer l'utilisateur connecté
  - Fonction `isAuthenticated()` - vérifier si connecté

### 2.2 Web Components d'authentification
- [ ] Créer `js/components/auth/login-form.js` :
  - Web Component avec formulaire de connexion
  - Validation email/mot de passe
  - Gestion des erreurs
- [ ] Créer `js/components/auth/signup-form.js` :
  - Web Component avec formulaire d'inscription
  - Validation email/mot de passe
  - Création du profil utilisateur (poids, taille, âge)

### 2.3 Intégration dans l'application
- [ ] Afficher login/signup selon l'état de connexion
- [ ] Redirection après connexion/inscription
- [ ] Protection des routes (si non connecté, afficher login)

---

## Étape 3 : Gestion des entraînements (CRUD)

### 3.1 Service des entraînements
- [ ] Créer `js/services/workouts.js` avec :
  - Fonction `addWorkout(workoutData)` - ajouter un entraînement
  - Fonction `getWorkouts(userId)` - récupérer tous les entraînements
  - Fonction `updateWorkout(workoutId, workoutData)` - modifier
  - Fonction `deleteWorkout(workoutId)` - supprimer
  - Fonction `getWorkoutsByCategory(userId, category)` - filtrer par catégorie

### 3.2 Service de calculs
- [ ] Créer `js/services/calculations.js` avec :
  - Fonction `calculateCalories(met, weight, duration)` - formule MET
  - Fonction `getTotalCalories(workouts, user)` - total calories
  - Fonction `getTotalTime(workouts)` - temps total d'entraînement
  - Fonction `getCaloriesByDate(workouts, user)` - calories par date (pour graphique)

### 3.3 Web Components des entraînements
- [ ] Créer `js/components/workout/workout-form.js` :
  - Formulaire pour ajouter/modifier un entraînement
  - Champs : type, catégorie, durée, date, commentaire
  - Calcul automatique des calories
  - Validation des champs
- [ ] Créer `js/components/workout/workout-list.js` :
  - Affichage de la liste des entraînements
  - Boutons modifier/supprimer
  - Filtre par catégorie

### 3.4 Intégration
- [ ] Page/zone pour ajouter un entraînement
- [ ] Affichage de la liste des entraînements
- [ ] Fonctionnalité de modification
- [ ] Fonctionnalité de suppression

---

## Étape 4 : Historique des séances

### 4.1 Affichage de l'historique
- [ ] Utiliser `workout-list.js` pour afficher l'historique
- [ ] Tri par date (plus récent en premier)
- [ ] Pagination ou scroll infini si beaucoup d'entraînements
- [ ] Affichage des détails : date, type, durée, calories, commentaire

---

## Étape 5 : Tableau de bord avec graphiques

### 5.1 Installation et configuration Chart.js
- [ ] Installer Chart.js via npm ou CDN
- [ ] Créer fonctions utilitaires pour les graphiques

### 5.2 Web Components des graphiques
- [ ] Créer `js/components/dashboard/activity-chart.js` :
  - Camembert (Pie Chart) des activités par catégorie
  - Mise à jour en temps réel à chaque ajout d'entraînement
  - Couleurs distinctes par catégorie
- [ ] Créer `js/components/dashboard/calories-chart.js` :
  - Courbe (Line Chart) des calories brûlées dans le temps
  - Données calculées avec `getCaloriesByDate()`
- [ ] Créer `js/components/dashboard/time-chart.js` :
  - Courbe (Line Chart) du temps passé à l'entraînement
  - Données par date

### 5.3 Statistiques générales
- [ ] Créer composant ou section pour afficher :
  - Total calories brûlées (toutes périodes confondues)
  - Total temps d'entraînement
  - Nombre de séances
  - Moyennes par semaine/mois

### 5.4 Filtres
- [ ] Ajouter filtre par catégorie dans le tableau de bord
- [ ] Mise à jour des graphiques selon le filtre
- [ ] Filtre par période (semaine, mois, année)

### 5.5 Intégration
- [ ] Page tableau de bord principale
- [ ] Affichage de tous les graphiques
- [ ] Mise à jour automatique lors des changements

---

## Étape 6 : Objectifs

### 6.1 Service des objectifs
- [ ] Créer `js/services/goals.js` avec :
  - Fonction `addGoal(goalData)` - créer un objectif
  - Fonction `getGoals(userId)` - récupérer les objectifs
  - Fonction `updateGoal(goalId, goalData)` - modifier
  - Fonction `deleteGoal(goalId)` - supprimer
  - Fonction `checkGoalsProgress(userId)` - vérifier progression
  - Fonction `getGoalsAlerts(userId)` - récupérer les alertes

### 6.2 Calcul de progression
- [ ] Calculer progression pour chaque objectif :
  - Objectif calories : comparer avec calories brûlées
  - Objectif séances/semaine : compter les séances de la semaine
- [ ] Déterminer si objectif atteint, en cours, ou non respecté

### 6.3 Web Components des objectifs
- [ ] Créer `js/components/goals/goal-form.js` :
  - Formulaire pour créer/modifier un objectif
  - Types : calories brûlées, nombre de séances par semaine
  - Date limite, description
- [ ] Créer `js/components/goals/goals-list.js` :
  - Affichage des objectifs avec progression
  - Indicateur visuel (barre de progression, couleur)
  - Alertes visuelles si objectif non respecté

### 6.4 Alertes
- [ ] Système d'alertes dans le tableau de bord
- [ ] Affichage des objectifs non respectés
- [ ] Notification visuelle (badge, couleur, message)

### 6.5 Intégration
- [ ] Section objectifs dans le tableau de bord
- [ ] Affichage dès la connexion
- [ ] Mise à jour automatique de la progression

---

## Étape 7 : Migration vers Supabase

### 7.1 Configuration Supabase
- [ ] Créer projet Supabase
- [ ] Configurer les tables :
  - `users` (id, email, password_hash, weight, height, age, created_at)
  - `workouts` (id, user_id, type, category, duration, date, comment, calories, created_at)
  - `goals` (id, user_id, type, target_value, deadline, description, created_at)
- [ ] Configurer l'authentification Supabase

### 7.2 Migration du service storage
- [ ] Modifier `js/services/storage.js` pour utiliser Supabase au lieu de localStorage
- [ ] Adapter toutes les fonctions pour les appels API Supabase
- [ ] Gérer l'authentification avec Supabase Auth

### 7.3 Migration des services
- [ ] Adapter `js/services/auth.js` pour Supabase Auth
- [ ] Adapter `js/services/workouts.js` pour Supabase Database
- [ ] Adapter `js/services/goals.js` pour Supabase Database

### 7.4 Tests et vérification
- [ ] Tester toutes les fonctionnalités avec Supabase
- [ ] Vérifier que les données persistent
- [ ] Vérifier la sécurité (authentification, RLS si nécessaire)

---

## Étape 8 : Finalisation et améliorations

### 8.1 UX/UI
- [ ] Améliorer le design minimaliste
- [ ] Ajouter animations/transitions subtiles
- [ ] Responsive design (mobile, tablette, desktop)
- [ ] Accessibilité (contrastes, navigation clavier)

### 8.2 Code quality
- [ ] Commenter le code
- [ ] Nettoyer le code (supprimer console.log, code mort)
- [ ] Optimiser les performances
- [ ] Gérer les erreurs (try/catch, messages utilisateur)

### 8.3 Tests
- [ ] Tester toutes les fonctionnalités
- [ ] Tester les cas limites
- [ ] Vérifier la compatibilité navigateurs

### 8.4 Documentation
- [ ] Finaliser le README.md
- [ ] Ajouter instructions d'installation
- [ ] Documenter l'architecture

---

## Bonus (optionnel)

### 9.1 Badges de récompense
- [ ] Système de badges pour objectifs atteints
- [ ] Affichage des badges dans le profil
- [ ] Animation lors de l'obtention d'un badge

### 9.2 Emails (Resend ou Brevo)
- [ ] Configuration Resend ou Brevo
- [ ] Envoi d'email lors de l'atteinte d'un objectif
- [ ] Envoi d'email de rappel pour objectifs non respectés

### 9.3 Rappels d'objectifs
- [ ] Affichage des objectifs restants à atteindre
- [ ] Calcul du reste à faire pour la semaine
- [ ] Indicateur visuel de progression

---

## Notes

- Chaque étape doit être validée avant de passer à la suivante
- Design minimaliste et neutre à respecter tout au long du développement
- localStorage utilisé temporairement, migration Supabase à la fin
- Code propre et commenté pour l'évaluation (4 points)

