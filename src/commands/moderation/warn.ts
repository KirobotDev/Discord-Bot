import { SlashCommandBuilder, PermissionFlagsBits, TextChannel } from 'discord.js';
import { Command } from '../../types/Command';
import { EmbedUtils } from '../../utils/embeds';
import { WarningData } from '../../types/Database';

const command: Command = {
    data: new SlashCommandBuilder()
        .setName('warn')
        .setDescription('Avertir un utilisateur')
        .addUserOption(option =>
            option.setName('utilisateur')
                .setDescription('Utilisateur à avertir')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('raison')
                .setDescription('Raison de l\'avertissement')
                .setRequired(true)
        ),

    permissions: [PermissionFlagsBits.ModerateMembers],
    cooldown: 3,

    async execute(interaction, client) {
        const target = interaction.options.getUser('utilisateur', true);
        const reason = interaction.options.getString('raison', true);

        if (!interaction.guild) return;

        if (target.id === interaction.user.id) {
            const embed = EmbedUtils.error(
                'Action impossible',
                'Vous ne pouvez pas vous avertir vous-même.'
            );
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }

        // Créer l'avertissement
        const warning: WarningData = {
            id: Date.now().toString(),
            userId: target.id,
            moderatorId: interaction.user.id,
            reason,
            createdAt: new Date().toISOString()
        };

        await client.database.addWarning(interaction.guildId!, warning);

        // Obtenir le nombre total d'avertissements
        const guildData = await client.database.getGuildData(interaction.guildId!);
        const userWarnings = guildData.warnings.filter(w => w.userId === target.id).length;

        const embed = EmbedUtils.warning(
            'Utilisateur averti',
            `**Utilisateur:** ${target.tag}\n**Raison:** ${reason}\n**Total d\'avertissements:** ${userWarnings}`
        );

        await interaction.reply({ embeds: [embed] });

        // Envoyer un MP à l'utilisateur
        try {
            const dmEmbed = EmbedUtils.warning(
                `Avertissement sur ${interaction.guild.name}`,
                `**Raison:** ${reason}\n**Modérateur:** ${interaction.user.tag}\n\nCeci est votre **${userWarnings}ème** avertissement.`
            );

            await target.send({ embeds: [dmEmbed] });
        } catch (error) {
            console.log('Impossible d\'envoyer un MP à l\'utilisateur');
        }

        // Log si configuré
        if (guildData.settings.logChannel) {
            const logChannel = interaction.guild.channels.cache.get(guildData.settings.logChannel) as TextChannel;
            if (logChannel) {
                const logEmbed = EmbedUtils.warning('⚠️ Avertissement')
                    .addFields(
                        { name: 'Utilisateur', value: `${target.tag} (${target.id})`, inline: true },
                        { name: 'Modérateur', value: interaction.user.tag, inline: true },
                        { name: 'Total avertissements', value: userWarnings.toString(), inline: true },
                        { name: 'Raison', value: reason ?? 'Aucune raison fournie', inline: false }
                    );

                await logChannel.send({ embeds: [logEmbed] });
            }
        }
    }
};