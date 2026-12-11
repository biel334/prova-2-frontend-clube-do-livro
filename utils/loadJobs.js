import { loadModules, indexByName } from './loadModules.js'

/** app/Jobs/*.js → { SaveMessageJob: Job, ... } */
export default async function loadJobs(jobsPath) {
    return indexByName(await loadModules(jobsPath), 'Job')
}
