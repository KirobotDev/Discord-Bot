import { MessageReaction, User } from 'discord.js';
import { DiscordBot } from '../index';

export default {
    name: 'messageReactionRemove',
    async execute(reaction: MessageReaction, user: User, client: DiscordBot) {
        // Ignorer les réactions des bots
        if (user.bot) return;

        // Vérifier si c'est une réaction sur un giveaway
        if (reaction.emoji.name === '🎉') {
            const guildData = await client.database.getGuildData(reaction.message.guildId!);
            const giveaway = guildData.giveaways.find(g => 
                g.messageId === reaction.message.id && !g.ended
            );

            if (giveaway) {
                const index = giveaway.participants.indexOf(user.id);
                if (index > -1) {
                    giveaway.participants.splice(index, 1);
                    await client.database.updateGuildData(reaction.message.guildId!, guildData);
                }
            }
        }
    }
};