"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const command = {
    data: new discord_js_1.SlashCommandBuilder()
        .setName('help')
        .setDescription('Affiche la liste des commandes disponibles')
        .addStringOption(option => option.setName('commande')
        .setDescription('Commande spécifique à afficher')
        .setRequired(false)),
    async execute(interaction, client) {
        const commandName = interaction.options.getString('commande');
        if (commandName) {
            const command = client.commands.get(commandName);
            if (!command) {
                const embed = new discord_js_1.EmbedBuilder()
                    .setColor('#000000')
                    .setTitle('❌ Commande introuvable')
                    .setDescription(`La commande \`${commandName}\` n'existe pas.`);
                return interaction.reply({ embeds: [embed], ephemeral: true });
            }
            const embed = new discord_js_1.EmbedBuilder()
                .setColor('#000000')
                .setTitle(`📋 Aide - /${command.data.name}`)
                .setDescription(command.data.description)
                .setTimestamp();
            return interaction.reply({ embeds: [embed] });
        }
        const embed = new discord_js_1.EmbedBuilder()
            .setColor('#000000')
            .setTitle('📋 Liste des commandes')
            .setDescription('Voici toutes les commandes disponibles:')
            .addFields({
            name: '🎫 **Tickets**',
            value: '`/ticket create` - Créer un ticket\n`/ticket close` - Fermer un ticket\n`/ticket setup` - Configurer le système',
            inline: false
        }, {
            name: '🎉 **Giveaways**',
            value: '`/giveaway start` - Créer un giveaway\n`/giveaway end` - Terminer un giveaway\n`/giveaway reroll` - Retirer les gagnants',
            inline: false
        }, {
            name: '🛡️ **Modération**',
            value: '`/ban` - Bannir un utilisateur\n`/kick` - Expulser un utilisateur\n`/timeout` - Mettre en timeout\n`/warn` - Avertir un utilisateur',
            inline: false
        }, {
            name: '⚙️ **Administration**',
            value: '`/setup` - Configurer le bot\n`/settings` - Voir les paramètres\n`/clear` - Supprimer des messages',
            inline: false
        })
            .setFooter({ text: 'Utilisez /help <commande> pour plus d\'informations' })
            .setTimestamp();
        await interaction.reply({ embeds: [embed] });
    }
};
exports.default = command;