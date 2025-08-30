# 🤖 Bot Discord TypeScript

Un bot Discord complet avec gestion des tickets, giveaways, modération et bien plus!

## 🚀 Fonctionnalités

### 🎫 Système de Tickets
- Création de tickets privés
- Gestion par les modérateurs
- Configuration personnalisable
- Logs automatiques

### 🎉 Giveaways
- Création de giveaways avec timer
- Sélection automatique des gagnants
- Système de reroll
- Participation par réaction

### 🛡️ Modération
- Ban/Kick avec logs
- Système d'avertissements
- Timeout des membres
- Nettoyage de messages

### ⚙️ Administration
- Configuration complète du bot
- Système de logs
- Messages de bienvenue
- Rôles automatiques

## 📦 Installation

1. Cloner le projet
2. Installer les dépendances:
```bash
npm install
```

3. Configurer les variables d'environnement:
```bash
cp .env
```

4. Compiler le TypeScript:
```bash
npm run build
```

5. Déployer les commandes slash:
```bash
npm run deploy
```

6. Démarrer le bot:
```bash
npm start
```

## 🔧 Configuration

### Variables d'environnement

- `DISCORD_TOKEN`: Token de Ton bot Discord
- `CLIENT_ID`: ID de Ton bot Discord
- `OWNER_ID`: Ton ID utilisateur Discord

### Commandes de configuration

- `/setup` - Configuration générale du bot
- `/ticket setup` - Configuration du système de tickets

## 📋 Commandes disponibles

### Générales
- `/help` - Aide et liste des commandes
- `/ping` - Latence du bot
- `/userinfo` - Informations utilisateur
- `/serverinfo` - Informations du serveur

### Tickets
- `/ticket create` - Créer un ticket
- `/ticket close` - Fermer un ticket
- `/ticket setup` - Configurer les tickets

### Giveaways
- `/giveaway start` - Démarrer un giveaway
- `/giveaway end` - Terminer un giveaway
- `/giveaway reroll` - Reroll les gagnants

### Modération
- `/ban` - Bannir un membre
- `/kick` - Expulser un membre
- `/timeout` - Mettre en timeout
- `/warn` - Avertir un membre
- `/warnings list` - Voir les avertissements
- `/warnings clear` - Effacer les avertissements
- `/clear` - Supprimer des messages

### Administration
- `/setup` - Configuration du bot
- `/settings` - Voir la configuration

## 🗄️ Stockage des données

Le bot utilise un système de fichiers JSON pour stocker les données:
- `data/guilds.json` - Données de tous les serveurs
- Support multi-serveurs automatique
- Sauvegarde automatique des modifications

## 🏗️ Structure du projet

```
src/
├── commands/          # Commandes du bot
│   ├── admin/         # Commandes d'administration
│   ├── general/       # Commandes générales
│   ├── giveaways/     # Commandes de giveaways
│   ├── moderation/    # Commandes de modération
│   └── utility/       # Commandes utilitaires
├── events/            # Gestionnaires d'événements
├── types/             # Définitions TypeScript
└── utils/             # Utilitaires et helpers
```

## 🔐 Permissions requises

Le bot a besoin des permissions suivantes:
- Gérer les messages
- Gérer les channels
- Bannir des membres
- Expulser des membres
- Gérer les rôles
- Ajouter des réactions
- Envoyer des messages
- Voir les channels

## 🛠️ Développement

```bash
# Mode développement
npm run dev

# Compiler
npm run build

# Production
npm start
```

## 📝 Licence

MIT License