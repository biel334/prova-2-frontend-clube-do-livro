import { loadModules, indexByName } from './loadModules.js'

/** app/Commands/*.js → cada um vira um subcomando do commander */
export default async function loadCommands(commandsPath, program) {
    const commands = Object.values(indexByName(await loadModules(commandsPath), 'Command'))

    for (const command of commands) {
        program
            .command(command.name)
            .description(command.description)
            .action(async () => {
                try {
                    await command.handle()
                    process.exit(0)
                } catch (error) {
                    console.error(error)
                    process.exit(1)
                }
            })
    }

    return commands
}
