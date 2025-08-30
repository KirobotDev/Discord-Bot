import { Guild } from 'discord.js';
import { DiscordBot } from '../index';

export default {
    name: 'guildCreate',
    async execute(guild: Guild, client: DiscordBot) {
        console.log(`➕ Nouveau serveur rejoint: ${guild.name} (${guild.id})`);
        
        await client.database.getGuildData(guild.id);
        
        client.user?.setActivity({
            name: `${client.guilds.cache.size} serveurs | /help`,
            type: 3
        });
    }
};