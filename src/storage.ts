import { firstLessonId } from "./data/lessons";
import { FingerId, KeyMastery, StudentProfile, TeacherChecklist } from "./types";

const STORAGE_KEY = "keyboard-pets-state-v2";

interface StoredState {
  activeProfileId: string | null;
  profiles: StudentProfile[];
}

const defaultState: StoredState = {
  activeProfileId: null,
  profiles: []
};

function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function loadState(): StoredState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return defaultState;
    }

    const parsed = JSON.parse(stored) as StoredState;
    return {
      activeProfileId: parsed.activeProfileId ?? null,
      profiles: parsed.profiles ?? []
    };
  } catch {
    return defaultState;
  }
}

export function saveState(state: StoredState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function createProfile(nickname: string, avatar: string, selectedPet: FingerId): StudentProfile {
  return {
    id: createId("student"),
    nickname: nickname.trim() || "Typing Friend",
    avatar,
    selectedPet,
    unlockedLessons: [firstLessonId],
    completedLessons: [],
    keyMastery: {},
    teacherCheckHistory: []
  };
}

export function createChecklist(values: Omit<TeacherChecklist, "id" | "date">): TeacherChecklist {
  return {
    id: createId("check"),
    date: new Date().toISOString(),
    ...values
  };
}

export function updateMastery(
  keyMastery: Record<string, KeyMastery>,
  key: string,
  correct: boolean,
  hintUsed: boolean
): Record<string, KeyMastery> {
  const current = keyMastery[key] ?? {
    attempts: 0,
    correct: 0,
    hints: 0,
    streak: 0
  };

  return {
    ...keyMastery,
    [key]: {
      attempts: current.attempts + 1,
      correct: current.correct + (correct ? 1 : 0),
      hints: current.hints + (hintUsed ? 1 : 0),
      streak: correct ? current.streak + 1 : 0
    }
  };
}

export function resetAllState(): void {
  localStorage.removeItem(STORAGE_KEY);
}
