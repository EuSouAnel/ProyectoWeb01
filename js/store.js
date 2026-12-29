const LEGACY_KEY = 'mpu2027-stage1';
const LEGACY_MIGRATED_KEY = 'mpu2027-legacy-migrated';
let activeUserId = null;

const emptyData = {
  tasks: [], notes: [], diary: [], habits: {}, goals: [], photos: [],
  universitySchedule: [], customHabits: [], events: [], courseStatus: {},
  pensumVersion: 2
};

export function setUserId(userId) {
  if (!userId) throw new Error('No se identificó la cuenta activa.');
  activeUserId = userId;
}

function getUserKey() {
  if (!activeUserId) throw new Error('Primero debes iniciar sesión.');
  return `mpu2027-user-${activeUserId}`;
}

// Copia la agenda antigua a la primera cuenta que la abra, sin borrar el original.
export function migrateLegacyData() {
  const userKey = getUserKey();
  if (localStorage.getItem(userKey)) return false;
  if (localStorage.getItem(LEGACY_MIGRATED_KEY) === 'true') return false;
  const legacy = localStorage.getItem(LEGACY_KEY);
  if (!legacy) return false;
  try {
    JSON.parse(legacy);
    localStorage.setItem(userKey, legacy);
    localStorage.setItem(LEGACY_MIGRATED_KEY, 'true');
    return true;
  } catch {
    console.warn('Los datos locales anteriores no pudieron migrarse.');
    return false;
  }
}

export function load() {
  const key = getUserKey();
  try {
    const saved = JSON.parse(localStorage.getItem(key)) || {};
    return {
      ...emptyData,
      ...saved,
      tasks: Array.isArray(saved.tasks) ? saved.tasks : [],
      notes: Array.isArray(saved.notes) ? saved.notes : [],
      diary: Array.isArray(saved.diary) ? saved.diary : [],
      habits: saved.habits && typeof saved.habits === 'object' ? saved.habits : {},
      goals: Array.isArray(saved.goals) ? saved.goals : [],
      photos: Array.isArray(saved.photos) ? saved.photos : [],
      universitySchedule: Array.isArray(saved.universitySchedule) ? saved.universitySchedule : [],
      customHabits: Array.isArray(saved.customHabits) ? saved.customHabits : [],
      events: Array.isArray(saved.events) ? saved.events : [],
      courseStatus: saved.courseStatus && typeof saved.courseStatus === 'object' ? saved.courseStatus : {}
    };
  } catch {
    return { ...emptyData };
  }
}

export function save(data) {
  localStorage.setItem(getUserKey(), JSON.stringify(data));
}

export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function uid() {
  return crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
}
