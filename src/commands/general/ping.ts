import { SlashCommandBuilder } from 'discord.js';
import { Command } from '../../types/Command';
import { EmbedUtils } from '../../utils/embeds';

const command: Command = {
    data: new SlashCommandBuilder()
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

        const embed = EmbedUtils.info('🏓 Pong!')
            .addFields(
                { name: '📡 Latence', value: `${latency}ms`, inline: true },
                { name: '🌐 API Discord', value: `${apiLatency}ms`, inline: true },
                { name: '🤖 Statut', value: '🟢 En ligne', inline: true }
            );

        await interaction.editReply({ content: null, embeds: [embed] });
    }
};

export default command;