"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
exports.default = {
    name: 'ready',
    once: true,
    async execute(client) {
        console.log(`🚀 ${client.user?.tag} est maintenant en ligne!`);
        console.log(`📊 Connecté sur ${client.guilds.cache.size} serveur(s)`);
        client.user?.setActivity({
            name: `${client.guilds.cache.size} serveurs | /help`,
            type: discord_js_1.ActivityType.Watching
        });
        setInterval(() => {
            const activities = [
                { name: `${client.guilds.cache.size} serveurs`, type: discord_js_1.ActivityType.Watching },
                { name: `les tickets`, type: discord_js_1.ActivityType.Listening },
                { name: `les giveaways`, type: discord_js_1.ActivityType.Competing },
                { name: `/help pour l'aide`, type: discord_js_1.ActivityType.Playing }
            ];
            const randomActivity = activities[Math.floor(Math.random() * activities.length)];
            client.user?.setActivity(randomActivity);
        }, 30000);
    }
};
