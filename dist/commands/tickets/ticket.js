"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const embeds_1 = require("../../utils/embeds");
const command = {
    data: new discord_js_1.SlashCommandBuilder()
        .setName('ticket')
        .setDescription('Gestion des tickets')
        .addSubcommand(subcommand => subcommand
        .setName('create')
        .setDescription('Créer un nouveau ticket')
        .addStringOption(option => option.setName('raison')
        .setDescription('Raison du ticket')
        .setRequired(true)))
        .addSubcommand(subcommand => subcommand
        .setName('close')
        .setDescription('Fermer le ticket actuel'))
        .addSubcommand(subcommand => subcommand
        .setName('setup')
        .setDescription('Configurer le système de tickets')
        .addChannelOption(option => option.setName('categorie')
        .setDescription('Catégorie pour les tickets')
        .addChannelTypes(discord_js_1.ChannelType.GuildCategory)
        .setRequired(true))
        .addRoleOption(option => option.setName('role-support')
        .setDescription('Rôle du support')
        .setRequired(true))),
    permissions: [discord_js_1.PermissionFlagsBits.ManageChannels],
    cooldown: 10,
    async execute(interaction, client) {
        const subcommand = interaction.options.getSubcommand();
        const guildData = await client.database.getGuildData(interaction.guildId);
        switch (subcommand) {
            case 'create':
                await handleCreateTicket(interaction, client, guildData);
                break;
            case 'close':
                await handleCloseTicket(interaction, client, guildData);
                break;
            case 'setup':
                await handleSetupTickets(interaction, client);
                break;
        }
    }
};
async function handleCreateTicket(interaction, client, guildData) {
    const reason = interaction.options.getString('raison');
    const guild = interaction.guild;
    // Vérifier si l'utilisateur a déjà un ticket ouvert
    const existingTicket = guildData.tickets.find((t) => t.userId === interaction.user.id && t.status === 'open');
    if (existingTicket) {
        const embed = embeds_1.EmbedUtils.error('Ticket déjà ouvert', 'Vous avez déjà un ticket ouvert. Veuillez le fermer avant d\'en créer un nouveau.');
        return interaction.reply({ embeds: [embed], ephemeral: true });
    }
    // Créer le channel du ticket
    const category = guild.channels.cache.get(guildData.settings.ticketCategory);
    const ticketChannel = await guild.channels.create({
        name: `ticket-${interaction.user.username}`,
        type: discord_js_1.ChannelType.GuildText,
        parent: category?.id,
        permissionOverwrites: [
            {
                id: guild.roles.everyone,
                deny: [discord_js_1.PermissionFlagsBits.ViewChannel]
            },
            {
                id: interaction.user.id,
                allow: [
                    discord_js_1.PermissionFlagsBits.ViewChannel,
                    discord_js_1.PermissionFlagsBits.SendMessages,
                    discord_js_1.PermissionFlagsBits.ReadMessageHistory
                ]
            }
        ]
    });
    // Ajouter les permissions au rôle support si configuré
    if (guildData.settings.supportRole) {
        await ticketChannel.permissionOverwrites.create(guildData.settings.supportRole, {
            ViewChannel: true,
            SendMessages: true,
            ReadMessageHistory: true,
            ManageMessages: true
        });
    }
    // Créer les données du ticket
    const ticketData = {
        id: ticketChannel.id,
        userId: interaction.user.id,
        channelId: ticketChannel.id,
        reason,
        status: 'open',
        createdAt: new Date().toISOString()
    };
    await client.database.addTicket(interaction.guildId, ticketData);
    // Bouton pour fermer le ticket
    const closeButton = new discord_js_1.ActionRowBuilder()
        .addComponents(new discord_js_1.ButtonBuilder()
        .setCustomId('close_ticket')
        .setLabel('🔒 Fermer le ticket')
        .setStyle(discord_js_1.ButtonStyle.Danger));
    const embed = embeds_1.EmbedUtils.info('🎫 Nouveau ticket')
        .setDescription(`**Utilisateur:** ${interaction.user}\n**Raison:** ${reason}`)
        .addFields({ name: '📝 Instructions', value: 'Un membre du support va vous aider sous peu. Décrivez votre problème en détail.', inline: false });
    await ticketChannel.send({
        content: `${interaction.user} Bienvenue dans votre ticket!`,
        embeds: [embed],
        components: [closeButton]
    });
    const successEmbed = embeds_1.EmbedUtils.success('Ticket créé', `Votre ticket a été créé avec succès: ${ticketChannel}`);
    await interaction.reply({ embeds: [successEmbed], ephemeral: true });
}
async function handleCloseTicket(interaction, client, guildData) {
    const channel = interaction.channel;
    // Vérifier si on est dans un ticket
    const ticket = guildData.tickets.find((t) => t.channelId === channel.id && t.status === 'open');
    if (!ticket) {
        const embed = embeds_1.EmbedUtils.error('Pas un ticket', 'Cette commande ne peut être utilisée que dans un ticket ouvert.');
        return interaction.reply({ embeds: [embed], ephemeral: true });
    }
    // Fermer le ticket dans la base de données
    await client.database.closeTicket(interaction.guildId, ticket.id);
    const embed = embeds_1.EmbedUtils.success('Ticket fermé', 'Ce ticket sera supprimé dans 10 secondes.');
    await interaction.reply({ embeds: [embed] });
    // Supprimer le channel après 10 secondes
    setTimeout(async () => {
        try {
            await channel.delete();
        }
        catch (error) {
            console.error('Erreur lors de la suppression du ticket:', error);
        }
    }, 10000);
}
async function handleSetupTickets(interaction, client) {
    const category = interaction.options.getChannel('categorie');
    const supportRole = interaction.options.getRole('role-support');
    const guildData = await client.database.getGuildData(interaction.guildId);
    guildData.settings.ticketCategory = category.id;
    guildData.settings.supportRole = supportRole.id;
    await client.database.updateGuildData(interaction.guildId, guildData);
    const embed = embeds_1.EmbedUtils.success('Configuration mise à jour', `**Catégorie:** ${category}\n**Rôle support:** ${supportRole}`);
    await interaction.reply({ embeds: [embed] });
}
exports.default = command;
