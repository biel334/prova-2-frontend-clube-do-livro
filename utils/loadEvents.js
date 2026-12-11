import { loadModules, indexByName } from './loadModules.js'

/** app/Events/<Domínio>/*.js → { 'chat:join': Event, ... } */
export default async function loadEvents(eventsPath) {
    return indexByName(await loadModules(eventsPath), 'Event')
}
