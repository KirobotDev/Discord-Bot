"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const embeds_1 = require("../utils/embeds");
exports.default = {
    name: 'guildMemberAdd',
    async execute(member, client) {
        const guildData = await client.database.getGuildData(member.guild.id);
        if (guildData.settings.autoRole) {
            try {
                const role = member.guild.roles.cache.get(guildData.settings.autoRole);
                if (role) {
                    await member.roles.add(role);
                }
            }
            catch (error) {
                console.error('Erreur lors de l\'ajout du rôle automatique:', error);
            }
        }
        if (guildData.settings.welcomeChannel) {
            const welcomeChannel = member.guild.channels.cache.get(guildData.settings.welcomeChannel);
            if (welcomeChannel) {
                const embed = embeds_1.EmbedUtils.info('👋 Nouveau membre!', `Bienvenue ${member.user} sur **${member.guild.name}**!\n\nNous sommes maintenant **${member.guild.memberCount}** membres!`)
                    .setThumbnail(member.user.displayAvatarURL())
                    .addFields({ name: '📅 Compte créé', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true }, { name: '🎯 Membre n°', value: member.guild.memberCount.toString(), inline: true });
                try {
                    await welcomeChannel.send({ embeds: [embed] });
                }
                catch (error) {
                    console.error('Erreur lors de l\'envoi du message de bienvenue:', error);
                }
            }
        }
        if (guildData.settings.logChannel) {
            const logChannel = member.guild.channels.cache.get(guildData.settings.logChannel);
            if (logChannel) {
                const logEmbed = embeds_1.EmbedUtils.info('📥 Membre rejoint')
                    .addFields({ name: 'Utilisateur', value: `${member.user.tag} (${member.user.id})`, inline: true }, { name: 'Compte créé', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true }, { name: 'Membres total', value: member.guild.memberCount.toString(), inline: true })
                    .setThumbnail(member.user.displayAvatarURL());
                try {
                    await logChannel.send({ embeds: [logEmbed] });
                }
                catch (error) {
                    console.error('Erreur lors du log de membre rejoint:', error);
                }
            }
        }
    }
};
