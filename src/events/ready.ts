import { Client, ActivityType } from 'discord.js';
import { DiscordBot } from '../index';

export default {
    name: 'ready',
    once: true,
    async execute(client: DiscordBot) {
        console.log(`🚀 ${client.user?.tag} est maintenant en ligne!`);
        console.log(`📊 Connecté sur ${client.guilds.cache.size} serveur(s)`);
        
        client.user?.setActivity({
            name: `${client.guilds.cache.size} serveurs | /help`,
            type: ActivityType.Watching
        });

        setInterval(() => {
            const activities = [
                { name: `${client.guilds.cache.size} serveurs`, type: ActivityType.Watching },
                { name: `les tickets`, type: ActivityType.Listening },
                { name: `les giveaways`, type: ActivityType.Competing },
                { name: `/help pour l'aide`, type: ActivityType.Playing }
            ];
            
            const randomActivity = activities[Math.floor(Math.random() * activities.length)];
            client.user?.setActivity(randomActivity);
        }, 30000);
    }
};