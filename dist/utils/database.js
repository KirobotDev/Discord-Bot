"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseManager = void 0;
const fs_1 = require("fs");
const path_1 = require("path");
class DatabaseManager {
    constructor() {
        this.dataPath = (0, path_1.join)(process.cwd(), 'data');
        this.guildsFile = (0, path_1.join)(this.dataPath, 'guilds.json');
        this.initializeDatabase();
    }
    async initializeDatabase() {
        try {
            await fs_1.promises.mkdir(this.dataPath, { recursive: true });
            try {
                await fs_1.promises.access(this.guildsFile);
            }
            catch {
                await fs_1.promises.writeFile(this.guildsFile, JSON.stringify({}));
            }
        }
        catch (error) {
            console.error('Erreur lors de l\'initialisation de la base de données:', error);
        }
    }
    async getGuildData(guildId) {
        try {
            const data = await fs_1.promises.readFile(this.guildsFile, 'utf-8');
            const guilds = JSON.parse(data);
            if (!guilds[guildId]) {
                guilds[guildId] = this.createDefaultGuildData(guildId);
                await this.saveGuildsData(guilds);
            }
            return guilds[guildId];
        }
        catch (error) {
            console.error('Erreur lors de la lecture des données:', error);
            return this.createDefaultGuildData(guildId);
        }
    }
    async updateGuildData(guildId, data) {
        try {
            const fileData = await fs_1.promises.readFile(this.guildsFile, 'utf-8');
            const guilds = JSON.parse(fileData);
            guilds[guildId] = { ...guilds[guildId], ...data };
            await this.saveGuildsData(guilds);
        }
        catch (error) {
            console.error('Erreur lors de la sauvegarde:', error);
        }
    }
    async saveGuildsData(guilds) {
        await fs_1.promises.writeFile(this.guildsFile, JSON.stringify(guilds, null, 2));
    }
    createDefaultGuildData(guildId) {
        return {
            id: guildId,
            name: '',
            prefix: '!',
            tickets: [],
            giveaways: [],
            warnings: [],
            settings: {}
        };
    }
    // Méthodes pour les tickets
    async addTicket(guildId, ticket) {
        const guildData = await this.getGuildData(guildId);
        guildData.tickets.push(ticket);
        await this.updateGuildData(guildId, guildData);
    }
    async closeTicket(guildId, ticketId) {
        const guildData = await this.getGuildData(guildId);
        const ticket = guildData.tickets.find(t => t.id === ticketId);
        if (ticket) {
            ticket.status = 'closed';
            ticket.closedAt = new Date().toISOString();
            await this.updateGuildData(guildId, guildData);
        }
    }
    // Méthodes pour les giveaways
    async addGiveaway(guildId, giveaway) {
        const guildData = await this.getGuildData(guildId);
        guildData.giveaways.push(giveaway);
        await this.updateGuildData(guildId, guildData);
    }
    async endGiveaway(guildId, giveawayId, winners) {
        const guildData = await this.getGuildData(guildId);
        const giveaway = guildData.giveaways.find(g => g.id === giveawayId);
        if (giveaway) {
            giveaway.ended = true;
            giveaway.winners = winners;
            await this.updateGuildData(guildId, guildData);
        }
    }
    // Méthodes pour les avertissements
    async addWarning(guildId, warning) {
        const guildData = await this.getGuildData(guildId);
        guildData.warnings.push(warning);
        await this.updateGuildData(guildId, guildData);
    }
}
exports.DatabaseManager = DatabaseManager;
