# Structure du projet

```
Dashboard/
├── index.html                 # Page principale
├── README.md                  # Documentation
├── package.json               # Dépendances
├── .gitignore
│
├── css/
│   └── style.css              # Tous les styles
│
├── js/
│   ├── main.js                # Point d'entrée, initialisation
│   │
│   ├── services/              # Logique métier
│   │   ├── storage.js         # Gestion localStorage (puis Supabase)
│   │   ├── auth.js            # Authentification
│   │   ├── workouts.js        # Gestion des entraînements
│   │   ├── goals.js           # Gestion des objectifs
│   │   └── calculations.js    # Calculs calories, MET
│   │
│   ├── components/            # Web Components
│   │   ├── auth/
│   │   │   ├── login-form.js
│   │   │   └── signup-form.js
│   │   ├── workout/
│   │   │   ├── workout-form.js
│   │   │   └── workout-list.js
│   │   ├── dashboard/
│   │   │   ├── activity-chart.js
│   │   │   ├── calories-chart.js
│   │   │   └── time-chart.js
│   │   └── goals/
│   │       ├── goal-form.js
│   │       └── goals-list.js
│   │
│   └── utils/
│       └── constants.js       # Constantes (MET, catégories)
│
└── Doc/
    ├── Sujet.txt
    └── structure.md
```

## Organisation

- **`services/`** : Logique métier et accès aux données
- **`components/`** : Web Components organisés par domaine fonctionnel
- **`utils/`** : Utilitaires et constantes partagées

## Ordre de développement

1. Structure de base + Authentification
2. Gestion des entraînements (CRUD)
3. Historique des séances
4. Tableau de bord (graphiques)
5. Objectifs
6. Migration vers Supabase

