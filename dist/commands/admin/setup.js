"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const embeds_1 = require("../../utils/embeds");
const command = {
    data: new discord_js_1.SlashCommandBuilder()
        .setName('setup')
        .setDescription('Configurer le bot pour ce serveur')
        .addChannelOption(option => option.setName('logs')
        .setDescription('Channel pour les logs de modération')
        .addChannelTypes(discord_js_1.ChannelType.GuildText)
        .setRequired(false))
        .addChannelOption(option => option.setName('bienvenue')
        .setDescription('Channel de bienvenue')
        .addChannelTypes(discord_js_1.ChannelType.GuildText)
        .setRequired(false))
        .addChannelOption(option => option.setName('categorie-tickets')
        .setDescription('Catégorie pour les tickets')
        .addChannelTypes(discord_js_1.ChannelType.GuildCategory)
        .setRequired(false))
        .addRoleOption(option => option.setName('role-support')
        .setDescription('Rôle du support pour les tickets')
        .setRequired(false))
        .addRoleOption(option => option.setName('role-auto')
        .setDescription('Rôle automatique pour les nouveaux membres')
        .setRequired(false)),
    permissions: [discord_js_1.PermissionFlagsBits.Administrator],
    async execute(interaction, client) {
        const logChannel = interaction.options.getChannel('logs');
        const welcomeChannel = interaction.options.getChannel('bienvenue');
        const ticketCategory = interaction.options.getChannel('categorie-tickets');
        const supportRole = interaction.options.getRole('role-support');
        const autoRole = interaction.options.getRole('role-auto');
        const guildData = await client.database.getGuildData(interaction.guildId);
        // Mettre à jour les paramètres seulement si fournis
        if (logChannel)
            guildData.settings.logChannel = logChannel.id;
        if (welcomeChannel)
            guildData.settings.welcomeChannel = welcomeChannel.id;
        if (ticketCategory)
            guildData.settings.ticketCategory = ticketCategory.id;
        if (supportRole)
            guildData.settings.supportRole = supportRole.id;
        if (autoRole)
            guildData.settings.autoRole = autoRole.id;
        await client.database.updateGuildData(interaction.guildId, guildData);
        const embed = embeds_1.EmbedUtils.success('Configuration mise à jour', 'Les paramètres du bot ont été mis à jour avec succès!');
        // Ajouter les champs configurés seulement si fournis
        if (logChannel)
            embed.addFields({ name: '📝 Logs', value: logChannel.toString(), inline: true });
        if (welcomeChannel)
            embed.addFields({ name: '👋 Bienvenue', value: welcomeChannel.toString(), inline: true });
        if (ticketCategory)
            embed.addFields({ name: '🎫 Tickets', value: ticketCategory.toString(), inline: true });
        if (supportRole)
            embed.addFields({ name: '🛡️ Support', value: supportRole.toString(), inline: true });
        if (autoRole)
            embed.addFields({ name: '🤖 Rôle auto', value: autoRole.toString(), inline: true });
        await interaction.reply({ embeds: [embed] });
    }
};
exports.default = command;
