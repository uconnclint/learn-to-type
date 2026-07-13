import {
  Award,
  Check,
  ChevronRight,
  Eye,
  Hand,
  Keyboard,
  Printer,
  RefreshCcw,
  RotateCcw,
  Sparkles,
  UserRoundPlus
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { displayKey, fingerSpecs, getFingerForKey, HOME_ROW_KEYS, keyboardRows, normalizeKeyboardKey } from "./data/fingers";
import { firstLessonId, getLessonById, getNextLessonId, lessons } from "./data/lessons";
import { createChecklist, createProfile, loadState, resetAllState, saveState, updateMastery } from "./storage";
import { FingerId, GameEvent, MissionResult, StudentProfile, TeacherChecklist } from "./types";
import carefulCaretakerBadge from "./assets/badges/careful-caretaker.png";
import habitatHeroBadge from "./assets/badges/habitat-hero.png";
import homeHelperBadge from "./assets/badges/home-helper.png";
import handGuideAsset from "./assets/guides/hand-guide.png";
import bumpAsset from "./assets/pets/bump-thumbs.png";
import dewAsset from "./assets/pets/dew-left-middle.png";
import finnAsset from "./assets/pets/finn-left-pointer.png";
import junoAsset from "./assets/pets/juno-right-pointer.png";
import kikiAsset from "./assets/pets/kiki-right-middle.png";
import luloAsset from "./assets/pets/lulo-right-ring.png";
import pepperAsset from "./assets/pets/pepper-right-pinky.png";
import pipAsset from "./assets/pets/pip-left-pinky.png";
import sunnyAsset from "./assets/pets/sunny-left-ring.png";

const avatarOptions = ["Sprout", "Pebble", "Comet", "Noodle", "Bean", "Rocket"];

const petAssets: Record<FingerId, string> = {
  "left-pinky": pipAsset,
  "left-ring": sunnyAsset,
  "left-middle": dewAsset,
  "left-pointer": finnAsset,
  "right-pointer": junoAsset,
  "right-middle": kikiAsset,
  "right-ring": luloAsset,
  "right-pinky": pepperAsset,
  thumbs: bumpAsset
};

const badgeAssets: Record<MissionResult["badge"], string> = {
  "Home Helper": homeHelperBadge,
  "Careful Caretaker": carefulCaretakerBadge,
  "Habitat Hero": habitatHeroBadge
};

const handGuideMarkers: Record<
  FingerId,
  { left: string; top: string; width: string; height: string; rotate?: string }
> = {
  "left-pinky": { left: "21%", top: "34%", width: "7.5%", height: "30%", rotate: "-11deg" },
  "left-ring": { left: "28%", top: "27%", width: "7.5%", height: "39%", rotate: "-5deg" },
  "left-middle": { left: "34.5%", top: "25%", width: "7.5%", height: "43%", rotate: "1deg" },
  "left-pointer": { left: "41.5%", top: "30%", width: "7.5%", height: "38%", rotate: "8deg" },
  "right-pointer": { left: "58.5%", top: "30%", width: "7.5%", height: "38%", rotate: "-8deg" },
  "right-middle": { left: "65.5%", top: "25%", width: "7.5%", height: "43%", rotate: "-1deg" },
  "right-ring": { left: "72%", top: "27%", width: "7.5%", height: "39%", rotate: "5deg" },
  "right-pinky": { left: "79%", top: "34%", width: "7.5%", height: "30%", rotate: "11deg" },
  thumbs: { left: "50%", top: "65%", width: "18%", height: "12%" }
};

function buildMissionSequence(lessonId: string): string[] {
  const lesson = getLessonById(lessonId);
  const patternKeys = lesson.practicePatterns.flatMap((pattern) => patternToKeys(pattern));
  const wordKeys = lesson.wordList.slice(0, 5).flatMap((word, index) => [
    ...patternToKeys(word),
    ...(index < Math.min(lesson.wordList.length, 5) - 1 ? ["SPACE"] : [])
  ]);
  const warmup = lesson.targetKeys.slice(0, Math.min(lesson.targetKeys.length, 10));

  return [...warmup, ...patternKeys, ...wordKeys].filter(Boolean).slice(0, 72);
}

function patternToKeys(pattern: string): string[] {
  return [...pattern].map((char) => (char === " " ? "SPACE" : char.toUpperCase()));
}

function getMissionResult(correct: number, attempts: number, selfChecks: number): MissionResult {
  const accuracy = attempts === 0 ? 1 : correct / attempts;
  let badge: MissionResult["badge"] = "Home Helper";

  if (accuracy >= 0.9 && selfChecks >= 3) {
    badge = "Habitat Hero";
  } else if (accuracy >= 0.8 && selfChecks >= 2) {
    badge = "Careful Caretaker";
  }

  return {
    accuracy,
    correct,
    attempts,
    selfChecks,
    badge
  };
}

function App() {
  const initialState = useMemo(() => loadState(), []);
  const [profiles, setProfiles] = useState<StudentProfile[]>(initialState.profiles);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(initialState.activeProfileId);
  const [selectedLessonId, setSelectedLessonId] = useState(firstLessonId);
  const [sequence, setSequence] = useState(() => buildMissionSequence(firstLessonId));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [feedback, setFeedback] = useState(() => {
    const initialProfile = initialState.profiles.find((profile) => profile.id === initialState.activeProfileId);
    return initialProfile
      ? `Welcome back, ${initialProfile.nickname}. Check home row, then type the glowing key.`
      : "Choose a profile, then help the pets find their keys.";
  });
  const [lastKey, setLastKey] = useState<string | null>(null);
  const [activeTravelKey, setActiveTravelKey] = useState<string | null>(null);
  const [showSelfCheck, setShowSelfCheck] = useState(false);
  const [selfChecks, setSelfChecks] = useState(0);
  const [missionComplete, setMissionComplete] = useState<MissionResult | null>(null);
  const [showTeacherTools, setShowTeacherTools] = useState(false);
  const [largeKeys, setLargeKeys] = useState(false);
  const [showHandGuide, setShowHandGuide] = useState(true);
  const [missionEvents, setMissionEvents] = useState<GameEvent[]>([]);
  const lastPromptAt = useRef(performance.now());

  const activeProfile = profiles.find((profile) => profile.id === activeProfileId) ?? null;
  const selectedLesson = getLessonById(selectedLessonId);
  const expectedKey = sequence[currentIndex] ?? null;
  const expectedFinger = expectedKey ? getFingerForKey(expectedKey) : fingerSpecs.thumbs;
  const canPlay = Boolean(activeProfile && expectedKey && !showSelfCheck && !missionComplete);

  useEffect(() => {
    saveState({ activeProfileId, profiles });
  }, [activeProfileId, profiles]);

  useEffect(() => {
    if (activeProfile && !activeProfile.unlockedLessons.includes(selectedLessonId)) {
      setSelectedLessonId(activeProfile.unlockedLessons[activeProfile.unlockedLessons.length - 1] ?? firstLessonId);
    }
  }, [activeProfile, selectedLessonId]);

  useEffect(() => {
    restartMission(selectedLessonId, false);
  }, [selectedLessonId]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select")) {
        return;
      }

      if (!canPlay) {
        if (showSelfCheck && event.key === "Enter") {
          completeSelfCheck();
        }
        return;
      }

      const normalized = normalizeKeyboardKey(event.key);
      if (!normalized || !expectedKey || !activeProfile) {
        return;
      }

      if (normalized === "SPACE") {
        event.preventDefault();
      }

      const responseMs = Math.round(performance.now() - lastPromptAt.current);
      setLastKey(normalized);
      setAttempts((value) => value + 1);

      if (normalized === expectedKey) {
        const expectedFingerId = getFingerForKey(expectedKey).id;
        setMissionEvents((events) => [
          ...events,
          {
            timestamp: new Date().toISOString(),
            lessonId: selectedLessonId,
            expectedKey,
            actualKey: normalized,
            expectedFinger: expectedFingerId,
            responseMs,
            retryCount,
            hintUsed
          }
        ]);
        setCorrectCount((value) => value + 1);
        setProfiles((current) =>
          current.map((profile) =>
            profile.id === activeProfile.id
              ? {
                  ...profile,
                  keyMastery: updateMastery(profile.keyMastery, expectedKey, true, hintUsed)
                }
              : profile
          )
        );
        setFeedback(`${getFingerForKey(expectedKey).petName} found ${displayKey(expectedKey)}. Paws back home.`);
        setActiveTravelKey(expectedKey);
        setRetryCount(0);
        setHintUsed(false);

        window.setTimeout(() => setActiveTravelKey(null), 480);

        const nextIndex = currentIndex + 1;
        if (nextIndex >= sequence.length) {
          finishMission(correctCount + 1, attempts + 1, selfChecks);
          return;
        }

        if ((nextIndex + selfChecks) % 12 === 0) {
          setShowSelfCheck(true);
        }

        setCurrentIndex(nextIndex);
        lastPromptAt.current = performance.now();
        return;
      }

      setProfiles((current) =>
        current.map((profile) =>
          profile.id === activeProfile.id
            ? {
                ...profile,
                keyMastery: updateMastery(profile.keyMastery, expectedKey, false, true)
              }
            : profile
        )
      );
      setRetryCount((value) => value + 1);
      setHintUsed(true);
      setFeedback(
        `Try ${expectedFinger.label}: travel from ${displayKey(expectedFinger.homeKey)} to ${displayKey(expectedKey)}, then come home.`
      );
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeProfile,
    attempts,
    canPlay,
    correctCount,
    currentIndex,
    expectedFinger,
    expectedKey,
    hintUsed,
    retryCount,
    selectedLessonId,
    selfChecks,
    sequence.length,
    showSelfCheck
  ]);

  function restartMission(lessonId = selectedLessonId, announce = true) {
    setSequence(buildMissionSequence(lessonId));
    setCurrentIndex(0);
    setCorrectCount(0);
    setAttempts(0);
    setRetryCount(0);
    setHintUsed(false);
    setLastKey(null);
    setActiveTravelKey(null);
    setShowSelfCheck(false);
    setSelfChecks(0);
    setMissionComplete(null);
    setMissionEvents([]);
    lastPromptAt.current = performance.now();
    if (announce) {
      setFeedback("New mission ready. Check home row, then type the glowing key.");
    }
  }

  function finishMission(correct: number, totalAttempts: number, checks: number) {
    const result = getMissionResult(correct, totalAttempts, checks);
    const nextLessonId = getNextLessonId(selectedLessonId);

    setMissionComplete(result);
    setFeedback(`${result.badge} earned. This mission cared about technique, not speed.`);

    if (!activeProfile) {
      return;
    }

    setProfiles((current) =>
      current.map((profile) => {
        if (profile.id !== activeProfile.id) {
          return profile;
        }

        const completedLessons = profile.completedLessons.includes(selectedLessonId)
          ? profile.completedLessons
          : [...profile.completedLessons, selectedLessonId];
        const unlockedLessons =
          nextLessonId && !profile.unlockedLessons.includes(nextLessonId)
            ? [...profile.unlockedLessons, nextLessonId]
            : profile.unlockedLessons;

        return {
          ...profile,
          completedLessons,
          unlockedLessons
        };
      })
    );
  }

  function completeSelfCheck() {
    setSelfChecks((value) => value + 1);
    setShowSelfCheck(false);
    setFeedback("Freeze check saved. Eyes up, paws home, keep going.");
    lastPromptAt.current = performance.now();
  }

  function addProfile(profile: StudentProfile) {
    setProfiles((current) => [...current, profile]);
    setActiveProfileId(profile.id);
    setSelectedLessonId(firstLessonId);
    setFeedback(`Welcome, ${profile.nickname}. Start with home row pets.`);
  }

  function resetLocalProfiles() {
    resetAllState();
    setProfiles([]);
    setActiveProfileId(null);
    setSelectedLessonId(firstLessonId);
    restartMission(firstLessonId, false);
    setFeedback("Choose a profile, then help the pets find their keys.");
  }

  function updateProfileChecklist(checklist: TeacherChecklist) {
    if (!activeProfile) {
      return;
    }

    setProfiles((current) =>
      current.map((profile) =>
        profile.id === activeProfile.id
          ? {
              ...profile,
              teacherCheckHistory: [checklist, ...profile.teacherCheckHistory].slice(0, 12)
            }
          : profile
      )
    );
  }

  function chooseLesson(id: string) {
    setSelectedLessonId(id);
    setFeedback("Mission changed. Find F and J bumps before typing.");
  }

  const progressPercent = expectedKey ? Math.round((currentIndex / sequence.length) * 100) : 0;
  const accuracy = attempts === 0 ? 100 : Math.round((correctCount / attempts) * 100);

  return (
    <main className={`app-shell ${largeKeys ? "large-keys" : ""}`}>
      <section className="play-surface" aria-label="Keyboard Pets typing game">
        <div className="top-strip">
          <div className="brand-mark">
            <div className="brand-pet" aria-hidden="true" />
            <div>
              <p>Keyboard Pets</p>
              <span>Technique first typing</span>
            </div>
          </div>
          <div className="top-actions">
            <button className="icon-text-button" onClick={() => setLargeKeys((value) => !value)} type="button">
              <Keyboard size={18} />
              {largeKeys ? "Regular keys" : "Large keys"}
            </button>
            <button
              className={showHandGuide ? "icon-text-button active" : "icon-text-button"}
              onClick={() => setShowHandGuide((value) => !value)}
              type="button"
            >
              <Hand size={18} />
              Hand guide
            </button>
            <button className="icon-text-button" onClick={() => setShowTeacherTools((value) => !value)} type="button">
              <Hand size={18} />
              {showTeacherTools ? "Student view" : "Teacher tools"}
            </button>
          </div>
        </div>

        <div className="game-layout">
          <aside className="left-rail" aria-label="Student profile and lesson missions">
            <ProfilePanel
              activeProfile={activeProfile}
              profiles={profiles}
              onCreate={addProfile}
              onSelect={setActiveProfileId}
              onReset={resetLocalProfiles}
            />
            <LessonList activeProfile={activeProfile} selectedLessonId={selectedLessonId} onChooseLesson={chooseLesson} />
          </aside>

          <section className="habitat-stage">
            {showTeacherTools ? (
              <TeacherTools activeProfile={activeProfile} onChecklistSave={updateProfileChecklist} />
            ) : (
              <>
                <div className="mission-hud">
                  <div>
                    <p className="eyebrow">Week {selectedLesson.week}</p>
                    <h1>{selectedLesson.title}</h1>
                    <p>{selectedLesson.subtitle}</p>
                  </div>
                  <div className="mission-stats" aria-label="Mission stats">
                    <Stat label="Accuracy" value={`${accuracy}%`} />
                    <Stat label="Checks" value={`${selfChecks}`} />
                    <Stat label="Keys" value={`${currentIndex}/${sequence.length}`} />
                  </div>
                </div>

                <div className="pet-focus" style={{ "--pet-color": expectedFinger.color, "--pet-ink": expectedFinger.ink } as React.CSSProperties}>
                  <PetSprite fingerId={expectedFinger.id} large />
                  <div>
                    <span className="finger-pill">{expectedFinger.label}</span>
                    <p>
                      {expectedFinger.petName} travels from <strong>{displayKey(expectedFinger.homeKey)}</strong> to{" "}
                      <strong>{expectedKey ? displayKey(expectedKey) : "-"}</strong>.
                    </p>
                  </div>
                  <div className="target-key" aria-label="Current key to type">
                    {expectedKey ? displayKey(expectedKey) : "Done"}
                  </div>
                </div>

                <KeyboardHabitat
                  expectedFingerId={expectedFinger.id}
                  expectedKey={expectedKey}
                  activeTravelKey={activeTravelKey}
                  lastKey={lastKey}
                  showHandGuide={showHandGuide}
                />

                <div className="feedback-row" role="status" aria-live="polite">
                  <Sparkles size={20} />
                  <span>{feedback}</span>
                </div>

                <div className="progress-track" aria-label={`Mission progress ${progressPercent}%`}>
                  <div style={{ width: `${progressPercent}%` }} />
                </div>

                {showSelfCheck && <SelfCheckCard onDone={completeSelfCheck} />}
                {missionComplete && (
                  <MissionCompleteCard
                    result={missionComplete}
                    hasNext={Boolean(getNextLessonId(selectedLessonId))}
                    events={missionEvents}
                    onReplay={() => restartMission(selectedLessonId)}
                    onNext={() => {
                      const nextLessonId = getNextLessonId(selectedLessonId);
                      if (nextLessonId) {
                        setSelectedLessonId(nextLessonId);
                      } else {
                        restartMission(selectedLessonId);
                      }
                    }}
                  />
                )}
              </>
            )}
          </section>

          <aside className="right-rail" aria-label="Classroom routine and finger families">
            <RoutineCard />
            <FingerLegend />
          </aside>
        </div>
      </section>
    </main>
  );
}

interface ProfilePanelProps {
  activeProfile: StudentProfile | null;
  profiles: StudentProfile[];
  onCreate: (profile: StudentProfile) => void;
  onSelect: (id: string) => void;
  onReset: () => void;
}

function ProfilePanel({ activeProfile, profiles, onCreate, onSelect, onReset }: ProfilePanelProps) {
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState(avatarOptions[0]);
  const [selectedPet, setSelectedPet] = useState<FingerId>("left-pointer");

  return (
    <section className="panel profile-panel">
      <div className="panel-heading">
        <UserRoundPlus size={18} />
        <h2>Student</h2>
      </div>

      {profiles.length > 0 && (
        <label className="field-label">
          Pick profile
          <select value={activeProfile?.id ?? ""} onChange={(event) => onSelect(event.target.value)}>
            <option value="" disabled>
              Choose
            </option>
            {profiles.map((profile) => (
              <option key={profile.id} value={profile.id}>
                {profile.avatar} - {profile.nickname}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="new-profile">
        <label className="field-label">
          Nickname
          <input
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            placeholder="Type name"
            maxLength={18}
          />
        </label>
        <label className="field-label">
          Avatar
          <select value={avatar} onChange={(event) => setAvatar(event.target.value)}>
            {avatarOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <div className="pet-picker" aria-label="Favorite pet family">
          {(["left-pointer", "right-pointer", "left-middle", "right-middle"] as FingerId[]).map((fingerId) => (
            <button
              key={fingerId}
              className={selectedPet === fingerId ? "pet-choice active" : "pet-choice"}
              onClick={() => setSelectedPet(fingerId)}
              style={{ "--pet-color": fingerSpecs[fingerId].color, "--pet-ink": fingerSpecs[fingerId].ink } as React.CSSProperties}
              type="button"
            >
              <PetSprite fingerId={fingerId} />
              <span>{fingerSpecs[fingerId].petName}</span>
            </button>
          ))}
        </div>
        <button
          className="primary-button"
          onClick={() => {
            const profile = createProfile(nickname, avatar, selectedPet);
            onCreate(profile);
            setNickname("");
          }}
          type="button"
        >
          Start habitat
          <ChevronRight size={18} />
        </button>
        {profiles.length > 0 && (
          <button className="text-button" onClick={onReset} type="button">
            <RotateCcw size={16} />
            Clear local profiles
          </button>
        )}
      </div>
    </section>
  );
}

interface LessonListProps {
  activeProfile: StudentProfile | null;
  selectedLessonId: string;
  onChooseLesson: (id: string) => void;
}

function LessonList({ activeProfile, selectedLessonId, onChooseLesson }: LessonListProps) {
  return (
    <section className="panel lesson-panel">
      <div className="panel-heading">
        <Award size={18} />
        <h2>Missions</h2>
      </div>
      <div className="lesson-list">
        {lessons.map((lesson) => {
          const unlocked = activeProfile?.unlockedLessons.includes(lesson.id) ?? lesson.id === firstLessonId;
          const completed = activeProfile?.completedLessons.includes(lesson.id);
          return (
            <button
              key={lesson.id}
              className={selectedLessonId === lesson.id ? "lesson-card active" : "lesson-card"}
              disabled={!unlocked}
              onClick={() => onChooseLesson(lesson.id)}
              type="button"
            >
              <span>Week {lesson.week}</span>
              <strong>{lesson.title}</strong>
              <small>{completed ? "Badge earned" : unlocked ? "Ready" : "Locked"}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function KeyboardHabitat({
  expectedFingerId,
  expectedKey,
  activeTravelKey,
  lastKey,
  showHandGuide
}: {
  expectedFingerId: FingerId;
  expectedKey: string | null;
  activeTravelKey: string | null;
  lastKey: string | null;
  showHandGuide: boolean;
}) {
  const activeFinger = fingerSpecs[expectedFingerId];

  return (
    <div
      className={showHandGuide ? "keyboard-habitat has-hand-guide" : "keyboard-habitat"}
      aria-label="Color coded keyboard habitat"
      style={{ "--guide-color": activeFinger.color, "--guide-ink": activeFinger.ink } as React.CSSProperties}
    >
      {showHandGuide && <HandGuide activeFingerId={expectedFingerId} />}
      {keyboardRows.map((row, rowIndex) => (
        <div className={`key-row row-${rowIndex}`} key={row.join("-")}>
          {row.map((key) => {
            const finger = getFingerForKey(key);
            const isHome = HOME_ROW_KEYS.includes(key);
            const isExpected = expectedKey === key;
            const isTraveling = activeTravelKey === key;
            const isLast = lastKey === key;

            return (
              <div
                className={[
                  "key-tile",
                  key === "SPACE" ? "space-key" : "",
                  isHome ? "home-key" : "",
                  isExpected ? "expected" : "",
                  isTraveling ? "traveling" : "",
                  isLast ? "last-key" : "",
                  `pattern-${finger.pattern}`
                ].join(" ")}
                key={key}
                style={{ "--key-color": finger.color, "--key-ink": finger.ink } as React.CSSProperties}
              >
                <span>{displayKey(key)}</span>
                {isHome && <small>home</small>}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function HandGuide({ activeFingerId }: { activeFingerId: FingerId }) {
  const marker = handGuideMarkers[activeFingerId];

  return (
    <div className="hand-guide" role="img" aria-label="Hand placement guide">
      <img className="hand-guide__image" src={handGuideAsset} alt="" />
      <span
        className={`guide-marker ${activeFingerId === "thumbs" ? "thumbs" : ""}`}
        style={
          {
            left: marker.left,
            top: marker.top,
            width: marker.width,
            height: marker.height,
            "--marker-rotate": marker.rotate ?? "0deg"
          } as React.CSSProperties
        }
      />
    </div>
  );
}

function PetSprite({ fingerId, large = false }: { fingerId: FingerId; large?: boolean }) {
  const finger = fingerSpecs[fingerId];

  return (
    <div
      className={`pet-sprite ${large ? "large" : ""} pattern-${finger.pattern}`}
      style={{ "--pet-color": finger.color, "--pet-ink": finger.ink } as React.CSSProperties}
      aria-hidden="true"
    >
      <img alt="" src={petAssets[fingerId]} />
    </div>
  );
}

function RoutineCard() {
  const routine = [
    ["1 min", "Paws ready"],
    ["2 min", "One new key"],
    ["5 min", "Daily mission"],
    ["1 min", "Freeze check"],
    ["1 min", "Exit badge"]
  ];

  return (
    <section className="panel routine-panel">
      <div className="panel-heading">
        <Eye size={18} />
        <h2>Daily Flow</h2>
      </div>
      <ol className="routine-list">
        {routine.map(([time, label]) => (
          <li key={label}>
            <span>{time}</span>
            <strong>{label}</strong>
          </li>
        ))}
      </ol>
    </section>
  );
}

function FingerLegend() {
  return (
    <section className="panel finger-panel">
      <div className="panel-heading">
        <Hand size={18} />
        <h2>Pet Families</h2>
      </div>
      <div className="finger-list">
        {Object.values(fingerSpecs)
          .filter((finger) => finger.id !== "thumbs")
          .map((finger) => (
            <div className="finger-row" key={finger.id}>
              <PetSprite fingerId={finger.id} />
              <div>
                <strong>{finger.petName}</strong>
                <span>
                  {finger.homeKey}: {finger.keys.join(" ")}
                </span>
              </div>
            </div>
          ))}
      </div>
    </section>
  );
}

function SelfCheckCard({ onDone }: { onDone: () => void }) {
  return (
    <div className="modal-card self-check" role="dialog" aria-modal="true" aria-label="Freeze check">
      <div className="modal-icon">
        <Hand size={28} />
      </div>
      <h2>Freeze check</h2>
      <p>Eyes up. Fingers curved. Paws on home row. Press Enter or tap ready.</p>
      <button className="primary-button" onClick={onDone} type="button">
        Ready
        <Check size={18} />
      </button>
    </div>
  );
}

function MissionCompleteCard({
  result,
  hasNext,
  events,
  onReplay,
  onNext
}: {
  result: MissionResult;
  hasNext: boolean;
  events: GameEvent[];
  onReplay: () => void;
  onNext: () => void;
}) {
  const hinted = events.filter((event) => event.hintUsed).length;

  return (
    <div className="modal-card complete-card" role="dialog" aria-modal="true" aria-label="Mission complete">
      <div className="modal-icon">
        <img alt="" className="badge-art" src={badgeAssets[result.badge]} />
      </div>
      <h2>{result.badge}</h2>
      <p>Accuracy {Math.round(result.accuracy * 100)}%. Freeze checks {result.selfChecks}. Hints used {hinted}.</p>
      <div className="modal-actions">
        <button className="secondary-button" onClick={onReplay} type="button">
          <RefreshCcw size={18} />
          Replay
        </button>
        <button className="primary-button" onClick={onNext} type="button">
          {hasNext ? "Next mission" : "Play again"}
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

function TeacherTools({
  activeProfile,
  onChecklistSave
}: {
  activeProfile: StudentProfile | null;
  onChecklistSave: (checklist: TeacherChecklist) => void;
}) {
  const [checks, setChecks] = useState({
    posture: true,
    homeRowPlacement: true,
    correctFingerAttempt: true,
    returnHomeHabit: true,
    eyesOnScreen: true
  });

  const checklistItems: Array<[keyof typeof checks, string]> = [
    ["posture", "Feet steady and body balanced"],
    ["homeRowPlacement", "Fingers resting on home row"],
    ["correctFingerAttempt", "Student attempts the prompted finger"],
    ["returnHomeHabit", "Finger returns home after travel"],
    ["eyesOnScreen", "Eyes up during the freeze check"]
  ];

  return (
    <div className="teacher-tools">
      <section className="teacher-hero">
        <div>
          <p className="eyebrow">Teacher tools</p>
          <h1>Hand placement checks</h1>
          <p>Save quick observation notes locally for the active student profile.</p>
        </div>
        <button className="icon-text-button" onClick={() => window.print()} type="button">
          <Printer size={18} />
          Print mat
        </button>
      </section>

      <section className="checklist-card">
        {checklistItems.map(([key, label]) => (
          <label className="check-row" key={key}>
            <input
              checked={checks[key]}
              onChange={(event) => setChecks((current) => ({ ...current, [key]: event.target.checked }))}
              type="checkbox"
            />
            <span>{label}</span>
          </label>
        ))}
        <button
          className="primary-button"
          disabled={!activeProfile}
          onClick={() => onChecklistSave(createChecklist(checks))}
          type="button"
        >
          Save check
          <Check size={18} />
        </button>
      </section>

      <section className="printable-support">
        <h2>Printable keyboard mat</h2>
        <KeyboardHabitat
          expectedFingerId="left-pointer"
          expectedKey={null}
          activeTravelKey={null}
          lastKey={null}
          showHandGuide
        />
        <div className="sticker-guide">
          {Object.values(fingerSpecs)
            .filter((finger) => finger.id !== "thumbs")
            .map((finger) => (
              <div key={finger.id} style={{ "--pet-color": finger.color, "--pet-ink": finger.ink } as React.CSSProperties}>
                <PetSprite fingerId={finger.id} />
                <span>
                  {finger.label}: {finger.keys.join(" ")}
                </span>
              </div>
            ))}
        </div>
      </section>

      {activeProfile && activeProfile.teacherCheckHistory.length > 0 && (
        <section className="history-card">
          <h2>Recent checks</h2>
          {activeProfile.teacherCheckHistory.slice(0, 4).map((check) => (
            <div key={check.id}>
              <span>{new Date(check.date).toLocaleDateString()}</span>
              <strong>{Object.values(check).filter(Boolean).length - 2}/5 ready</strong>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default App;
