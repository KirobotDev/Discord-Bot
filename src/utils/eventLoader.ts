import { promises as fs } from 'fs';
import { join } from 'path';
import { DiscordBot } from '../index';

export async function loadEvents(client: DiscordBot): Promise<void> {
    const eventsPath = join(__dirname, '..', 'events');
    
    try {
        const eventFiles = await fs.readdir(eventsPath);
        
        for (const file of eventFiles) {
            if (file.endsWith('.ts') || file.endsWith('.js')) {
                const filePath = join(eventsPath, file);
                const event = await import(filePath);
                
                if (event.default) {
                    const eventName = file.split('.')[0];
                    if (event.default.once) {
                        client.once(eventName, (...args) => event.default.execute(...args, client));
                    } else {
                        client.on(eventName, (...args) => event.default.execute(...args, client));
                    }
                    console.log(`🔗 Événement chargé: ${eventName}`);
                }
            }
        }
    } catch (error) {
        console.error('Erreur lors du chargement des événements:', error);
    }
}