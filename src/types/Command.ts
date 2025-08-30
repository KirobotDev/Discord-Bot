import {
    ChatInputCommandInteraction,
    SlashCommandBuilder,
    SlashCommandOptionsOnlyBuilder,
    SlashCommandSubcommandsOnlyBuilder,
    PermissionResolvable,
    InteractionResponse
} from 'discord.js';
import { DiscordBot } from '../index';

export interface Command {
    data: SlashCommandBuilder | SlashCommandOptionsOnlyBuilder | SlashCommandSubcommandsOnlyBuilder;
    permissions?: PermissionResolvable[];
    ownerOnly?: boolean;
    cooldown?: number;
    execute: (interaction: ChatInputCommandInteraction, client: DiscordBot) => Promise<void | InteractionResponse<boolean>>;
}
