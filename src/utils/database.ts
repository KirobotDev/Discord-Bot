import { promises as fs } from 'fs';
import { join } from 'path';
import { GuildData, TicketData, GiveawayData, WarningData } from '../types/Database';

export class DatabaseManager {
    private dataPath = join(process.cwd(), 'data');
    private guildsFile = join(this.dataPath, 'guilds.json');

    constructor() {
        this.initializeDatabase();
    }

    private async initializeDatabase(): Promise<void> {
        try {
            await fs.mkdir(this.dataPath, { recursive: true });
            
            try {
                await fs.access(this.guildsFile);
            } catch {
                await fs.writeFile(this.guildsFile, JSON.stringify({}));
            }
        } catch (error) {
            console.error('Erreur lors de l\'initialisation de la base de données:', error);
        }
    }

    public async getGuildData(guildId: string): Promise<GuildData> {
        try {
            const data = await fs.readFile(this.guildsFile, 'utf-8');
            const guilds = JSON.parse(data);
            
            if (!guilds[guildId]) {
                guilds[guildId] = this.createDefaultGuildData(guildId);
                await this.saveGuildsData(guilds);
            }
            
            return guilds[guildId];
        } catch (error) {
            console.error('Erreur lors de la lecture des données:', error);
            return this.createDefaultGuildData(guildId);
        }
    }

    public async updateGuildData(guildId: string, data: Partial<GuildData>): Promise<void> {
        try {
            const fileData = await fs.readFile(this.guildsFile, 'utf-8');
            const guilds = JSON.parse(fileData);
            
            guilds[guildId] = { ...guilds[guildId], ...data };
            await this.saveGuildsData(guilds);
        } catch (error) {
            console.error('Erreur lors de la sauvegarde:', error);
        }
    }

    private async saveGuildsData(guilds: any): Promise<void> {
        await fs.writeFile(this.guildsFile, JSON.stringify(guilds, null, 2));
    }

    private createDefaultGuildData(guildId: string): GuildData {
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

    public async addTicket(guildId: string, ticket: TicketData): Promise<void> {
        const guildData = await this.getGuildData(guildId);
        guildData.tickets.push(ticket);
        await this.updateGuildData(guildId, guildData);
    }

    public async closeTicket(guildId: string, ticketId: string): Promise<void> {
        const guildData = await this.getGuildData(guildId);
        const ticket = guildData.tickets.find(t => t.id === ticketId);
        if (ticket) {
            ticket.status = 'closed';
            ticket.closedAt = new Date().toISOString();
            await this.updateGuildData(guildId, guildData);
        }
    }

    public async addGiveaway(guildId: string, giveaway: GiveawayData): Promise<void> {
        const guildData = await this.getGuildData(guildId);
        guildData.giveaways.push(giveaway);
        await this.updateGuildData(guildId, guildData);
    }

    public async endGiveaway(guildId: string, giveawayId: string, winners: string[]): Promise<void> {
        const guildData = await this.getGuildData(guildId);
        const giveaway = guildData.giveaways.find(g => g.id === giveawayId);
        if (giveaway) {
            giveaway.ended = true;
            giveaway.winners = winners;
            await this.updateGuildData(guildId, guildData);
        }
    }

    public async addWarning(guildId: string, warning: WarningData): Promise<void> {
        const guildData = await this.getGuildData(guildId);
        guildData.warnings.push(warning);
        await this.updateGuildData(guildId, guildData);
    }
}