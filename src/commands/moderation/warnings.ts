import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { Command } from '../../types/Command';
import { EmbedUtils } from '../../utils/embeds';

const command: Command = {
    data: new SlashCommandBuilder()
        .setName('warnings')
        .setDescription('Gérer les avertissements')
        .addSubcommand(subcommand =>
            subcommand
                .setName('list')
                .setDescription('Voir les avertissements d\'un utilisateur')
                .addUserOption(option =>
                    option.setName('utilisateur')
                        .setDescription('Utilisateur à consulter')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('clear')
                .setDescription('Effacer tous les avertissements d\'un utilisateur')
                .addUserOption(option =>
                    option.setName('utilisateur')
                        .setDescription('Utilisateur à effacer')
                        .setRequired(true)
                )
        ),

    permissions: [PermissionFlagsBits.ModerateMembers],
    cooldown: 5,

    async execute(interaction, client) {
        const subcommand = interaction.options.getSubcommand(true);
        const target = interaction.options.getUser('utilisateur', true);
        const guildData = await client.database.getGuildData(interaction.guildId!);
        const userWarnings = guildData.warnings.filter(w => w.userId === target.id);

        if (subcommand === 'list') {
            if (userWarnings.length === 0) {
                const embed = EmbedUtils.info(
                    'Aucun avertissement',
                    `${target.tag} n'a aucun avertissement.`
                );
                return interaction.reply({ embeds: [embed] });
            }

            const embed = EmbedUtils.info(
                `Avertissements de ${target.tag}`,
                `Total: ${userWarnings.length} avertissement(s)`
            );

            userWarnings.slice(0, 10).forEach((warning, index) => {
                const date = new Date(warning.createdAt).toLocaleDateString('fr-FR');
                embed.addFields({
                    name: `${index + 1}. ${date}`,
                    value: `**Raison:** ${warning.reason}\n**Modérateur:** <@${warning.moderatorId}>`,
                    inline: false
                });
            });

            if (userWarnings.length > 10) {
                embed.setFooter({ text: `... et ${userWarnings.length - 10} autre(s) avertissement(s)` });
            }

            await interaction.reply({ embeds: [embed] });
        }
        else if (subcommand === 'clear') {
            if (userWarnings.length === 0) {
                const embed = EmbedUtils.warning(
                    'Aucun avertissement',
                    `${target.tag} n'a aucun avertissement à effacer.`
                );
                return interaction.reply({ embeds: [embed], ephemeral: true });
            }

            // Supprimer tous les avertissements de l'utilisateur
            guildData.warnings = guildData.warnings.filter(w => w.userId !== target.id);
            await client.database.updateGuildData(interaction.guildId!, guildData);

            const embed = EmbedUtils.success(
                'Avertissements effacés',
                `Tous les avertissements de ${target.tag} ont été supprimés (${userWarnings.length} au total).`
            );

            await interaction.reply({ embeds: [embed] });
        }
    }
};

export default command;
