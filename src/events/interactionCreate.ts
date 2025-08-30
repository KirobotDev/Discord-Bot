import { Interaction, PermissionsBitField } from 'discord.js';
import { DiscordBot } from '../index';
import { EmbedUtils } from '../utils/embeds';

const cooldowns = new Map();

export default {
    name: 'interactionCreate',
    async execute(interaction: Interaction, client: DiscordBot) {
        if (!interaction.isChatInputCommand()) return;

        const command = client.commands.get(interaction.commandName);
        if (!command) return;

        if (command.permissions && interaction.guild && interaction.member) {
            const memberPermissions = interaction.member.permissions as PermissionsBitField;
            const hasPermission = command.permissions.every(permission => 
                memberPermissions.has(permission)
            );

            if (!hasPermission) {
                const embed = EmbedUtils.error(
                    'Permissions insuffisantes',
                    'Vous n\'avez pas les permissions nécessaires pour utiliser cette commande.'
                );
                return interaction.reply({ embeds: [embed], ephemeral: true });
            }
        }

        if (command.ownerOnly && interaction.user.id !== process.env.OWNER_ID) {
            const embed = EmbedUtils.error(
                'Accès refusé',
                'Cette commande est réservée au propriétaire du bot.'
            );
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }

        if (command.cooldown) {
            const now = Date.now();
            const timestamps = cooldowns.get(interaction.commandName) || new Map();
            const cooldownAmount = command.cooldown * 1000;

            if (timestamps.has(interaction.user.id)) {
                const expirationTime = timestamps.get(interaction.user.id) + cooldownAmount;

                if (now < expirationTime) {
                    const timeLeft = (expirationTime - now) / 1000;
                    const embed = EmbedUtils.warning(
                        'Cooldown actif',
                        `Veuillez attendre ${timeLeft.toFixed(1)} seconde(s) avant de réutiliser cette commande.`
                    );
                    return interaction.reply({ embeds: [embed], ephemeral: true });
                }
            }

            timestamps.set(interaction.user.id, now);
            cooldowns.set(interaction.commandName, timestamps);

            setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);
        }

        try {
            await command.execute(interaction, client);
        } catch (error) {
            console.error('Erreur lors de l\'exécution de la commande:', error);
            const embed = EmbedUtils.error(
                'Erreur',
                'Une erreur est survenue lors de l\'exécution de cette commande.'
            );
            
            if (interaction.replied || interaction.deferred) {
                await interaction.followUp({ embeds: [embed], ephemeral: true });
            } else {
                await interaction.reply({ embeds: [embed], ephemeral: true });
            }
        }
    }
};