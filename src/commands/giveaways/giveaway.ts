import { 
    SlashCommandBuilder, 
    PermissionFlagsBits,
    TextChannel,
    Message,
    ChatInputCommandInteraction
} from 'discord.js';
import { Command } from '../../types/Command';
import { EmbedUtils } from '../../utils/embeds';
import { GiveawayData } from '../../types/Database';
import { DiscordBot } from '../../index'; // Adjust path if necessary

const command: Command = {
    data: new SlashCommandBuilder()
        .setName('giveaway')
        .setDescription('Gestion des giveaways')
        .addSubcommand(subcommand =>
            subcommand
                .setName('start')
                .setDescription('Démarrer un nouveau giveaway')
                .addStringOption(option =>
                    option.setName('prix')
                        .setDescription('Prix du giveaway')
                        .setRequired(true)
                )
                .addIntegerOption(option =>
                    option.setName('duree')
                        .setDescription('Durée en minutes')
                        .setRequired(true)
                        .setMinValue(1)
                        .setMaxValue(10080)
                )
                .addIntegerOption(option =>
                    option.setName('gagnants')
                        .setDescription('Nombre de gagnants')
                        .setRequired(false)
                        .setMinValue(1)
                        .setMaxValue(10)
                )
                .addStringOption(option =>
                    option.setName('description')
                        .setDescription('Description du giveaway')
                        .setRequired(false)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('end')
                .setDescription('Terminer un giveaway')
                .addStringOption(option =>
                    option.setName('message-id')
                        .setDescription('ID du message du giveaway')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('reroll')
                .setDescription('Retirer les gagnants d\'un giveaway')
                .addStringOption(option =>
                    option.setName('message-id')
                        .setDescription('ID du message du giveaway')
                        .setRequired(true)
                )
        ),
    
    permissions: [PermissionFlagsBits.ManageEvents],
    cooldown: 30,
    
    async execute(interaction: ChatInputCommandInteraction, client: DiscordBot): Promise<void> {
        const subcommand = interaction.options.getSubcommand();

        switch (subcommand) {
            case 'start':
                await handleStartGiveaway(interaction, client);
                break;
            case 'end':
                await handleEndGiveaway(interaction, client);
                break;
            case 'reroll':
                await handleRerollGiveaway(interaction, client);
                break;
        }
    }
};

async function handleStartGiveaway(interaction: ChatInputCommandInteraction, client: DiscordBot): Promise<void> {
    const prize = interaction.options.getString('prix', true);
    const duration = interaction.options.getInteger('duree', true);
    const winnersCount = interaction.options.getInteger('gagnants') || 1;
    const description = interaction.options.getString('description') || `Gagnez: **${prize}**!`;

    const endsAt = new Date(Date.now() + duration * 60 * 1000);
    
    const giveawayEmbed = EmbedUtils.giveaway(
        `Giveaway: ${prize}`,
        description,
        endsAt
    ).addFields(
        { name: '🏆 Gagnants', value: winnersCount.toString(), inline: true },
        { name: '🎯 Organisé par', value: interaction.user.toString(), inline: true }
    );

    const message = await interaction.reply({ 
        embeds: [giveawayEmbed], 
        fetchReply: true 
    }) as Message;

    await message.react('🎉');

    // Sauvegarder le giveaway
    const giveawayData: GiveawayData = {
        id: message.id,
        channelId: interaction.channelId,
        messageId: message.id,
        title: prize,
        description,
        prize,
        duration,
        winnersCount,
        startedAt: new Date().toISOString(),
        endsAt: endsAt.toISOString(),
        ended: false,
        participants: [],
        winners: [],
        hostId: interaction.user.id
    };

    await client.database.addGiveaway(interaction.guildId!, giveawayData);

    // Programmer la fin du giveaway
    setTimeout(async () => {
        await endGiveawayAutomatically(client, interaction.guildId!, message.id);
    }, duration * 60 * 1000);
}

async function handleEndGiveaway(interaction: ChatInputCommandInteraction, client: DiscordBot): Promise<void> {
    const messageId = interaction.options.getString('message-id', true);
    await endGiveawayAutomatically(client, interaction.guildId!, messageId);
    
    const embed = EmbedUtils.success(
        'Giveaway terminé',
        'Le giveaway a été terminé manuellement.'
    );
    await interaction.reply({ embeds: [embed], ephemeral: true });
}

async function handleRerollGiveaway(interaction: ChatInputCommandInteraction, client: DiscordBot): Promise<void> {
    const messageId = interaction.options.getString('message-id', true);
    const guildData = await client.database.getGuildData(interaction.guildId!);
    
    const giveaway = guildData.giveaways.find(
        (g: GiveawayData) => g.messageId === messageId && g.ended
    );

    if (!giveaway) {
        const embed = EmbedUtils.error(
            'Giveaway introuvable',
            'Aucun giveaway terminé trouvé avec cet ID.'
        );
        await interaction.reply({ embeds: [embed], ephemeral: true });
        return;
    }

    const channel = interaction.guild!.channels.cache.get(giveaway.channelId) as TextChannel;
    const message = await channel.messages.fetch(messageId);
    
    const winners = await selectWinners(message, giveaway.winnersCount);
    
    if (winners.length === 0) {
        const embed = EmbedUtils.warning(
            'Pas de participants',
            'Aucun participant valide trouvé pour ce giveaway.'
        );
        await interaction.reply({ embeds: [embed], ephemeral: true });
        return;
    }

    const winnerMentions = winners.map(w => `<@${w}>`).join(', ');
    
    const embed = EmbedUtils.success(
        '🎉 Nouveaux gagnants!',
        `**Giveaway:** ${giveaway.prize}\n**Nouveaux gagnants:** ${winnerMentions}`
    );

    await channel.send({ embeds: [embed] });
    await interaction.reply({ 
        embeds: [EmbedUtils.success('Reroll effectué', 'Les nouveaux gagnants ont été sélectionnés!')], 
        ephemeral: true 
    });
}

async function endGiveawayAutomatically(client: DiscordBot, guildId: string, messageId: string): Promise<void> {
    try {
        const guildData = await client.database.getGuildData(guildId);
        const giveaway = guildData.giveaways.find(
            (g: GiveawayData) => g.messageId === messageId && !g.ended
        );

        if (!giveaway) return;

        const guild = client.guilds.cache.get(guildId);
        const channel = guild!.channels.cache.get(giveaway.channelId) as TextChannel;
        const message = await channel.messages.fetch(messageId);

        const winners = await selectWinners(message, giveaway.winnersCount);
        
        await client.database.endGiveaway(guildId, giveaway.id, winners);

        // Mettre à jour le message
        const endedEmbed = EmbedUtils.info('🎉 Giveaway terminé!', giveaway.description)
            .addFields(
                { name: '🏆 Gagnants', value: winners.length > 0 ? winners.map(w => `<@${w}>`).join('\n') : 'Aucun participant', inline: true },
                { name: '🎁 Prix', value: giveaway.prize, inline: true },
                { name: '🎯 Organisé par', value: `<@${giveaway.hostId}>`, inline: true }
            );

        await message.edit({ embeds: [endedEmbed], components: [] });

        if (winners.length > 0) {
            const winnerEmbed = EmbedUtils.success(
                '🎊 Félicitations!',
                `Vous avez gagné: **${giveaway.prize}**!\nContactez l'organisateur pour récupérer votre prix.`
            );

            await channel.send({ 
                content: winners.map(w => `<@${w}>`).join(' '),
                embeds: [winnerEmbed] 
            });
        }
    } catch (error) {
        console.error('Erreur lors de la fin automatique du giveaway:', error);
    }
}

async function selectWinners(message: Message, count: number): Promise<string[]> {
    try {
        const reaction = message.reactions.cache.get('🎉');
        if (!reaction) return [];

        const users = await reaction.users.fetch();
        const participants = users.filter(user => !user.bot).map(user => user.id);
        
        if (participants.length === 0) return [];

        const winners: string[] = [];
        const availableParticipants = [...participants];

        for (let i = 0; i < Math.min(count, availableParticipants.length); i++) {
            const randomIndex = Math.floor(Math.random() * availableParticipants.length);
            winners.push(availableParticipants[randomIndex]);
            availableParticipants.splice(randomIndex, 1);
        }

        return winners;
    } catch (error) {
        console.error('Erreur lors de la sélection des gagnants:', error);
        return [];
    }
}

export default command;