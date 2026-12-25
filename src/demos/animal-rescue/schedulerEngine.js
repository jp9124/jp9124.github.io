// Faithful JavaScript port of jp9124/animal-rescue-scheduler (v2.0)
// Includes: seed dataset, species rules, Greedy & Optimal (Branch & Bound)
// schedulers, ConflictResolver, Main/Backup lane partitioner, and TXT/CSV/ICS formatters.

export const ANIMALS = [
  { id: 1, nickname: 'Loner', species: 'coyote' },
  { id: 2, nickname: 'Biter', species: 'coyote' },
  { id: 3, nickname: 'Bitter', species: 'coyote' },
  { id: 4, nickname: 'Pencil', species: 'coyote' },
  { id: 5, nickname: 'Eraser', species: 'coyote' },
  { id: 6, nickname: 'Annie, Oliver and Mowgli', species: 'fox' },
  { id: 7, nickname: 'Slinky', species: 'fox' },
  { id: 8, nickname: 'Spike', species: 'porcupine' },
  { id: 9, nickname: 'Javelin', species: 'porcupine' },
  { id: 10, nickname: 'Gatekeeper', species: 'porcupine' },
  { id: 11, nickname: 'Sunshine', species: 'porcupine' },
  { id: 12, nickname: 'Shadow', species: 'porcupine' },
  { id: 13, nickname: 'Boots', species: 'coyote' },
  { id: 14, nickname: 'Spin', species: 'coyote' },
  { id: 15, nickname: 'Spot', species: 'coyote' },
];

export const TASKS = [
  { id: 1, description: 'Kit feeding', duration: 30, maxWindow: 2 },
  { id: 2, description: 'Rebandage leg wound', duration: 20, maxWindow: 1 },
  { id: 3, description: 'Apply burn ointment', duration: 10, maxWindow: 3 },
  { id: 4, description: 'Administer antibiotics', duration: 5, maxWindow: 1 },
  { id: 5, description: 'Flush neck wound', duration: 25, maxWindow: 1 },
  { id: 6, description: 'Give vitamin injection', duration: 5, maxWindow: 5 },
  { id: 7, description: 'Give fluid injection', duration: 10, maxWindow: 1 },
  { id: 8, description: 'Eyedrops', duration: 25, maxWindow: 1 },
  { id: 9, description: 'Inspect broken leg', duration: 5, maxWindow: 2 },
  { id: 10, description: 'Mange treatment', duration: 15, maxWindow: 4 },
];

export const ANIMAL_BY_ID = Object.fromEntries(ANIMALS.map((a) => [a.id, a]));
export const TASK_BY_ID = Object.fromEntries(TASKS.map((t) => [t.id, t]));

export function createDefaultTreatments() {
  return [
    { id: 1, animalId: 6, taskId: 1, startHour: 0 },
    { id: 2, animalId: 6, taskId: 1, startHour: 2 },
    { id: 3, animalId: 6, taskId: 1, startHour: 4 },
    { id: 4, animalId: 6, taskId: 1, startHour: 6 },
    { id: 5, animalId: 6, taskId: 1, startHour: 8 },
    { id: 6, animalId: 6, taskId: 1, startHour: 10 },
    { id: 7, animalId: 6, taskId: 1, startHour: 12 },
    { id: 8, animalId: 6, taskId: 1, startHour: 14 },
    { id: 9, animalId: 6, taskId: 1, startHour: 16 },
    { id: 10, animalId: 6, taskId: 1, startHour: 18 },
    { id: 11, animalId: 6, taskId: 1, startHour: 20 },
    { id: 12, animalId: 6, taskId: 1, startHour: 22 },
    { id: 13, animalId: 1, taskId: 8, startHour: 22 },
    { id: 14, animalId: 2, taskId: 9, startHour: 13 },
    { id: 15, animalId: 2, taskId: 8, startHour: 13 },
    { id: 16, animalId: 3, taskId: 6, startHour: 13 },
    { id: 17, animalId: 4, taskId: 6, startHour: 13 },
    { id: 18, animalId: 5, taskId: 5, startHour: 13 },
    { id: 19, animalId: 7, taskId: 2, startHour: 19 },
    { id: 20, animalId: 8, taskId: 5, startHour: 6 },
    { id: 21, animalId: 8, taskId: 4, startHour: 6 },
    { id: 22, animalId: 8, taskId: 4, startHour: 18 },
    { id: 23, animalId: 9, taskId: 8, startHour: 22 },
    { id: 24, animalId: 10, taskId: 6, startHour: 23 },
    { id: 25, animalId: 11, taskId: 10, startHour: 23 },
    { id: 26, animalId: 12, taskId: 3, startHour: 23 },
    { id: 27, animalId: 13, taskId: 7, startHour: 22 },
    { id: 28, animalId: 14, taskId: 10, startHour: 13 },
    { id: 29, animalId: 15, taskId: 10, startHour: 13 },
  ];
}

export const SPECIES_ORDER = ['coyote', 'fox', 'porcupine', 'raccoon', 'beaver'];

export const SPECIES_RULES = {
  coyote: {
    singular: 'coyote',
    plural: 'coyotes',
    feedStart: 19,
    feedWindow: 3,
    feedPerAnimal: 5,
    prepMinutes: 10,
    cageCleanMinutes: 5,
  },
  fox: {
    singular: 'fox',
    plural: 'foxes',
    feedStart: 0,
    feedWindow: 3,
    feedPerAnimal: 5,
    prepMinutes: 5,
    cageCleanMinutes: 5,
  },
  porcupine: {
    singular: 'porcupine',
    plural: 'porcupines',
    feedStart: 19,
    feedWindow: 3,
    feedPerAnimal: 5,
    prepMinutes: 0,
    cageCleanMinutes: 10,
  },
  raccoon: {
    singular: 'raccoon',
    plural: 'raccoons',
    feedStart: 0,
    feedWindow: 3,
    feedPerAnimal: 5,
    prepMinutes: 0,
    cageCleanMinutes: 5,
  },
  beaver: {
    singular: 'beaver',
    plural: 'beavers',
    feedStart: 8,
    feedWindow: 3,
    feedPerAnimal: 5,
    prepMinutes: 0,
    cageCleanMinutes: 5,
  },
};

const CATEGORY_RANK = { MEDICAL: 0, FEEDING: 1, CLEANING: 2 };

export function formatHour(hour) {
  const h = ((hour % 24) + 24) % 24;
  if (h === 0) return '12 AM';
  if (h < 12) return `${h} AM`;
  if (h === 12) return '12 PM';
  return `${h - 12} PM`;
}

export function formatDuration(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${m} min`;
}

export function getAllowedHours(startHour, windowHours) {
  const hours = [];
  for (let i = 0; i < windowHours; i++) {
    hours.push((startHour + i) % 24);
  }
  return hours;
}

export function createAllTasks(animals, treatments) {
  const tasks = [];

  // 1. Medical tasks
  for (const tr of treatments) {
    const animal = ANIMAL_BY_ID[tr.animalId];
    const taskDef = TASK_BY_ID[tr.taskId];
    if (!animal || !taskDef) continue;
    tasks.push({
      uid: `med-${tr.id}`,
      category: 'MEDICAL',
      treatmentId: tr.id,
      treatment: tr,
      description: taskDef.description,
      animalNames: animal.nickname,
      label: `${taskDef.description} (${animal.nickname})`,
      startHour: tr.startHour,
      windowHours: taskDef.maxWindow,
      allowedHours: getAllowedHours(tr.startHour, taskDef.maxWindow),
      totalMinutes: taskDef.duration,
      quantity: 1,
    });
  }

  // 2. Feeding tasks (exclude animals with a treatment containing "feed")
  const fedByTreatment = new Set(
    treatments
      .filter((tr) =>
        (TASK_BY_ID[tr.taskId]?.description || '').toLowerCase().includes('feed'),
      )
      .map((tr) => tr.animalId),
  );

  for (const species of SPECIES_ORDER) {
    const group = animals.filter(
      (a) => a.species === species && !fedByTreatment.has(a.id),
    );
    if (group.length === 0) continue;
    const rule = SPECIES_RULES[species];
    const names = group.map((a) => a.nickname);
    const desc = `Feed ${group.length === 1 ? rule.singular : rule.plural}`;
    tasks.push({
      uid: `feed-${species}`,
      category: 'FEEDING',
      species,
      description: desc,
      animalNames: names.join(', '),
      animalsList: names,
      label: `${desc} (${names.join(', ')})`,
      startHour: rule.feedStart,
      windowHours: rule.feedWindow,
      allowedHours: getAllowedHours(rule.feedStart, rule.feedWindow),
      prepMinutes: rule.prepMinutes,
      feedPerAnimal: rule.feedPerAnimal,
      totalMinutes: rule.prepMinutes + group.length * rule.feedPerAnimal,
      quantity: group.length,
    });
  }

  // 3. Cage cleaning tasks
  for (const animal of animals) {
    const rule = SPECIES_RULES[animal.species];
    tasks.push({
      uid: `clean-${animal.id}`,
      category: 'CLEANING',
      description: 'Clean cage',
      animalNames: animal.nickname,
      label: `Clean cage (${animal.nickname})`,
      startHour: 0,
      windowHours: 24,
      allowedHours: getAllowedHours(0, 24),
      totalMinutes: rule.cageCleanMinutes,
      quantity: 0,
    });
  }

  return tasks;
}

function compareSchedulingOrder(a, b) {
  if (a.windowHours !== b.windowHours) return a.windowHours - b.windowHours;
  if (CATEGORY_RANK[a.category] !== CATEGORY_RANK[b.category]) {
    return CATEGORY_RANK[a.category] - CATEGORY_RANK[b.category];
  }
  if (a.startHour !== b.startHour) return a.startHour - b.startHour;
  return b.totalMinutes - a.totalMinutes;
}

function createEmptySlots() {
  return Array.from({ length: 24 }, (_, hour) => ({
    hour,
    backupRequired: false,
    usedMinutes: 0,
    entries: [],
  }));
}

function slotCapacity(slot) {
  return slot.backupRequired ? 120 : 60;
}

function slotAvailable(slot) {
  return slotCapacity(slot) - slot.usedMinutes;
}

function makeEntryFromTask(task, minutes, quantity, animalNamesOverride) {
  const names = animalNamesOverride || task.animalNames;
  return {
    uid: `${task.uid}-${Math.random().toString(36).slice(2, 7)}`,
    category: task.category,
    treatmentId: task.treatmentId || null,
    description: task.description,
    animalNames: names,
    label: `${task.description} (${names})`,
    minutes,
    quantity,
  };
}

function planTaskPlacement(task, slots) {
  // Whole placement first
  for (const h of task.allowedHours) {
    if (slotAvailable(slots[h]) >= task.totalMinutes) {
      return [
        {
          hour: h,
          entry: makeEntryFromTask(task, task.totalMinutes, task.quantity),
        },
      ];
    }
  }

  // Feeding tasks can be split across their 3-hour window (each split pays prep)
  if (task.category === 'FEEDING') {
    let remaining = task.quantity;
    let cursor = 0;
    const placements = [];
    for (const h of task.allowedHours) {
      if (remaining <= 0) break;
      const avail = slotAvailable(slots[h]);
      const feedable =
        avail >= task.prepMinutes + task.feedPerAnimal
          ? Math.floor((avail - task.prepMinutes) / task.feedPerAnimal)
          : 0;
      const take = Math.min(remaining, feedable);
      if (take > 0) {
        const subset = task.animalsList.slice(cursor, cursor + take);
        const mins = task.prepMinutes + take * task.feedPerAnimal;
        placements.push({
          hour: h,
          entry: makeEntryFromTask(task, mins, take, subset.join(', ')),
        });
        cursor += take;
        remaining -= take;
      }
    }
    if (remaining === 0) return placements;
  }

  return null;
}

function computeScheduleMetrics(slots) {
  let workMinutes = 0;
  let freeMinutes = 0;
  let fullHours = 0;
  let emptyHours = 0;
  const backupHours = [];

  for (const slot of slots) {
    const avail = slotAvailable(slot);
    workMinutes += slot.usedMinutes;
    freeMinutes += avail;
    if (avail === 0) fullHours++;
    if (slot.entries.length === 0) emptyHours++;
    if (slot.backupRequired) backupHours.push(slot.hour);
  }

  return {
    slots,
    workMinutes,
    freeMinutes,
    fullHours,
    emptyHours,
    backupHours,
  };
}

function findMovableTreatmentIds(failedTask, slots, remainingTasks) {
  const ids = new Set();
  if (failedTask.treatmentId) ids.add(failedTask.treatmentId);
  const allowedSet = new Set(failedTask.allowedHours);

  for (const h of failedTask.allowedHours) {
    for (const e of slots[h].entries) {
      if (e.treatmentId) ids.add(e.treatmentId);
    }
  }
  for (const t of remainingTasks) {
    if (
      t.treatmentId &&
      t.allowedHours.every((h) => allowedSet.has(h))
    ) {
      ids.add(t.treatmentId);
    }
  }
  return Array.from(ids);
}

// ── Strategy A: Greedy (Fast) ──
export function scheduleGreedy(animals, treatments) {
  const allTasks = createAllTasks(animals, treatments).sort(
    compareSchedulingOrder,
  );
  const slots = createEmptySlots();

  for (let i = 0; i < allTasks.length; i++) {
    const task = allTasks[i];
    let placements = planTaskPlacement(task, slots);

    while (!placements) {
      // Pick allowed hour without backup that has max available minutes
      let bestHour = -1;
      let bestAvail = -1;
      for (const h of task.allowedHours) {
        if (!slots[h].backupRequired) {
          const avail = slotAvailable(slots[h]);
          if (avail > bestAvail) {
            bestAvail = avail;
            bestHour = h;
          }
        }
      }
      if (bestHour === -1) {
        return {
          ok: false,
          failedTask: task,
          movableTreatmentIds: findMovableTreatmentIds(
            task,
            slots,
            allTasks.slice(i + 1),
          ),
          reason: `Not enough volunteer capacity to schedule "${task.label}" (${task.totalMinutes} min) within ${task.allowedHours.map(formatHour).join(', ')} even with backup volunteers.`,
        };
      }
      slots[bestHour].backupRequired = true;
      placements = planTaskPlacement(task, slots);
    }

    for (const p of placements) {
      slots[p.hour].entries.push(p.entry);
      slots[p.hour].usedMinutes += p.entry.minutes;
    }
  }

  return { ok: true, schedule: computeScheduleMetrics(slots) };
}

// ── Strategy B: Optimal (Branch & Bound) ──
function isBetterObj(a, b) {
  if (!b) return true;
  if (a.backups !== b.backups) return a.backups < b.backups;
  if (a.extraPrep !== b.extraPrep) return a.extraPrep < b.extraPrep;
  return a.splits < b.splits;
}

export function scheduleOptimal(animals, treatments) {
  const allTasks = createAllTasks(animals, treatments);
  const constrained = allTasks
    .filter((t) => t.category !== 'CLEANING')
    .sort(compareSchedulingOrder);
  const cleanings = allTasks
    .filter((t) => t.category === 'CLEANING')
    .sort((a, b) => b.totalMinutes - a.totalMinutes);

  // Warm-start with Greedy
  const greedyRes = scheduleGreedy(animals, treatments);
  let bestObj = null;
  let bestSlots = null;

  if (greedyRes.ok) {
    const gSlots = greedyRes.schedule.slots;
    // Count feeding splits & extra prep in greedy result
    const feedCounts = {};
    let extraPrep = 0;
    let splits = 0;
    for (const s of gSlots) {
      for (const e of s.entries) {
        if (e.category === 'FEEDING') {
          feedCounts[e.description] = (feedCounts[e.description] || 0) + 1;
        }
      }
    }
    for (const t of constrained) {
      if (t.category === 'FEEDING') {
        const c = feedCounts[t.description] || 1;
        if (c > 1) {
          splits += c - 1;
          extraPrep += (c - 1) * t.prepMinutes;
        }
      }
    }
    bestObj = {
      backups: greedyRes.schedule.backupHours.length,
      extraPrep,
      splits,
    };
    bestSlots = gSlots;
    if (bestObj.backups === 0 && bestObj.extraPrep === 0 && bestObj.splits === 0) {
      return greedyRes;
    }
  }

  const suffixMin = new Array(constrained.length + 1).fill(0);
  const totalCleaningMin = cleanings.reduce((s, c) => s + c.totalMinutes, 0);
  suffixMin[constrained.length] = totalCleaningMin;
  for (let i = constrained.length - 1; i >= 0; i--) {
    suffixMin[i] = suffixMin[i + 1] + constrained[i].totalMinutes;
  }

  const used = new Int32Array(24);
  const backup = new Uint8Array(24);
  const assigned = new Array(constrained.length);
  let nodes = 0;
  const MAX_NODES = 120000;

  function packCleanings(baseUsed, baseBackup) {
    const u = Int32Array.from(baseUsed);
    const b = Uint8Array.from(baseBackup);
    const cleanAssign = new Array(cleanings.length);
    let backups = 0;
    for (let h = 0; h < 24; h++) if (b[h]) backups++;

    for (let i = 0; i < cleanings.length; i++) {
      const c = cleanings[i];
      let placed = -1;
      for (let h = 0; h < 24; h++) {
        const cap = b[h] ? 120 : 60;
        if (u[h] + c.totalMinutes <= cap) {
          placed = h;
          break;
        }
      }
      if (placed === -1) {
        let minUsed = Infinity;
        for (let h = 0; h < 24; h++) {
          if (!b[h] && u[h] + c.totalMinutes <= 120 && u[h] < minUsed) {
            minUsed = u[h];
            placed = h;
          }
        }
        if (placed === -1) return null;
        b[placed] = 1;
        backups++;
      }
      u[placed] += c.totalMinutes;
      cleanAssign[i] = placed;
    }
    return { backups, cleanAssign, b };
  }

  function buildSlotsFromState(cleanAssign, finalBackup) {
    const slots = createEmptySlots();
    for (let h = 0; h < 24; h++) {
      slots[h].backupRequired = finalBackup[h] === 1;
    }
    for (let i = 0; i < constrained.length; i++) {
      for (const p of assigned[i]) {
        slots[p.hour].entries.push(p.entry);
        slots[p.hour].usedMinutes += p.entry.minutes;
      }
    }
    for (let i = 0; i < cleanings.length; i++) {
      const c = cleanings[i];
      const h = cleanAssign[i];
      slots[h].entries.push(makeEntryFromTask(c, c.totalMinutes, 0));
      slots[h].usedMinutes += c.totalMinutes;
    }
    return slots;
  }

  function dfs(idx, curBackups, curExtraPrep, curSplits) {
    if (nodes++ > MAX_NODES) return;

    if (
      bestObj &&
      !isBetterObj(
        { backups: curBackups, extraPrep: curExtraPrep, splits: curSplits },
        bestObj,
      )
    ) {
      return;
    }

    // Global capacity lower bound
    let freeNoNew = 0;
    let freeTotal = 0;
    for (let h = 0; h < 24; h++) {
      freeNoNew += (backup[h] ? 120 : 60) - used[h];
      freeTotal += 120 - used[h];
    }
    if (suffixMin[idx] > freeTotal) return;
    if (suffixMin[idx] > freeNoNew) {
      const extraNeeded = Math.ceil((suffixMin[idx] - freeNoNew) / 60);
      if (bestObj && curBackups + extraNeeded > bestObj.backups) return;
    }

    if (idx === constrained.length) {
      const packed = packCleanings(used, backup);
      if (!packed) return;
      const cand = {
        backups: packed.backups,
        extraPrep: curExtraPrep,
        splits: curSplits,
      };
      if (isBetterObj(cand, bestObj)) {
        bestObj = cand;
        bestSlots = buildSlotsFromState(packed.cleanAssign, packed.b);
      }
      return;
    }

    // Forward check remaining non-feeding tasks
    for (let j = idx; j < constrained.length; j++) {
      const t = constrained[j];
      if (t.category === 'FEEDING') continue;
      let canFit = false;
      for (const h of t.allowedHours) {
        if (used[h] + t.totalMinutes <= 120) {
          canFit = true;
          break;
        }
      }
      if (!canFit) return;
    }

    const task = constrained[idx];

    // Candidate whole placements: zero-new-backup hours first (best fit), then backup-opening hours
    const noBackupHours = [];
    const needBackupHours = [];
    for (const h of task.allowedHours) {
      const cap = backup[h] ? 120 : 60;
      if (used[h] + task.totalMinutes <= cap) {
        noBackupHours.push(h);
      } else if (!backup[h] && used[h] + task.totalMinutes <= 120) {
        needBackupHours.push(h);
      }
    }
    noBackupHours.sort(
      (a, b) =>
        (backup[a] ? 120 : 60) - used[a] - ((backup[b] ? 120 : 60) - used[b]),
    );
    needBackupHours.sort((a, b) => used[a] - used[b]);

    for (const h of noBackupHours) {
      used[h] += task.totalMinutes;
      assigned[idx] = [
        { hour: h, entry: makeEntryFromTask(task, task.totalMinutes, task.quantity) },
      ];
      dfs(idx + 1, curBackups, curExtraPrep, curSplits);
      used[h] -= task.totalMinutes;
    }

    // Feeding split without new backups
    if (task.category === 'FEEDING') {
      const splitNoBackup = tryGreedySplitOnArrays(task, used, backup, false);
      if (splitNoBackup) {
        const addedSplits = splitNoBackup.length - 1;
        const addedPrep = addedSplits * task.prepMinutes;
        for (const p of splitNoBackup) used[p.hour] += p.entry.minutes;
        assigned[idx] = splitNoBackup;
        dfs(
          idx + 1,
          curBackups,
          curExtraPrep + addedPrep,
          curSplits + addedSplits,
        );
        for (const p of splitNoBackup) used[p.hour] -= p.entry.minutes;
      }
    }

    for (const h of needBackupHours) {
      backup[h] = 1;
      used[h] += task.totalMinutes;
      assigned[idx] = [
        { hour: h, entry: makeEntryFromTask(task, task.totalMinutes, task.quantity) },
      ];
      dfs(idx + 1, curBackups + 1, curExtraPrep, curSplits);
      used[h] -= task.totalMinutes;
      backup[h] = 0;
    }

    // Feeding split allowing backups
    if (task.category === 'FEEDING') {
      const splitWithBackup = tryGreedySplitOnArrays(task, used, backup, true);
      if (splitWithBackup) {
        const opened = [];
        for (const p of splitWithBackup) {
          used[p.hour] += p.entry.minutes;
          if (!backup[p.hour] && used[p.hour] > 60) {
            backup[p.hour] = 1;
            opened.push(p.hour);
          }
        }
        const addedSplits = splitWithBackup.length - 1;
        const addedPrep = addedSplits * task.prepMinutes;
        assigned[idx] = splitWithBackup;
        dfs(
          idx + 1,
          curBackups + opened.length,
          curExtraPrep + addedPrep,
          curSplits + addedSplits,
        );
        for (const p of splitWithBackup) used[p.hour] -= p.entry.minutes;
        for (const h of opened) backup[h] = 0;
      }
    }
  }

  dfs(0, 0, 0, 0);

  if (bestSlots) {
    return { ok: true, schedule: computeScheduleMetrics(bestSlots) };
  }
  return greedyRes;
}

function tryGreedySplitOnArrays(task, used, backup, allowNewBackup) {
  let remaining = task.quantity;
  let cursor = 0;
  const placements = [];
  for (const h of task.allowedHours) {
    if (remaining <= 0) break;
    const cap = allowNewBackup || backup[h] ? 120 : 60;
    const avail = cap - used[h];
    const feedable =
      avail >= task.prepMinutes + task.feedPerAnimal
        ? Math.floor((avail - task.prepMinutes) / task.feedPerAnimal)
        : 0;
    const take = Math.min(remaining, feedable);
    if (take > 0) {
      const subset = task.animalsList.slice(cursor, cursor + take);
      const mins = task.prepMinutes + take * task.feedPerAnimal;
      placements.push({
        hour: h,
        entry: makeEntryFromTask(task, mins, take, subset.join(', ')),
      });
      cursor += take;
      remaining -= take;
    }
  }
  return remaining === 0 && placements.length > 1 ? placements : null;
}

export function runScheduler(animals, treatments, strategy = 'optimal') {
  return strategy === 'greedy'
    ? scheduleGreedy(animals, treatments)
    : scheduleOptimal(animals, treatments);
}

// ── Conflict Resolver (suggests minimal 1- or 2-treatment moves) ──
function circularDistance(a, b) {
  const diff = Math.abs(a - b);
  return Math.min(diff, 24 - diff);
}

function hoursByProximity(origin) {
  const hours = [];
  for (let d = 1; d <= 12; d++) {
    hours.push((origin + d) % 24);
    if (d < 12) hours.push((origin - d + 24) % 24);
  }
  return hours;
}

export function suggestConflictFixes(
  animals,
  treatments,
  movableTreatmentIds,
  strategy = 'optimal',
  maxSuggestions = 3,
) {
  const suggestions = [];
  const movable = treatments.filter((t) => movableTreatmentIds.includes(t.id));

  // 1. Single-treatment moves
  for (const tr of movable) {
    const animal = ANIMAL_BY_ID[tr.animalId];
    const taskDef = TASK_BY_ID[tr.taskId];
    const label = `${taskDef.description} (${animal.nickname})`;
    for (const newHour of hoursByProximity(tr.startHour)) {
      const nextTreatments = treatments.map((t) =>
        t.id === tr.id ? { ...t, startHour: newHour } : t,
      );
      const res = runScheduler(animals, nextTreatments, 'greedy');
      if (res.ok) {
        const shift = circularDistance(tr.startHour, newHour);
        const backups = res.schedule.backupHours.length;
        suggestions.push({
          moves: [
            {
              treatmentId: tr.id,
              label,
              fromHour: tr.startHour,
              toHour: newHour,
            },
          ],
          backups,
          totalShift: shift,
          summary: `Move ${label}: ${formatHour(tr.startHour)} -> ${formatHour(newHour)} (${backups} backup ${backups === 1 ? 'hour' : 'hours'}, ${shift}h shift)`,
        });
        if (backups === 0) break;
      }
    }
  }

  // 2. Fallback to two-treatment moves if no single move worked
  if (suggestions.length === 0 && movable.length >= 2) {
    const subset = movable.slice(0, 6);
    const loadByHour = new Array(24).fill(0);
    for (const t of treatments) {
      loadByHour[t.startHour] += TASK_BY_ID[t.taskId]?.duration || 0;
    }
    const quietHours = Array.from({ length: 24 }, (_, h) => h)
      .sort((a, b) => loadByHour[a] - loadByHour[b])
      .slice(0, 6);

    for (let i = 0; i < subset.length && suggestions.length < 6; i++) {
      for (let j = i + 1; j < subset.length && suggestions.length < 6; j++) {
        const t1 = subset[i];
        const t2 = subset[j];
        for (const h1 of quietHours) {
          for (const h2 of quietHours) {
            if (h1 === t1.startHour || h2 === t2.startHour) continue;
            const nextTreatments = treatments.map((t) => {
              if (t.id === t1.id) return { ...t, startHour: h1 };
              if (t.id === t2.id) return { ...t, startHour: h2 };
              return t;
            });
            const res = runScheduler(animals, nextTreatments, 'greedy');
            if (res.ok) {
              const l1 = `${TASK_BY_ID[t1.taskId].description} (${ANIMAL_BY_ID[t1.animalId].nickname})`;
              const l2 = `${TASK_BY_ID[t2.taskId].description} (${ANIMAL_BY_ID[t2.animalId].nickname})`;
              const shift =
                circularDistance(t1.startHour, h1) +
                circularDistance(t2.startHour, h2);
              const backups = res.schedule.backupHours.length;
              suggestions.push({
                moves: [
                  { treatmentId: t1.id, label: l1, fromHour: t1.startHour, toHour: h1 },
                  { treatmentId: t2.id, label: l2, fromHour: t2.startHour, toHour: h2 },
                ],
                backups,
                totalShift: shift,
                summary: `Move ${l1} (${formatHour(t1.startHour)} -> ${formatHour(h1)}) & ${l2} (${formatHour(t2.startHour)} -> ${formatHour(h2)}) (${backups} backup, ${shift}h shift)`,
              });
              break;
            }
          }
        }
      }
    }
  }

  suggestions.sort((a, b) => {
    if (a.moves.length !== b.moves.length) return a.moves.length - b.moves.length;
    if (a.backups !== b.backups) return a.backups - b.backups;
    return a.totalShift - b.totalShift;
  });

  // Re-evaluate top suggestions with chosen strategy if optimal
  return suggestions.slice(0, maxSuggestions).map((s) => {
    if (strategy !== 'optimal') return s;
    const nextTreatments = treatments.map((t) => {
      const m = s.moves.find((mv) => mv.treatmentId === t.id);
      return m ? { ...t, startHour: m.toHour } : t;
    });
    const res = runScheduler(animals, nextTreatments, 'optimal');
    if (!res.ok) return s;
    const backups = res.schedule.backupHours.length;
    const m0 = s.moves[0];
    return {
      ...s,
      backups,
      summary:
        s.moves.length === 1
          ? `Move ${m0.label}: ${formatHour(m0.fromHour)} -> ${formatHour(m0.toHour)} (${backups} backup ${backups === 1 ? 'hour' : 'hours'}, ${s.totalShift}h shift)`
          : s.summary,
    };
  });
}

// ── Two-lane Main/Backup Partitioner (subset-sum DP) ──
export function partitionBackupSlot(entries) {
  // Fast greedy attempt first
  const main = [];
  const backup = [];
  let mainSum = 0;
  let backupSum = 0;
  let greedyOk = true;

  for (const e of entries) {
    if (mainSum + e.minutes <= 60) {
      main.push(e);
      mainSum += e.minutes;
    } else if (backupSum + e.minutes <= 60) {
      backup.push(e);
      backupSum += e.minutes;
    } else {
      greedyOk = false;
      break;
    }
  }
  if (greedyOk) return { main, backup, mainSum, backupSum };

  // Exact subset-sum DP to find a subset <= 60 whose complement is also <= 60
  const total = entries.reduce((s, e) => s + e.minutes, 0);
  const dp = new Array(61).fill(null);
  dp[0] = [];
  for (let i = 0; i < entries.length; i++) {
    const mins = entries[i].minutes;
    for (let s = 60; s >= mins; s--) {
      if (!dp[s] && dp[s - mins]) {
        dp[s] = [...dp[s - mins], i];
      }
    }
  }

  for (let s = 60; s >= 0; s--) {
    if (dp[s] && total - s <= 60) {
      const mainSet = new Set(dp[s]);
      const dpMain = entries.filter((_, i) => mainSet.has(i));
      const dpBackup = entries.filter((_, i) => !mainSet.has(i));
      return {
        main: dpMain,
        backup: dpBackup,
        mainSum: s,
        backupSum: total - s,
      };
    }
  }

  // Fallback
  return { main, backup, mainSum, backupSum };
}

// ── Export Formatters (.txt, .csv, .ics) ──
export function formatScheduleText(schedule, dateLabel) {
  const lines = [];
  lines.push(`Schedule for ${dateLabel}`);
  lines.push('');

  const pad = (str, len) => String(str).padEnd(len, ' ');
  const taskCol = Math.max(
    42,
    ...schedule.slots.flatMap((s) => s.entries.map((e) => e.label.length + 2)),
  );
  const header = `${pad('Time', 10)} | ${pad('Task', taskCol)} | ${pad('Qty', 4)} | ${pad('Spent', 9)} | Free`;
  lines.push(header);
  lines.push('-'.repeat(header.length + 4));

  for (const slot of schedule.slots) {
    const timeLabel = `${formatHour(slot.hour)}${slot.backupRequired ? ' *' : ''}`;
    const avail = slotAvailable(slot);
    if (slot.entries.length === 0) {
      lines.push(
        `${pad(timeLabel, 10)} | ${pad('(No tasks scheduled)', taskCol)} | ${pad('-', 4)} | ${pad('0 min', 9)} | ${avail} min`,
      );
    } else {
      slot.entries.forEach((e, idx) => {
        const qty = e.quantity > 0 ? String(e.quantity) : '-';
        lines.push(
          `${pad(idx === 0 ? timeLabel : '', 10)} | ${pad(e.label, taskCol)} | ${pad(qty, 4)} | ${pad(`${e.minutes} min`, 9)} | ${idx === 0 ? `${avail} min` : ''}`,
        );
      });
    }
  }

  lines.push('');
  if (schedule.backupHours.length === 0) {
    lines.push('No backup volunteer is required.');
  } else {
    lines.push(
      `* Backup volunteer required at: ${schedule.backupHours.map(formatHour).join(', ')}`,
    );
  }
  return lines.join('\n');
}

export function formatScheduleCsv(schedule, isoDate) {
  const rows = [
    'Date,Hour,Volunteer,Category,Task,Animals,Quantity,Minutes,BackupRequired',
  ];
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;

  for (const slot of schedule.slots) {
    if (slot.entries.length === 0) continue;
    if (slot.backupRequired) {
      const { main, backup } = partitionBackupSlot(slot.entries);
      for (const e of main) {
        rows.push(
          [
            isoDate,
            formatHour(slot.hour),
            'Main',
            e.category,
            esc(e.description),
            esc(e.animalNames),
            e.quantity,
            e.minutes,
            'true',
          ].join(','),
        );
      }
      for (const e of backup) {
        rows.push(
          [
            isoDate,
            formatHour(slot.hour),
            'Backup',
            e.category,
            esc(e.description),
            esc(e.animalNames),
            e.quantity,
            e.minutes,
            'true',
          ].join(','),
        );
      }
    } else {
      for (const e of slot.entries) {
        rows.push(
          [
            isoDate,
            formatHour(slot.hour),
            'Main',
            e.category,
            esc(e.description),
            esc(e.animalNames),
            e.quantity,
            e.minutes,
            'false',
          ].join(','),
        );
      }
    }
  }
  return rows.join('\n');
}

export function formatScheduleIcs(schedule, dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  const fmtTime = (hour, min) => {
    const hh = String(hour + Math.floor(min / 60)).padStart(2, '0');
    const mm = String(min % 60).padStart(2, '0');
    return `${y}${m}${d}T${hh}${mm}00`;
  };

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Animal Rescue Scheduler//Web Demo//EN',
  ];

  let uidCounter = 1;
  for (const slot of schedule.slots) {
    const lanes = slot.backupRequired
      ? (() => {
          const { main, backup } = partitionBackupSlot(slot.entries);
          return [
            { name: 'Main', list: main },
            { name: 'Backup', list: backup },
          ];
        })()
      : [{ name: 'Main', list: slot.entries }];

    for (const lane of lanes) {
      let cursor = 0;
      for (const e of lane.list) {
        lines.push('BEGIN:VEVENT');
        lines.push(`UID:ars-${y}${m}${d}-${uidCounter++}@jp9124.github.io`);
        lines.push(`DTSTART:${fmtTime(slot.hour, cursor)}`);
        lines.push(`DTEND:${fmtTime(slot.hour, cursor + e.minutes)}`);
        lines.push(`SUMMARY:${e.label}${slot.backupRequired ? ` [${lane.name}]` : ''}`);
        lines.push(`DESCRIPTION:Category: ${e.category} | Volunteer: ${lane.name}`);
        lines.push('END:VEVENT');
        cursor += e.minutes;
      }
    }
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
