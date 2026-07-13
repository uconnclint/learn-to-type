import { FingerId, FingerSpec } from "../types";

export const HOME_ROW_KEYS = ["A", "S", "D", "F", "J", "K", "L", ";"];

export const fingerSpecs: Record<FingerId, FingerSpec> = {
  "left-pinky": {
    id: "left-pinky",
    label: "Left Pinky",
    shortLabel: "LP",
    hand: "left",
    homeKey: "A",
    keys: ["A", "Q", "Z"],
    color: "#d64f6f",
    ink: "#3e1420",
    pattern: "dots",
    petName: "Pip",
    habitat: "berry burrow"
  },
  "left-ring": {
    id: "left-ring",
    label: "Left Ring",
    shortLabel: "LR",
    hand: "left",
    homeKey: "S",
    keys: ["S", "W", "X"],
    color: "#e8a12c",
    ink: "#3f2606",
    pattern: "stripes",
    petName: "Sunny",
    habitat: "sunny slope"
  },
  "left-middle": {
    id: "left-middle",
    label: "Left Middle",
    shortLabel: "LM",
    hand: "left",
    homeKey: "D",
    keys: ["D", "E", "C"],
    color: "#2a9d8f",
    ink: "#07302b",
    pattern: "rings",
    petName: "Dew",
    habitat: "leaf lagoon"
  },
  "left-pointer": {
    id: "left-pointer",
    label: "Left Pointer",
    shortLabel: "LI",
    hand: "left",
    homeKey: "F",
    keys: ["F", "R", "T", "G", "V", "B"],
    color: "#4b78d8",
    ink: "#0b1f4f",
    pattern: "grid",
    petName: "Finn",
    habitat: "blue bridge"
  },
  "right-pointer": {
    id: "right-pointer",
    label: "Right Pointer",
    shortLabel: "RI",
    hand: "right",
    homeKey: "J",
    keys: ["J", "Y", "U", "H", "N", "M"],
    color: "#8f62d9",
    ink: "#28144f",
    pattern: "waves",
    petName: "Juno",
    habitat: "violet vines"
  },
  "right-middle": {
    id: "right-middle",
    label: "Right Middle",
    shortLabel: "RM",
    hand: "right",
    homeKey: "K",
    keys: ["K", "I", ","],
    color: "#00a6c8",
    ink: "#07313c",
    pattern: "sprinkles",
    petName: "Kiki",
    habitat: "tidal tower"
  },
  "right-ring": {
    id: "right-ring",
    label: "Right Ring",
    shortLabel: "RR",
    hand: "right",
    homeKey: "L",
    keys: ["L", "O", "."],
    color: "#78a641",
    ink: "#1d310d",
    pattern: "checks",
    petName: "Lulo",
    habitat: "moss meadow"
  },
  "right-pinky": {
    id: "right-pinky",
    label: "Right Pinky",
    shortLabel: "RP",
    hand: "right",
    homeKey: ";",
    keys: [";", "P", "/"],
    color: "#d66a2f",
    ink: "#401803",
    pattern: "stars",
    petName: "Pepper",
    habitat: "spark cave"
  },
  thumbs: {
    id: "thumbs",
    label: "Thumbs",
    shortLabel: "TH",
    hand: "both",
    homeKey: "SPACE",
    keys: ["SPACE"],
    color: "#687481",
    ink: "#101820",
    pattern: "plain",
    petName: "Bump",
    habitat: "space pond"
  }
};

export const keyboardRows = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L", ";"],
  ["Z", "X", "C", "V", "B", "N", "M", ",", ".", "/"],
  ["SPACE"]
];

export const keyToFinger = Object.values(fingerSpecs).reduce<Record<string, FingerId>>((map, finger) => {
  finger.keys.forEach((key) => {
    map[key] = finger.id;
  });
  return map;
}, {});

export function getFingerForKey(key: string): FingerSpec {
  return fingerSpecs[keyToFinger[key] ?? "thumbs"];
}

export function displayKey(key: string): string {
  return key === "SPACE" ? "Space" : key;
}

export function normalizeKeyboardKey(key: string): string | null {
  if (key === " ") {
    return "SPACE";
  }

  if (key.length === 1) {
    return key.toUpperCase();
  }

  return null;
}
