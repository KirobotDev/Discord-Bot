import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction, TextChannel } from 'discord.js';
import { Command } from '../../types/Command';
import { EmbedUtils } from '../../utils/embeds';
import { DiscordBot } from '../../index'; // Adjust path if necessary

const command: Command = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Bannir un utilisateur du serveur')
        .addUserOption(option =>
            option.setName('utilisateur')
                .setDescription('Utilisateur à bannir')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('raison')
                .setDescription('Raison du bannissement')
                .setRequired(false)
        )
        .addIntegerOption(option =>
            option.setName('jours-messages')
                .setDescription('Nombre de jours de messages à supprimer (0-7)')
                .setRequired(false)
                .setMinValue(0)
                .setMaxValue(7)
        ),
    
    permissions: [PermissionFlagsBits.BanMembers],
    cooldown: 5,
    
    async execute(interaction: ChatInputCommandInteraction, client: DiscordBot): Promise<void> {
        const target = interaction.options.getUser('utilisateur', true); // Required option, non-null
        const reason = interaction.options.getString('raison') || 'Aucune raison fournie';
        const deleteMessageDays = interaction.options.getInteger('jours-messages') || 0;

        if (!interaction.guild) {
            await interaction.reply({ 
                embeds: [EmbedUtils.error('Erreur', 'Cette commande doit être utilisée dans un serveur.')], 
                ephemeral: true 
            });
            return;
        }

        const member = interaction.guild.members.cache.get(target.id);
        
        // Vérifications
        if (target.id === interaction.user.id) {
            await interaction.reply({ 
                embeds: [EmbedUtils.error('Action impossible', 'Vous ne pouvez pas vous bannir vous-même.')], 
                ephemeral: true 
            });
            return;
        }

        if (target.id === client.user?.id) {
            await interaction.reply({ 
                embeds: [EmbedUtils.error('Action impossible', 'Je ne peux pas me bannir moi-même.')], 
                ephemeral: true 
            });
            return;
        }

        if (member && !member.bannable) {
            await interaction.reply({ 
                embeds: [EmbedUtils.error('Permission insuffisante', 'Je n\'ai pas les permissions pour bannir cet utilisateur.')], 
                ephemeral: true 
            });
            return;
        }

        try {
            // Bannir l'utilisateur
            await interaction.guild.members.ban(target.id, {
                reason: `${reason} | Modérateur: ${interaction.user.tag}`,
                deleteMessageSeconds: deleteMessageDays * 24 * 60 * 60
            });

            const embed = EmbedUtils.success(
                'Utilisateur banni',
                `**Utilisateur:** ${target.tag} (${target.id})\n**Raison:** ${reason}\n**Messages supprimés:** ${deleteMessageDays} jour(s)`
            );

            await interaction.reply({ embeds: [embed] });

            // Log dans le channel de logs si configuré
            const guildData = await client.database.getGuildData(interaction.guildId!);
            if (guildData.settings.logChannel) {
                const logChannel = interaction.guild.channels.cache.get(guildData.settings.logChannel) as TextChannel;
                if (logChannel) {
                    const logEmbed = EmbedUtils.warning('🔨 Bannissement')
                        .addFields(
                            { name: 'Utilisateur', value: `${target.tag} (${target.id})`, inline: true },
                            { name: 'Modérateur', value: interaction.user.tag, inline: true },
                            { name: 'Raison', value: reason, inline: false }
                        );
                    
                    await logChannel.send({ embeds: [logEmbed] });
                }
            }
        } catch (error) {
            console.error('Erreur lors du bannissement:', error);
            await interaction.reply({ 
                embeds: [EmbedUtils.error('Erreur', 'Une erreur est survenue lors du bannissement de l\'utilisateur.')], 
                ephemeral: true 
            });
        }
    }
};

export default command;