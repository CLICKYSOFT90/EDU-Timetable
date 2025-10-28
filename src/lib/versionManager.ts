import { TimetableSlot, Conflict, GenerationStats } from './timetableGenerator';

export interface TimetableVersion {
  id: string;
  version: number;
  name: string;
  timetable: TimetableSlot[];
  conflicts: Conflict[];
  stats: GenerationStats;
  createdAt: Date;
  isLocked?: boolean;
  lockedSlots?: string[];
}

const VERSIONS_KEY = 'edu_timetable_versions';

export const saveVersion = (timetable: TimetableSlot[], conflicts: Conflict[], stats: GenerationStats): TimetableVersion => {
  const versions = getVersions();
  const nextVersion = versions.length > 0 ? Math.max(...versions.map((v) => v.version)) + 1 : 1;
  
  const version: TimetableVersion = {
    id: `version_${Date.now()}`,
    version: nextVersion,
    name: `v${nextVersion}`,
    timetable,
    conflicts,
    stats,
    createdAt: new Date(),
    isLocked: false,
    lockedSlots: [],
  };
  
  versions.unshift(version); // Add to beginning
  localStorage.setItem(VERSIONS_KEY, JSON.stringify(versions));
  
  return version;
};

export const getVersions = (): TimetableVersion[] => {
  try {
    const stored = localStorage.getItem(VERSIONS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const getLatestVersion = (): TimetableVersion | null => {
  const versions = getVersions();
  return versions.length > 0 ? versions[0] : null;
};

export const deleteVersion = (id: string): boolean => {
  const versions = getVersions();
  const filtered = versions.filter((v) => v.id !== id);
  localStorage.setItem(VERSIONS_KEY, JSON.stringify(filtered));
  return filtered.length !== versions.length;
};

export const lockSlots = (versionId: string, slotIds: string[]): boolean => {
  const versions = getVersions();
  const version = versions.find((v) => v.id === versionId);
  if (!version) return false;
  
  version.isLocked = slotIds.length > 0;
  version.lockedSlots = slotIds;
  
  localStorage.setItem(VERSIONS_KEY, JSON.stringify(versions));
  return true;
};
