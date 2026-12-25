# DevWrapped

DevWrapped est une application Web qui permet de consulter le bilan GitHub 2026
d’un profil public, puis de le sauvegarder dans son compte. Le tableau de bord
présente les contributions par mois, les langages les plus représentés dans les
dépôts publics analysés et des pistes de rôles liées à ces langages.

Projet intégrateur du cours **420-248-AH — Programmation Web 2**.

## Fonctionnalités

- Créer un compte, se connecter et se déconnecter.
- Rechercher un profil GitHub public dans **Explore**.
- Consulter les contributions GitHub de 2026 et leur répartition mensuelle.
- Consulter les principaux langages des dépôts publics récents analysés.
- Voir des suggestions de rôles basées sur les langages détectés.
- Sauvegarder, rouvrir, renommer et supprimer ses propres bilans dans **My saves**.

## Installation locale

### Prérequis

- Node.js 22.18 ou une version 22.x plus récente, ou Node.js 24.12 ou ultérieur.
- npm et une instance MongoDB locale en cours d’exécution.
- Un jeton d’accès GitHub pour la requête GraphQL qui récupère les contributions.

### Configurer l’API

Créez `my-api/.env` avec ces variables. Remplacez les valeurs d’exemple par vos
propres valeurs.

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017
SESSION_SECRET=remplacer_par_un_secret_aleatoire
GITHUB_TOKEN=remplacer_par_votre_jeton
```

Pour générer un secret de session :

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Le fichier `.env` reste local. Pour le développement sur `http://localhost`,
laissez `NODE_ENV` non défini ou utilisez `development`.

### Démarrer le serveur et l’interface

Dans un premier terminal, depuis la racine du dépôt :

```powershell
cd my-api
npm ci
node server.js
```

Dans un deuxième terminal, depuis la racine du dépôt :

```powershell
npm --prefix client ci
npm --prefix client run dev
```

Ouvrez l’adresse affichée par Vite, habituellement `http://localhost:5173`.
Vite transmet les requêtes `/api` au serveur Express sur le port `3000`.

Pour compiler le client et vérifier la syntaxe du serveur :

```powershell
npm --prefix client run build
node --check my-api/server.js
```

## Parcours de démonstration

1. Créer un compte de démonstration avec un mot de passe d’au moins 15 caractères,
   puis se connecter.
2. Dans **Explore**, rechercher `yasminagabriela` pour ouvrir un exemple de
   profil public avec de l’activité en 2026.
3. Présenter le graphique mensuel, les langages détectés et les rôles suggérés.
4. Cliquer sur **Save this wrapped**, ouvrir **My saves**, puis renommer un
   bilan et supprimer une entrée de test.
5. Se déconnecter et tenter d’accéder à **My saves** pour vérifier la redirection
   vers la connexion.

## Architecture et données

- **Client** — Vue 3, Vue Router, Vite et CSS.
- **Serveur** — Node.js et Express, avec sessions et mots de passe hachés avec Argon2.
- **Base de données** — MongoDB. Les bilans sauvegardés sont liés à leur
  propriétaire. Les données de démonstration des stages sont initialisées
  au démarrage de l’API.
- **GitHub** — GraphQL pour le calendrier des contributions et API REST pour
  les profils et les langages des dépôts.

Les contributions correspondent à l’activité de 2026 visible via GitHub.
Les pourcentages de langages décrivent le code dans les dépôts analysés.
Les rôles sont suggérés par des règles basées sur ces langages.
Les cartes marquées **Sample data** affichent des valeurs de démonstration.

## État de la livraison

La page **Internships** compare les langages des dépôts publics d’un profil
GitHub avec les technologies demandées dans des offres de stage d’exemple.
Un utilisateur connecté peut ajouter une offre à ses favoris, la retrouver
dans **My saves** et la retirer. Les offres d’exemple ne sont pas des annonces
réelles.

Le jumelage avec de vraies offres, les bilans publics partageables et la
sélection de projets vedettes sont prévus pour une version ultérieure.

## Déclaration d’utilisation de l’IA

Voir [DECLARATION.md](./DECLARATION.md).
