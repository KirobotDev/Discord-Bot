import {
    ChatInputCommandInteraction,
    SlashCommandBuilder,
    EmbedBuilder,
    GuildMember
} from 'discord.js';
import { Command } from '../../types/Command';
import { EmbedUtils } from '../../utils/embeds';
import { DiscordBot } from '../../index';

const command: Command = {
    data: new SlashCommandBuilder()
        .setName('userinfo')
        .setDescription('Affiche les informations d\'un utilisateur')
        .addUserOption(option =>
            option.setName('utilisateur')
                .setDescription('L\'utilisateur à inspecter')
                .setRequired(false)
        ),

    async execute(interaction: ChatInputCommandInteraction, client: DiscordBot) {
        const target = interaction.options.getUser('utilisateur') || interaction.user;
        const member = await interaction.guild?.members.fetch(target.id).catch(() => null) as GuildMember | null;

        if (!member) {
            await interaction.reply({ content: 'Utilisateur non trouvé dans ce serveur.', ephemeral: true });
            return;
        }

        const embed = EmbedUtils.info('Informations sur l\'utilisateur')
            .setThumbnail(member.user.displayAvatarURL({ size: 4096 }))
            .addFields(
                { name: '👤 Utilisateur', value: `${member.user.tag} (${member.user.id})`, inline: true },
                { name: '🎭 Surnom', value: member.nickname || 'Aucun', inline: true },
                { name: '📊 Statut', value: member.presence?.status || 'Inconnu', inline: true },
                { name: '📅 Rejoint le serveur', value: member.joinedAt ? `<t:${Math.floor(member.joinedAt.getTime() / 1000)}:F>` : 'Inconnu', inline: true },
                { name: '📅 Compte créé le', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:F>`, inline: true }
            );

        // Ajouter les rôles
        if (member.roles.cache.size > 1) {
            const roles = member.roles.cache
                .filter(role => role.name !== '@everyone')
                .map(role => role.toString())
                .join(', ');
            embed.addFields({ name: '🏷️ Rôles', value: roles || 'Aucun', inline: false });
        }

        await interaction.reply({ embeds: [embed] });
    }
};

export default command;
