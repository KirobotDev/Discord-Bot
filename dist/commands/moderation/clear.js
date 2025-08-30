"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const embeds_1 = require("../../utils/embeds");
const command = {
    data: new discord_js_1.SlashCommandBuilder()
        .setName('clear')
        .setDescription('Supprimer des messages')
        .addIntegerOption(option => option.setName('nombre')
        .setDescription('Nombre de messages à supprimer (1-100)')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(100))
        .addUserOption(option => option.setName('utilisateur')
        .setDescription('Supprimer seulement les messages de cet utilisateur')
        .setRequired(false)),
    permissions: [discord_js_1.PermissionFlagsBits.ManageMessages],
    cooldown: 5,
    async execute(interaction, client) {
        const amount = interaction.options.getInteger('nombre', true);
        const target = interaction.options.getUser('utilisateur');
        const channel = interaction.channel;
        try {
            const messages = await channel.messages.fetch({ limit: amount });
            let messagesToDelete = messages;
            if (target) {
                messagesToDelete = messages.filter(msg => msg.author.id === target.id);
            }
            const twoWeeksAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;
            const recentMessages = messagesToDelete.filter(msg => msg.createdTimestamp > twoWeeksAgo);
            if (recentMessages.size === 0) {
                const embed = embeds_1.EmbedUtils.warning('Aucun message à supprimer', 'Aucun message récent trouvé à supprimer.');
                return interaction.reply({ embeds: [embed], ephemeral: true });
            }
            await channel.bulkDelete(recentMessages);
            const embed = embeds_1.EmbedUtils.success('Messages supprimés', `${recentMessages.size} message(s) supprimé(s)${target ? ` de ${target.tag}` : ''}.`);
            const reply = await interaction.reply({ embeds: [embed] });
            setTimeout(async () => {
                try {
                    await reply.delete();
                }
                catch (error) {
                    console.log('Message de confirmation déjà supprimé');
                }
            }, 5000);
            const guildData = await client.database.getGuildData(interaction.guildId);
            if (guildData.settings.logChannel) {
                const logChannel = interaction.guild.channels.cache.get(guildData.settings.logChannel);
                if (logChannel && logChannel.id !== channel.id) {
                    const logEmbed = embeds_1.EmbedUtils.info('🧹 Messages supprimés')
                        .addFields({ name: 'Channel', value: channel.toString(), inline: true }, { name: 'Modérateur', value: interaction.user.tag, inline: true }, { name: 'Nombre', value: recentMessages.size.toString(), inline: true }, { name: 'Utilisateur ciblé', value: target ? target.tag : 'Tous', inline: true });
                    await logChannel.send({ embeds: [logEmbed] });
                }
            }
        }
        catch (error) {
            console.error('Erreur lors de la suppression des messages:', error);
            const embed = embeds_1.EmbedUtils.error('Erreur', 'Une erreur est survenue lors de la suppression des messages.');
            await interaction.reply({ embeds: [embed], ephemeral: true });
        }
    }
};
exports.default = command;
