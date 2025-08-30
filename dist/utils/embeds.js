"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmbedUtils = void 0;
const discord_js_1 = require("discord.js");
class EmbedUtils {
    static success(title, description) {
        return new discord_js_1.EmbedBuilder()
            .setColor('#00FF00')
            .setTitle(`✅ ${title}`)
            .setDescription(description || null)
            .setTimestamp();
    }
    static error(title, description) {
        return new discord_js_1.EmbedBuilder()
            .setColor('#000000')
            .setTitle(`❌ ${title}`)
            .setDescription(description || null)
            .setTimestamp();
    }
    static info(title, description) {
        return new discord_js_1.EmbedBuilder()
            .setColor('#000000')
            .setTitle(`ℹ️ ${title}`)
            .setDescription(description || null)
            .setTimestamp();
    }
    static warning(title, description) {
        return new discord_js_1.EmbedBuilder()
            .setColor('#000000')
            .setTitle(`⚠️ ${title}`)
            .setDescription(description || null)
            .setTimestamp();
    }
    static giveaway(title, description, endsAt) {
        return new discord_js_1.EmbedBuilder()
            .setColor('#000000')
            .setTitle(`🎉 ${title}`)
            .setDescription(description)
            .addFields({ name: '⏰ Se termine', value: `<t:${Math.floor(endsAt.getTime() / 1000)}:R>`, inline: true }, { name: '🎁 Participez', value: 'Réagissez avec 🎉', inline: true })
            .setTimestamp(endsAt);
    }
}
exports.EmbedUtils = EmbedUtils;