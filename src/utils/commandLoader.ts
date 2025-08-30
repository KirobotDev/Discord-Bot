import { promises as fs } from 'fs';
import { join } from 'path';
import { DiscordBot } from '../index';
import { Command } from '../types/Command';

export async function loadCommands(client: DiscordBot): Promise<void> {
    const commandsPath = join(__dirname, '..', 'commands');

    try {
        const commandFolders = await fs.readdir(commandsPath);

        for (const folder of commandFolders) {
            const folderPath = join(commandsPath, folder);
            const stat = await fs.stat(folderPath);

            if (stat.isDirectory()) {
                const commandFiles = await fs.readdir(folderPath);

                for (const file of commandFiles) {
                    if (file.endsWith('.js')) { // Ne charger que les fichiers .js
                        const filePath = join(folderPath, file);
                        const commandModule = require(filePath); // Utiliser require au lieu de import

                        if (commandModule.default && commandModule.default.data) {
                            const command: Command = commandModule.default;
                            client.commands.set(command.data.name, command);
                            console.log(`✅ Commande chargée: ${command.data.name}`);
                        }
                    }
                }
            }
        }
    } catch (error) {
        console.error('Erreur lors du chargement des commandes:', error);
    }
}
