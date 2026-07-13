import { LessonConfig } from "../types";

export const lessons: LessonConfig[] = [
  {
    id: "home-row-habitat",
    week: 1,
    title: "Home Row Habitat",
    subtitle: "Wake up the home pets and bring paws back home.",
    gradeBand: "K-1",
    focusFinger: "all",
    targetKeys: ["A", "S", "D", "F", "J", "K", "L", ";", "SPACE"],
    practicePatterns: ["A S D F", "J K L ;", "F J F J", "A ; S L D K F J"],
    wordList: [],
    masteryCriteria: {
      minimumAccuracy: 0.8,
      minimumSelfChecks: 2
    },
    teacherCue: "Find the bumps on F and J, curve fingers, then keep paws home."
  },
  {
    id: "pointer-pets",
    week: 2,
    title: "Pointer Pets",
    subtitle: "Finn and Juno visit the tall keys and come back home.",
    gradeBand: "2-3",
    focusFinger: "left-pointer",
    targetKeys: ["F", "R", "T", "G", "V", "B", "J", "Y", "U", "H", "N", "M"],
    practicePatterns: ["F R F", "F T F", "J U J", "J Y J", "F G J H", "V B N M"],
    wordList: ["FAT", "TAG", "BAT", "JAM", "HUM", "TUG"],
    masteryCriteria: {
      minimumAccuracy: 0.82,
      minimumSelfChecks: 2
    },
    teacherCue: "Pointers stretch from F and J. Hands stay parked."
  },
  {
    id: "middle-pets",
    week: 3,
    title: "Middle Pets",
    subtitle: "Dew and Kiki tiptoe to E, C, I, and comma.",
    gradeBand: "2-3",
    focusFinger: "left-middle",
    targetKeys: ["D", "E", "C", "K", "I", ","],
    practicePatterns: ["D E D", "D C D", "K I K", "K , K", "D E C", "K I ,"],
    wordList: ["KID", "DID", "ICE", "DICE", "KITE", "DECK"],
    masteryCriteria: {
      minimumAccuracy: 0.85,
      minimumSelfChecks: 2
    },
    teacherCue: "Middle fingers lift and land gently. Return to D and K."
  },
  {
    id: "ring-pets",
    week: 4,
    title: "Ring Pets",
    subtitle: "Sunny and Lulo practice careful side steps.",
    gradeBand: "2-3",
    focusFinger: "left-ring",
    targetKeys: ["S", "W", "X", "L", "O", "."],
    practicePatterns: ["S W S", "S X S", "L O L", "L . L", "S W X", "L O ."],
    wordList: ["SLOW", "FOX", "LOG", "SO", "LOW", "WOW"],
    masteryCriteria: {
      minimumAccuracy: 0.85,
      minimumSelfChecks: 2
    },
    teacherCue: "Ring fingers move less often, so slow down and keep the shape."
  },
  {
    id: "pinky-pets",
    week: 5,
    title: "Pinky Pets",
    subtitle: "Pip and Pepper make tiny, brave reaches.",
    gradeBand: "2-3",
    focusFinger: "left-pinky",
    targetKeys: ["A", "Q", "Z", ";", "P", "/"],
    practicePatterns: ["A Q A", "A Z A", "; P ;", "; / ;", "Q A Z", "P ; /"],
    wordList: ["ZAP", "QUIZ", "PUP", "PAP", "A;A", "ZIP"],
    masteryCriteria: {
      minimumAccuracy: 0.84,
      minimumSelfChecks: 2
    },
    teacherCue: "Pinkies are small. Let the arm stay relaxed and bring them home."
  },
  {
    id: "word-missions",
    week: 6,
    title: "Word Missions",
    subtitle: "Use every pet family to feed the whole habitat.",
    gradeBand: "2-3",
    focusFinger: "all",
    targetKeys: [
      "A",
      "S",
      "D",
      "F",
      "J",
      "K",
      "L",
      ";",
      "R",
      "T",
      "G",
      "V",
      "B",
      "Y",
      "U",
      "H",
      "N",
      "M",
      "E",
      "C",
      "I",
      ",",
      "W",
      "X",
      "O",
      ".",
      "Q",
      "Z",
      "P",
      "/",
      "SPACE"
    ],
    practicePatterns: ["F J SPACE", "CAT DOG", "SUN MOON", "ZIP QUICK", "PETS JUMP"],
    wordList: ["CAT", "DOG", "SUN", "MOON", "PETS", "JUMP", "QUICK", "FOX", "KID", "HOME"],
    masteryCriteria: {
      minimumAccuracy: 0.88,
      minimumSelfChecks: 3
    },
    teacherCue: "Say the finger family before the word. Eyes up, paws home."
  }
];

export const firstLessonId = lessons[0].id;

export function getLessonById(id: string): LessonConfig {
  return lessons.find((lesson) => lesson.id === id) ?? lessons[0];
}

export function getNextLessonId(id: string): string | null {
  const index = lessons.findIndex((lesson) => lesson.id === id);
  return index >= 0 && index < lessons.length - 1 ? lessons[index + 1].id : null;
}
