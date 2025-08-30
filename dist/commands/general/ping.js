"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const embeds_1 = require("../../utils/embeds");
const command = {
    data: new discord_js_1.SlashCommandBuilder()
        .setName('ping')
        .setDescription('Affiche la latence du bot'),
    cooldown: 5,
    async execute(interaction, client) {
        const sent = await interaction.reply({
            content: '🏓 Calcul de la latence...',
            fetchReply: true
        });
        const latency = sent.createdTimestamp - interaction.createdTimestamp;
        const apiLatency = Math.round(client.ws.ping);
        const embed = embeds_1.EmbedUtils.info('🏓 Pong!')
            .addFields({ name: '📡 Latence', value: `${latency}ms`, inline: true }, { name: '🌐 API Discord', value: `${apiLatency}ms`, inline: true }, { name: '🤖 Statut', value: '🟢 En ligne', inline: true });
        await interaction.editReply({ content: null, embeds: [embed] });
    }
};
exports.default = command;
