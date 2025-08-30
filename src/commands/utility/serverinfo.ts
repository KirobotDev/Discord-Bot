import { SlashCommandBuilder, EmbedBuilder, ColorResolvable } from 'discord.js';
import { Command } from '../../types/Command';

const command: Command = {
    data: new SlashCommandBuilder()
        .setName('serverinfo')
        .setDescription('Afficher les informations du serveur'),
    
    cooldown: 10,
    
    async execute(interaction, client) {
        const guild = interaction.guild;
        if (!guild) return;

        await guild.members.fetch();

        const embed = new EmbedBuilder()
            .setColor('#0099FF' as ColorResolvable)
            .setTitle(`🏰 Informations - ${guild.name}`)
            .setThumbnail(guild.iconURL({ size: 256 }))
            .addFields(
                { name: '🆔 ID', value: guild.id, inline: true },
                { name: '👑 Propriétaire', value: `<@${guild.ownerId}>`, inline: true },
                { name: '📅 Créé le', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`, inline: true },
                { name: '👥 Membres', value: guild.memberCount.toString(), inline: true },
                { name: '🤖 Bots', value: guild.members.cache.filter(m => m.user.bot).size.toString(), inline: true },
                { name: '🌐 Région', value: guild.preferredLocale || 'Inconnue', inline: true },
                { name: '📺 Channels', value: guild.channels.cache.size.toString(), inline: true },
                { name: '🏷️ Rôles', value: guild.roles.cache.size.toString(), inline: true },
                { name: '😀 Emojis', value: guild.emojis.cache.size.toString(), inline: true },
                { name: '🔒 Niveau de vérification', value: getVerificationLevel(guild.verificationLevel), inline: true },
                { name: '💬 Niveau de filtre', value: getContentFilterLevel(guild.explicitContentFilter), inline: true }
            )
            .setTimestamp();

        if (guild.description) {
            embed.setDescription(guild.description);
        }

        await interaction.reply({ embeds: [embed] });
    }
};

function getVerificationLevel(level: number): string {
    const levels = ['Aucun', 'Faible', 'Moyen', 'Élevé', 'Très élevé'];
    return levels[level] || 'Inconnu';
}

function getContentFilterLevel(level: number): string {
    const levels = ['Désactivé', 'Membres sans rôle', 'Tous les membres'];
    return levels[level] || 'Inconnu';
}

export default command;