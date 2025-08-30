import { SlashCommandBuilder, PermissionFlagsBits, TextChannel, GuildMember } from 'discord.js';
import { Command } from '../../types/Command';
import { EmbedUtils } from '../../utils/embeds';

const command: Command = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Expulser un utilisateur du serveur')
        .addUserOption(option =>
            option.setName('utilisateur')
                .setDescription('Utilisateur à expulser')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('raison')
                .setDescription('Raison de l\'expulsion')
                .setRequired(false)
        ),

    permissions: [PermissionFlagsBits.KickMembers],
    cooldown: 5,

    async execute(interaction, client) {
        const target = interaction.options.getUser('utilisateur', true); // Le `true` force la valeur à être non-null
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
                'Vous ne pouvez pas vous expulser vous-même.'
            );
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }

        if (!member.kickable) {
            const embed = EmbedUtils.error(
                'Permission insuffisante',
                'Je n\'ai pas les permissions pour expulser cet utilisateur.'
            );
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }

        try {
            await member.kick(`${reason} | Modérateur: ${interaction.user.tag}`);
            const embed = EmbedUtils.success(
                'Utilisateur expulsé',
                `**Utilisateur:** ${target.tag}\n**Raison:** ${reason}`
            );
            await interaction.reply({ embeds: [embed] });

            // Log si configuré
            const guildData = await client.database.getGuildData(interaction.guildId!);
            if (guildData.settings.logChannel) {
                const logChannel = interaction.guild.channels.cache.get(guildData.settings.logChannel) as TextChannel;
                if (logChannel) {
                    const logEmbed = EmbedUtils.warning('👢 Expulsion')
                        .addFields(
                            { name: 'Utilisateur', value: `${target.tag} (${target.id})`, inline: true },
                            { name: 'Modérateur', value: interaction.user.tag, inline: true },
                            { name: 'Raison', value: reason, inline: false }
                        );

                    await logChannel.send({ embeds: [logEmbed] });
                }
            }
        } catch (error) {
            console.error('Erreur lors de l\'expulsion:', error);
            const embed = EmbedUtils.error(
                'Erreur',
                'Une erreur est survenue lors de l\'expulsion de l\'utilisateur.'
            );
            await interaction.reply({ embeds: [embed], ephemeral: true });
        }
    }
};

export default command;
