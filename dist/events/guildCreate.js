"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = {
    name: 'guildCreate',
    async execute(guild, client) {
        console.log(`➕ Nouveau serveur rejoint: ${guild.name} (${guild.id})`);
        await client.database.getGuildData(guild.id);
        client.user?.setActivity({
            name: `${client.guilds.cache.size} serveurs | /help`,
            type: 3
        });
    }
};
