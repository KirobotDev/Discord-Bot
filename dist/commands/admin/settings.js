"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const embeds_1 = require("../../utils/embeds");
const command = {
    data: new discord_js_1.SlashCommandBuilder()
        .setName('settings')
        .setDescription('Voir la configuration actuelle du bot'),
    permissions: [discord_js_1.PermissionFlagsBits.Administrator],
    async execute(interaction, client) {
        const guildData = await client.database.getGuildData(interaction.guildId);
        const settings = guildData.settings;
        const embed = embeds_1.EmbedUtils.info('Configuration du serveur', 'Voici la configuration actuelle du bot sur ce serveur:');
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
        embed.addFields({ name: '📊 Statistiques', value: `🎫 ${guildData.tickets.length} tickets\n🎉 ${guildData.giveaways.length} giveaways\n⚠️ ${guildData.warnings.length} avertissements`, inline: false });
        if (embed.data.fields?.length === 1) {
            embed.setDescription('❌ Aucune configuration trouvée. Utilisez `/setup` pour configurer le bot.');
        }
        await interaction.reply({ embeds: [embed] });
    }
};
exports.default = command;
