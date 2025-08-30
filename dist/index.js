"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiscordBot = void 0;
const discord_js_1 = require("discord.js");
const dotenv_1 = require("dotenv");
const commandLoader_1 = require("./utils/commandLoader");
const eventLoader_1 = require("./utils/eventLoader");
const database_1 = require("./utils/database");
(0, dotenv_1.config)();
class DiscordBot extends discord_js_1.Client {
    constructor() {
        super({
            intents: [
                discord_js_1.GatewayIntentBits.Guilds,
                discord_js_1.GatewayIntentBits.GuildMessages,
                discord_js_1.GatewayIntentBits.MessageContent,
                discord_js_1.GatewayIntentBits.GuildMembers,
                discord_js_1.GatewayIntentBits.GuildMessageReactions,
                discord_js_1.GatewayIntentBits.DirectMessages
            ]
        });
        this.commands = new discord_js_1.Collection();
        this.database = new database_1.DatabaseManager();
    }
    async start() {
        try {
            // Charger les commandes et événements
            await (0, commandLoader_1.loadCommands)(this);
            await (0, eventLoader_1.loadEvents)(this);
            // Se connecter à Discord
            await this.login(process.env.DISCORD_TOKEN);
            console.log('🤖 Bot Discord démarré avec succès!');
        }
        catch (error) {
            console.error('❌ Erreur lors du démarrage du bot:', error);
            process.exit(1);
        }
    }
}
exports.DiscordBot = DiscordBot;
// Démarrer le bot
const bot = new DiscordBot();
bot.start();
