import { SlashCommandBuilder, PermissionFlagsBits, TextChannel } from 'discord.js';
import { Command } from '../../types/Command';
import { EmbedUtils } from '../../utils/embeds';

const command: Command = {
    data: new SlashCommandBuilder()
        .setName('timeout')
        .setDescription('Mettre un utilisateur en timeout')
        .addUserOption(option =>
            option.setName('utilisateur')
                .setDescription('Utilisateur à mettre en timeout')
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option.setName('duree')
                .setDescription('Durée en minutes')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(40320)
        )
        .addStringOption(option =>
            option.setName('raison')
                .setDescription('Raison du timeout')
                .setRequired(false)
        ),

    permissions: [PermissionFlagsBits.ModerateMembers],
    cooldown: 5,

    async execute(interaction, client) {
        const target = interaction.options.getUser('utilisateur', true);
        const duration = interaction.options.getInteger('duree', true);
        const reason = interaction.options.getString('raison') || 'Aucune raison fournie';

        if (!interaction.guild) return;

        const member = interaction.guild.members.cache.get(target.id);
        if (!member) {
            const embed = EmbedUtils.error(
                'Utilisateur introuvable',
                'Cet utilisateur n\'est pas sur le serveur.'
            );
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }

        if (target.id === interaction.user.id) {
            const embed = EmbedUtils.error(
                'Action impossible',
                'Vous ne pouvez pas vous mettre en timeout vous-même.'
            );
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }

        if (!member.moderatable) {
            const embed = EmbedUtils.error(
                'Permission insuffisante',
                'Je n\'ai pas les permissions pour mettre en timeout cet utilisateur.'
            );
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }

        try {
            const timeoutUntil = Date.now() + (duration * 60 * 1000);
            await member.timeout(timeoutUntil, `${reason} | Modérateur: ${interaction.user.tag}`);

            const embed = EmbedUtils.success(
                'Utilisateur mis en timeout',
                `**Utilisateur:** ${target.tag}\n**Durée:** ${duration} minute(s)\n**Raison:** ${reason}`
            );

            await interaction.reply({ embeds: [embed] });

            // Log si configuré
            const guildData = await client.database.getGuildData(interaction.guildId!);
            if (guildData.settings.logChannel) {
                const logChannel = interaction.guild.channels.cache.get(guildData.settings.logChannel) as TextChannel;
                if (logChannel) {
                    const logEmbed = EmbedUtils.warning('⏰ Timeout')
                        .addFields(
                            { name: 'Utilisateur', value: `${target.tag} (${target.id})`, inline: true },
                            { name: 'Modérateur', value: interaction.user.tag, inline: true },
                            { name: 'Durée', value: `${duration} minute(s)`, inline: true },
                            { name: 'Raison', value: reason, inline: false }
                        );

                    await logChannel.send({ embeds: [logEmbed] });
                }
            }
        } catch (error) {
            console.error('Erreur lors du timeout:', error);
            const embed = EmbedUtils.error(
                'Erreur',
                'Une erreur est survenue lors du timeout de l\'utilisateur.'
            );
            await interaction.reply({ embeds: [embed], ephemeral: true });
        }
    }
};

export default command;
