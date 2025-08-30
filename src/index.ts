import { Client, GatewayIntentBits, Collection } from 'discord.js';
import { config } from 'dotenv';
import { Command } from './types/Command';
import { loadCommands } from './utils/commandLoader';
import { loadEvents } from './utils/eventLoader';
import { DatabaseManager } from './utils/database';

config();

export class DiscordBot extends Client {
    public commands: Collection<string, Command> = new Collection();
    public database: DatabaseManager = new DatabaseManager();

    constructor() {
        super({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.MessageContent,
                GatewayIntentBits.GuildMembers,
                GatewayIntentBits.GuildMessageReactions,
                GatewayIntentBits.DirectMessages
            ]
        });
    }

    public async start(): Promise<void> {
        try {
            // Charger les commandes et événements
            await loadCommands(this);
            await loadEvents(this);

            // Se connecter à Discord
            await this.login(process.env.DISCORD_TOKEN);
            
            console.log('🤖 Bot Discord démarré avec succès!');
        } catch (error) {
            console.error('❌ Erreur lors du démarrage du bot:', error);
            process.exit(1);
        }
    }
}

// Démarrer le bot
const bot = new DiscordBot();
bot.start();