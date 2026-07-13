export type FingerId =
  | "left-pinky"
  | "left-ring"
  | "left-middle"
  | "left-pointer"
  | "right-pointer"
  | "right-middle"
  | "right-ring"
  | "right-pinky"
  | "thumbs";

export type GradeBand = "K-1" | "2-3";

export interface FingerSpec {
  id: FingerId;
  label: string;
  shortLabel: string;
  hand: "left" | "right" | "both";
  homeKey: string;
  keys: string[];
  color: string;
  ink: string;
  pattern: "dots" | "stripes" | "rings" | "plain" | "grid" | "waves" | "sprinkles" | "checks" | "stars";
  petName: string;
  habitat: string;
}

export interface MasteryCriteria {
  minimumAccuracy: number;
  minimumSelfChecks: number;
}

export interface LessonConfig {
  id: string;
  week: number;
  title: string;
  subtitle: string;
  gradeBand: GradeBand;
  focusFinger: FingerId | "all";
  targetKeys: string[];
  practicePatterns: string[];
  wordList: string[];
  masteryCriteria: MasteryCriteria;
  teacherCue: string;
}

export interface KeyMastery {
  attempts: number;
  correct: number;
  hints: number;
  streak: number;
}

export interface TeacherChecklist {
  id: string;
  date: string;
  posture: boolean;
  homeRowPlacement: boolean;
  correctFingerAttempt: boolean;
  returnHomeHabit: boolean;
  eyesOnScreen: boolean;
}

export interface StudentProfile {
  id: string;
  nickname: string;
  avatar: string;
  selectedPet: FingerId;
  unlockedLessons: string[];
  completedLessons: string[];
  keyMastery: Record<string, KeyMastery>;
  teacherCheckHistory: TeacherChecklist[];
}

export interface GameEvent {
  timestamp: string;
  lessonId: string;
  expectedKey: string;
  actualKey: string;
  expectedFinger: FingerId;
  responseMs: number;
  retryCount: number;
  hintUsed: boolean;
}

export interface MissionResult {
  accuracy: number;
  correct: number;
  attempts: number;
  selfChecks: number;
  badge: "Home Helper" | "Careful Caretaker" | "Habitat Hero";
}
