"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadCommands = loadCommands;
const fs_1 = require("fs");
const path_1 = require("path");
async function loadCommands(client) {
    const commandsPath = (0, path_1.join)(__dirname, '..', 'commands');
    try {
        const commandFolders = await fs_1.promises.readdir(commandsPath);
        for (const folder of commandFolders) {
            const folderPath = (0, path_1.join)(commandsPath, folder);
            const stat = await fs_1.promises.stat(folderPath);
            if (stat.isDirectory()) {
                const commandFiles = await fs_1.promises.readdir(folderPath);
                for (const file of commandFiles) {
                    if (file.endsWith('.js')) { // Ne charger que les fichiers .js
                        const filePath = (0, path_1.join)(folderPath, file);
                        const commandModule = require(filePath); // Utiliser require au lieu de import
                        if (commandModule.default && commandModule.default.data) {
                            const command = commandModule.default;
                            client.commands.set(command.data.name, command);
                            console.log(`✅ Commande chargée: ${command.data.name}`);
                        }
                    }
                }
            }
        }
    }
    catch (error) {
        console.error('Erreur lors du chargement des commandes:', error);
    }
}
