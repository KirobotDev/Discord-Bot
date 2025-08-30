import { GuildMember, TextChannel } from 'discord.js';
import { DiscordBot } from '../index';
import { EmbedUtils } from '../utils/embeds';

export default {
    name: 'guildMemberRemove',
    async execute(member: GuildMember, client: DiscordBot) {
        const guildData = await client.database.getGuildData(member.guild.id);

        if (guildData.settings.logChannel) {
            const logChannel = member.guild.channels.cache.get(guildData.settings.logChannel) as TextChannel;
            if (logChannel) {
                const embed = EmbedUtils.warning('📤 Membre parti')
                    .setThumbnail(member.user.displayAvatarURL())
                    .addFields(
                        { name: 'Utilisateur', value: `${member.user.tag} (${member.user.id})`, inline: true },
                        { name: 'Rejoint le', value: `<t:${Math.floor(member.joinedTimestamp! / 1000)}:F>`, inline: true },
                        { name: 'Membres restants', value: member.guild.memberCount.toString(), inline: true }
                    );

                if (member.roles.cache.size > 1) {
                    const roles = member.roles.cache
                        .filter(role => role.name !== '@everyone')
                        .map(role => role.name)
                        .join(', ');
                    embed.addFields({ name: '🏷️ Rôles', value: roles.slice(0, 1000), inline: false });
                }

                try {
                    await logChannel.send({ embeds: [embed] });
                } catch (error) {
                    console.error('Erreur lors du log de membre parti:', error);
                }
            }
        }
    }
};