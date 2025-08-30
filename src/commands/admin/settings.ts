import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { Command } from '../../types/Command';
import { EmbedUtils } from '../../utils/embeds';

const command: Command = {
    data: new SlashCommandBuilder()
        .setName('settings')
        .setDescription('Voir la configuration actuelle du bot'),
    
    permissions: [PermissionFlagsBits.Administrator],
    
    async execute(interaction, client) {
        const guildData = await client.database.getGuildData(interaction.guildId!);
        const settings = guildData.settings;

        const embed = EmbedUtils.info(
            'Configuration du serveur',
            'Voici la configuration actuelle du bot sur ce serveur:'
        );

        if (settings.logChannel) {
            const channel = interaction.guild?.channels.cache.get(settings.logChannel);
            embed.addFields({ name: '📝 Channel de logs', value: channel ? channel.toString() : 'Channel supprimé', inline: true });
        }

        if (settings.welcomeChannel) {
            const channel = interaction.guild?.channels.cache.get(settings.welcomeChannel);
            embed.addFields({ name: '👋 Channel de bienvenue', value: channel ? channel.toString() : 'Channel supprimé', inline: true });
        }

        if (settings.ticketCategory) {
            const category = interaction.guild?.channels.cache.get(settings.ticketCategory);
            embed.addFields({ name: '🎫 Catégorie tickets', value: category ? category.toString() : 'Catégorie supprimée', inline: true });
        }

        if (settings.supportRole) {
            const role = interaction.guild?.roles.cache.get(settings.supportRole);
            embed.addFields({ name: '🛡️ Rôle support', value: role ? role.toString() : 'Rôle supprimé', inline: true });
        }

        if (settings.autoRole) {
            const role = interaction.guild?.roles.cache.get(settings.autoRole);
            embed.addFields({ name: '🤖 Rôle automatique', value: role ? role.toString() : 'Rôle supprimé', inline: true });
        }

        // Statistiques
        embed.addFields(
            { name: '📊 Statistiques', value: `🎫 ${guildData.tickets.length} tickets\n🎉 ${guildData.giveaways.length} giveaways\n⚠️ ${guildData.warnings.length} avertissements`, inline: false }
        );

        if (embed.data.fields?.length === 1) {
            embed.setDescription('❌ Aucune configuration trouvée. Utilisez `/setup` pour configurer le bot.');
        }

        await interaction.reply({ embeds: [embed] });
    }
};

export default command;