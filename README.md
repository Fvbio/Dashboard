# Tableau de bord de suivi d'activité physique

Application web de suivi d'activité physique permettant d'enregistrer ses séances d'entraînement, suivre ses performances, visualiser ses progrès et définir des objectifs.

## Technologies utilisées

- **Web Components** (Vanilla JavaScript)
- **Chart.js** (graphiques)
- **Supabase** (base de données et authentification)
- **localStorage** (remplacé par Supabase)

## Membres du groupe

- [Nom Prénom]
- [Nom Prénom]

## Installation

```bash
npm install
```

## Configuration Supabase

1. Créer un projet sur [Supabase](https://supabase.com)
2. Exécuter le script SQL dans `Doc/supabase-schema.sql` dans le SQL Editor de Supabase
3. Créer un fichier `.env` à la racine du projet :
```
VITE_SUPABASE_URL=votre_url_supabase
VITE_SUPABASE_ANON_KEY=votre_cle_anon_supabase
```

Ou modifier directement `js/utils/supabase.js` avec vos clés.

## Lancement

```bash
npm start
```

L'application sera accessible sur le port indiqué par `serve` (généralement 3000 ou 5000).

## Structure du projet

```
Dashboard/
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   ├── services/
│   │   ├── auth.js (Supabase Auth)
│   │   ├── workouts.js (Supabase Database)
│   │   ├── goals.js (Supabase Database)
│   │   └── calculations.js
│   ├── components/
│   │   ├── auth/
│   │   ├── workout/
│   │   ├── dashboard/
│   │   └── goals/
│   └── utils/
│       ├── constants.js
│       ├── chart.js
│       └── supabase.js
└── index.html
```

## Fonctionnalités

- ✅ Authentification (connexion/inscription avec Supabase Auth)
- ✅ Gestion des entraînements (CRUD avec Supabase)
- ✅ Historique des séances
- ✅ Tableau de bord avec graphiques (camembert, courbes)
- ✅ Objectifs et alertes (avec Supabase)

## Base de données Supabase

Le projet utilise Supabase avec les tables suivantes :
- `profiles` : Profils utilisateurs
- `workouts` : Entraînements
- `goals` : Objectifs

Les Row Level Security (RLS) sont activés pour sécuriser les données.

## Licence

ISC
# Dashboard
