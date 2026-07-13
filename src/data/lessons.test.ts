import { describe, expect, it } from "vitest";
import { keyToFinger } from "./fingers";
import { lessons } from "./lessons";

function keysFromText(text: string): string[] {
  return [...text].map((char) => (char === " " ? "SPACE" : char.toUpperCase()));
}

describe("lesson progression", () => {
  it("only uses keys that exist in the finger map", () => {
    for (const lesson of lessons) {
      for (const key of lesson.targetKeys) {
        expect(keyToFinger[key], `${lesson.id} target ${key}`).toBeDefined();
      }
    }
  });

  it("keeps words and patterns inside cumulative unlocked keys", () => {
    const cumulative = new Set<string>();

    for (const lesson of lessons) {
      lesson.targetKeys.forEach((key) => cumulative.add(key));

      const textItems = [...lesson.practicePatterns, ...lesson.wordList];
      for (const text of textItems) {
        for (const key of keysFromText(text)) {
          expect(cumulative.has(key), `${lesson.id} uses ${key} in "${text}"`).toBe(true);
        }
      }
    }
  });

  it("keeps week order stable for unlocks", () => {
    expect(lessons.map((lesson) => lesson.week)).toEqual([1, 2, 3, 4, 5, 6]);
  });
});
