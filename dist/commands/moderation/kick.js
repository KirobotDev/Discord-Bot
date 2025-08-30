"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const embeds_1 = require("../../utils/embeds");
const command = {
    data: new discord_js_1.SlashCommandBuilder()
        .setName('kick')
        .setDescription('Expulser un utilisateur du serveur')
        .addUserOption(option => option.setName('utilisateur')
        .setDescription('Utilisateur à expulser')
        .setRequired(true))
        .addStringOption(option => option.setName('raison')
        .setDescription('Raison de l\'expulsion')
        .setRequired(false)),
    permissions: [discord_js_1.PermissionFlagsBits.KickMembers],
    cooldown: 5,
    async execute(interaction, client) {
        const target = interaction.options.getUser('utilisateur', true); // Le `true` force la valeur à être non-null
        const reason = interaction.options.getString('raison') || 'Aucune raison fournie';
        if (!interaction.guild)
            return;
        const member = interaction.guild.members.cache.get(target.id);
        if (!member) {
            const embed = embeds_1.EmbedUtils.error('Utilisateur introuvable', 'Cet utilisateur n\'est pas sur le serveur.');
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }
        if (target.id === interaction.user.id) {
            const embed = embeds_1.EmbedUtils.error('Action impossible', 'Vous ne pouvez pas vous expulser vous-même.');
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }
        if (!member.kickable) {
            const embed = embeds_1.EmbedUtils.error('Permission insuffisante', 'Je n\'ai pas les permissions pour expulser cet utilisateur.');
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }
        try {
            await member.kick(`${reason} | Modérateur: ${interaction.user.tag}`);
            const embed = embeds_1.EmbedUtils.success('Utilisateur expulsé', `**Utilisateur:** ${target.tag}\n**Raison:** ${reason}`);
            await interaction.reply({ embeds: [embed] });
            // Log si configuré
            const guildData = await client.database.getGuildData(interaction.guildId);
            if (guildData.settings.logChannel) {
                const logChannel = interaction.guild.channels.cache.get(guildData.settings.logChannel);
                if (logChannel) {
                    const logEmbed = embeds_1.EmbedUtils.warning('👢 Expulsion')
                        .addFields({ name: 'Utilisateur', value: `${target.tag} (${target.id})`, inline: true }, { name: 'Modérateur', value: interaction.user.tag, inline: true }, { name: 'Raison', value: reason, inline: false });
                    await logChannel.send({ embeds: [logEmbed] });
                }
            }
        }
        catch (error) {
            console.error('Erreur lors de l\'expulsion:', error);
            const embed = embeds_1.EmbedUtils.error('Erreur', 'Une erreur est survenue lors de l\'expulsion de l\'utilisateur.');
            await interaction.reply({ embeds: [embed], ephemeral: true });
        }
    }
};
exports.default = command;
