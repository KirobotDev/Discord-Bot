import { GuildMember, TextChannel } from 'discord.js';
import { DiscordBot } from '../index';
import { EmbedUtils } from '../utils/embeds';

export default {
    name: 'guildMemberAdd',
    async execute(member: GuildMember, client: DiscordBot) {
        const guildData = await client.database.getGuildData(member.guild.id);

        if (guildData.settings.autoRole) {
            try {
                const role = member.guild.roles.cache.get(guildData.settings.autoRole);
                if (role) {
                    await member.roles.add(role);
                }
            } catch (error) {
                console.error('Erreur lors de l\'ajout du rôle automatique:', error);
            }
        }

        if (guildData.settings.welcomeChannel) {
            const welcomeChannel = member.guild.channels.cache.get(guildData.settings.welcomeChannel) as TextChannel;
            if (welcomeChannel) {
                const embed = EmbedUtils.info(
                    '👋 Nouveau membre!',
                    `Bienvenue ${member.user} sur **${member.guild.name}**!\n\nNous sommes maintenant **${member.guild.memberCount}** membres!`
                )
                .setThumbnail(member.user.displayAvatarURL())
                .addFields(
                    { name: '📅 Compte créé', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true },
                    { name: '🎯 Membre n°', value: member.guild.memberCount.toString(), inline: true }
                );

                try {
                    await welcomeChannel.send({ embeds: [embed] });
                } catch (error) {
                    console.error('Erreur lors de l\'envoi du message de bienvenue:', error);
                }
            }
        }

        if (guildData.settings.logChannel) {
            const logChannel = member.guild.channels.cache.get(guildData.settings.logChannel) as TextChannel;
            if (logChannel) {
                const logEmbed = EmbedUtils.info('📥 Membre rejoint')
                    .addFields(
                        { name: 'Utilisateur', value: `${member.user.tag} (${member.user.id})`, inline: true },
                        { name: 'Compte créé', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true },
                        { name: 'Membres total', value: member.guild.memberCount.toString(), inline: true }
                    )
                    .setThumbnail(member.user.displayAvatarURL());
                
                try {
                    await logChannel.send({ embeds: [logEmbed] });
                } catch (error) {
                    console.error('Erreur lors du log de membre rejoint:', error);
                }
            }
        }
    }
};