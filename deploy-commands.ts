import { REST, Routes } from 'discord.js';
import { config } from 'dotenv';
import { readdir, stat } from 'fs/promises';
import { join } from 'path';

config();

const commands: any[] = [];

async function loadCommands() {
    const commandsPath = join(__dirname, 'src', 'commands');
    const commandFolders = await readdir(commandsPath);

    for (const folder of commandFolders) {
        const folderPath = join(commandsPath, folder);
        const folderStat = await stat(folderPath);

        if (folderStat.isDirectory()) {
            const commandFiles = await readdir(folderPath);

            for (const file of commandFiles) {
                if (file.endsWith('.ts')) {
                    const filePath = join(folderPath, file);
                    const { default: command } = await import(filePath);

                    if (command && command.data) {
                        commands.push(command.data.toJSON());
                        console.log(`✅ Commande chargée: ${command.data.name}`);
                    }
                }
            }
        }
    }
}

async function deployCommands() {
    if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID) {
        console.error('❌ Token ou Client ID manquant dans le fichier .env');
        return;
    }

    const rest = new REST().setToken(process.env.DISCORD_TOKEN);
    try {
        console.log('🔄 Déploiement des commandes slash...');
        await loadCommands();
        await rest.put(
            Routes.applicationCommands(process.env.CLIENT_ID),
            { body: commands }
        );
        console.log(`✅ ${commands.length} commandes slash déployées avec succès!`);
    } catch (error) {
        console.error('❌ Erreur lors du déploiement des commandes:', error);
    }
}

deployCommands();
