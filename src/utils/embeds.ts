import { EmbedBuilder, ColorResolvable } from 'discord.js';

export class EmbedUtils {
    public static success(title: string, description?: string): EmbedBuilder {
        return new EmbedBuilder()
            .setColor('#000000' as ColorResolvable)
            .setTitle(`✅ ${title}`)
            .setDescription(description || null)
            .setTimestamp();
    }

    public static error(title: string, description?: string): EmbedBuilder {
        return new EmbedBuilder()
            .setColor('#000000' as ColorResolvable)
            .setTitle(`❌ ${title}`)
            .setDescription(description || null)
            .setTimestamp();
    }

    public static info(title: string, description?: string): EmbedBuilder {
        return new EmbedBuilder()
            .setColor('#000000' as ColorResolvable)
            .setTitle(`ℹ️ ${title}`)
            .setDescription(description || null)
            .setTimestamp();
    }

    public static warning(title: string, description?: string): EmbedBuilder {
        return new EmbedBuilder()
            .setColor('#000000' as ColorResolvable)
            .setTitle(`⚠️ ${title}`)
            .setDescription(description || null)
            .setTimestamp();
    }

    public static giveaway(title: string, description: string, endsAt: Date): EmbedBuilder {
        return new EmbedBuilder()
            .setColor('#000000' as ColorResolvable)
            .setTitle(`🎉 ${title}`)
            .setDescription(description)
            .addFields(
                { name: '⏰ Se termine', value: `<t:${Math.floor(endsAt.getTime() / 1000)}:R>`, inline: true },
                { name: '🎁 Participez', value: 'Réagissez avec 🎉', inline: true }
            )
            .setTimestamp(endsAt);
    }
}