export interface GuildData {
    id: string;
    name: string;
    prefix: string;
    tickets: TicketData[];
    giveaways: GiveawayData[];
    warnings: WarningData[];
    settings: GuildSettings;
}

export interface TicketData {
    id: string;
    userId: string;
    channelId: string;
    reason: string;
    status: 'open' | 'closed';
    createdAt: string;
    closedAt?: string;
    supportUserId?: string;
}

export interface GiveawayData {
    id: string;
    channelId: string;
    messageId: string;
    title: string;
    description: string;
    prize: string;
    duration: number;
    winnersCount: number;
    startedAt: string;
    endsAt: string;
    ended: boolean;
    participants: string[];
    winners: string[];
    hostId: string;
}

export interface WarningData {
    id: string;
    userId: string;
    moderatorId: string;
    reason: string;
    createdAt: string;
}

export interface GuildSettings {
    ticketCategory?: string;
    supportRole?: string;
    logChannel?: string;
    welcomeChannel?: string;
    autoRole?: string;
    mutedRole?: string;
}