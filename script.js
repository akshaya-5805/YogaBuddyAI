import {
  FilesetResolver,
  PoseLandmarker
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm";
import {
  SUPPORTED_LANGUAGES,
  EXTRA_LANGUAGES,
  LANGUAGE_META,
  formatExtraDurationLabel,
  buildExtraLanguagePacks
} from "./languages.js";

const video = document.getElementById("webcam");
const canvas = document.getElementById("output");
const ctx = canvas.getContext("2d");
const statusText = document.getElementById("status");
const startButton = document.getElementById("startButton");
const cameraBox = document.getElementById("cameraBox");
const bodyStatus = document.getElementById("bodyStatus");
const bodyMessage = document.getElementById("bodyMessage");
const regionChips = Array.from(document.querySelectorAll(".landmark-chip"));

const assessmentBadge = document.getElementById("assessmentBadge");
const postureScoreEl = document.getElementById("postureScore");
const scoreBarFill = document.getElementById("scoreBarFill");
const scoreProgress = document.getElementById("scoreProgress");
const coachingBox = document.getElementById("coachingBox");
const coachingMessage = document.getElementById("coachingMessage");
const secondaryIssuesEl = document.getElementById("secondaryIssues");

const setupDistanceText = document.getElementById("setupDistanceText");
const trainerBodyBadge = document.getElementById("trainerBodyBadge");
const sessionTimerEl = document.getElementById("sessionTimer");
const resetTimerButton = document.getElementById("resetTimerButton");
const voiceToggleButton = document.getElementById("voiceToggleButton");
const voiceStatusNote = document.getElementById("voiceStatusNote");
const voiceFallbackNote = document.getElementById("voiceFallbackNote");
const lastSpokenNote = document.getElementById("lastSpokenNote");
const languageSelect = document.getElementById("languageSelect");
const toolbarLanguageSelect = document.getElementById("toolbarLanguageSelect");
const enterTrainerButton = document.getElementById("enterTrainerButton");
const exitTrainerButton = document.getElementById("exitTrainerButton");

// Today's Practice dashboard & guided session elements
const activePoseTitle = document.getElementById("activePoseTitle");
const toolbarPoseTitle = document.getElementById("toolbarPoseTitle");
const assessmentPanelTitle = document.getElementById("assessmentPanelTitle");
const tadasanaInstructionsBox = document.getElementById("tadasanaInstructionsBox");
const warrior1InstructionsBox = document.getElementById("warrior1InstructionsBox");
const tadasanaCriteriaList = document.getElementById("tadasanaCriteriaList");
const warrior1CriteriaList = document.getElementById("warrior1CriteriaList");
const w1DiagnosticsPanel = document.getElementById("w1DiagnosticsPanel");
const w1DiagFullBody = document.getElementById("w1DiagFullBody");
const w1DiagFrontKnee = document.getElementById("w1DiagFrontKnee");
const w1DiagArms = document.getElementById("w1DiagArms");
const w1DiagBackLeg = document.getElementById("w1DiagBackLeg");
const w1DiagTorso = document.getElementById("w1DiagTorso");
const w1DiagOverall = document.getElementById("w1DiagOverall");
const w1DiagStability = document.getElementById("w1DiagStability");
const practiceSummaryText = document.getElementById("practiceSummaryText");
const resetPracticeButton = document.getElementById("resetPracticeButton");
const completionCard = document.getElementById("completionCard");
const startNewPracticeButton = document.getElementById("startNewPracticeButton");
const summaryTadasanaEl = document.getElementById("summary-tadasana");
const summaryWarrior1El = document.getElementById("summary-warrior1");
const summaryTotalTimeEl = document.getElementById("summary-total-time");
const summaryStatusEl = document.getElementById("summary-status");

const practiceHud = document.getElementById("practiceHud");
const hudAsanaName = document.getElementById("hudAsanaName");
const hudSetLabel = document.getElementById("hudSetLabel");
const hudMonitorBadge = document.getElementById("hudMonitorBadge");
const hudProgressDots = document.getElementById("hudProgressDots");
const hudCompletedLabel = document.getElementById("hudCompletedLabel");
const hudMessage = document.getElementById("hudMessage");
const hudTimerLabel = document.getElementById("hudTimerLabel");
const hudCountdown = document.getElementById("hudCountdown");
const hudPauseResumeButton = document.getElementById("hudPauseResumeButton");
const hudReadyBarWrap = document.getElementById("hudReadyBarWrap");
const hudReadyFill = document.getElementById("hudReadyFill");
const hudReadyText = document.getElementById("hudReadyText");
const hudNextAsanaButton = document.getElementById("hudNextAsanaButton");
const hudExitPracticeButton = document.getElementById("hudExitPracticeButton");

// Wellness dashboard shell & multi-view elements
const sidebar = document.getElementById("sidebar");
const sidebarBackdrop = document.getElementById("sidebarBackdrop");
const sidebarToggle = document.getElementById("sidebarToggle");
const sidebarCloseBtn = document.getElementById("sidebarCloseBtn");
const navItems = Array.from(document.querySelectorAll(".nav-item"));
const appViews = Array.from(document.querySelectorAll(".app-view"));
const topbarTitle = document.getElementById("topbarTitle");
const notifButton = document.getElementById("notifButton");
const notifDot = document.getElementById("notifDot");
const notifMenu = document.getElementById("notifMenu");
const notifList = document.getElementById("notifList");
const profileButton = document.getElementById("profileButton");
const profileMenu = document.getElementById("profileMenu");
const profileMenuStats = document.getElementById("profileMenuStats");
const heroStartBtn = document.getElementById("heroStartBtn");
const settingsLanguageSelect = document.getElementById("settingsLanguageSelect");
const settingsVoiceToggle = document.getElementById("settingsVoiceToggle");
const settingsResetBtn = document.getElementById("settingsResetBtn");

const kpiTotalTime = document.getElementById("kpiTotalTime");
const kpiAsanasDone = document.getElementById("kpiAsanasDone");
const kpiSetsDone = document.getElementById("kpiSetsDone");
const progConsistencyVal = document.getElementById("progConsistencyVal");
const progStreakVal = document.getElementById("progStreakVal");
const progSessionsVal = document.getElementById("progSessionsVal");
const dashWeeklyChart = document.getElementById("dashWeeklyChart");
const dashAchievementsGrid = document.getElementById("dashAchievementsGrid");
const achievementsCountBadge = document.getElementById("achievementsCountBadge");
const pvConsistencyVal = document.getElementById("pvConsistencyVal");
const pvStreakVal = document.getElementById("pvStreakVal");
const pvSessionsVal = document.getElementById("pvSessionsVal");
const pvWeeklyChart = document.getElementById("pvWeeklyChart");
const pvAchievementsGrid = document.getElementById("pvAchievementsGrid");
const dashWeeklyCalendar = document.getElementById("dashWeeklyCalendar");
const pvWeeklyCalendar = document.getElementById("pvWeeklyCalendar");
const planStatusTadasana = document.getElementById("planStatusTadasana");
const planStatusWarrior1 = document.getElementById("planStatusWarrior1");
const libWarrior1Badge = document.getElementById("libWarrior1Badge");
const libWarrior1Btn = document.getElementById("libWarrior1Btn");

// Milestone 7.1: Gentle Yoga for Seniors elements
const seniorCardChair = document.getElementById("seniorCardChair");
const seniorCardStanding = document.getElementById("seniorCardStanding");
const seniorChairCheck = document.getElementById("seniorChairCheck");
const seniorStandingCheck = document.getElementById("seniorStandingCheck");
const seniorSelectChairBtn = document.getElementById("seniorSelectChairBtn");
const seniorSelectStandingBtn = document.getElementById("seniorSelectStandingBtn");
const seniorSelectBothBtn = document.getElementById("seniorSelectBothBtn");
const seniorPrefModeSelect = document.getElementById("seniorPrefModeSelect");
const seniorLanguageSelect = document.getElementById("seniorLanguageSelect");
const seniorSelectionTitle = document.getElementById("seniorSelectionTitle");
const seniorSelectionDesc = document.getElementById("seniorSelectionDesc");

// Milestone 7.2: Camera-based Senior Yoga session elements
const seniorExerciseSelect = document.getElementById("seniorExerciseSelect");
const seniorStartSessionBtn = document.getElementById("seniorStartSessionBtn");
const seniorSessionPanel = document.getElementById("seniorSessionPanel");
const seniorSessionModeBadge = document.getElementById("seniorSessionModeBadge");
const seniorSessionTitle = document.getElementById("seniorSessionTitle");
const seniorSessionCamStatus = document.getElementById("seniorSessionCamStatus");
const seniorSessionTimer = document.getElementById("seniorSessionTimer");
const seniorStopTopBtn = document.getElementById("seniorStopTopBtn");
const seniorStopBtn = document.getElementById("seniorStopBtn");
const seniorPauseResumeBtn = document.getElementById("seniorPauseResumeBtn");
const seniorSwitchExBtn = document.getElementById("seniorSwitchExBtn");
const seniorCameraBox = document.getElementById("seniorCameraBox");
const seniorWebcam = document.getElementById("seniorWebcam");
const seniorOutput = document.getElementById("seniorOutput");
const seniorCameraError = document.getElementById("seniorCameraError");
const seniorFeedbackCard = document.getElementById("seniorFeedbackCard");
const seniorFeedbackBadge = document.getElementById("seniorFeedbackBadge");
const seniorRepBadge = document.getElementById("seniorRepBadge");
const seniorFeedbackMsg = document.getElementById("seniorFeedbackMsg");
const seniorMovementPhase = document.getElementById("seniorMovementPhase");
const seniorVoiceNote = document.getElementById("seniorVoiceNote");
const seniorInstructionsList = document.getElementById("seniorInstructionsList");
const seniorViewEl = document.getElementById("view-seniors");
const seniorStartTrainerModeBtn = document.getElementById("seniorStartTrainerModeBtn");
const seniorTrainerModeHeader = document.getElementById("seniorTrainerModeHeader");
const seniorTrainerBackBtn = document.getElementById("seniorTrainerBackBtn");
const seniorTmChairBtn = document.getElementById("seniorTmChairBtn");
const seniorTmStandingBtn = document.getElementById("seniorTmStandingBtn");
const seniorTargetRepsSelect = document.getElementById("seniorTargetRepsSelect");
const seniorProgressValue = document.getElementById("seniorProgressValue");
const seniorProgressTrack = document.getElementById("seniorProgressTrack");
const seniorProgressFill = document.getElementById("seniorProgressFill");
const seniorTargetReachedNote = document.getElementById("seniorTargetReachedNote");
const sqValTracking = document.getElementById("sqValTracking");
const sqValDirection = document.getElementById("sqValDirection");
const sqValCompletion = document.getElementById("sqValCompletion");
const sqValStability = document.getElementById("sqValStability");

let poseLandmarker;
let lastVideoTime = -1;
let isTrackingActive = false;
let isStarting = false;

const VISIBILITY_THRESHOLD = 0.5;

const connections = [
  [11, 12],
  [11, 13], [13, 15],
  [12, 14], [14, 16],
  [11, 23], [12, 24],
  [23, 24],
  [23, 25], [25, 27],
  [24, 26], [26, 28],
  [27, 29], [29, 31],
  [28, 30], [30, 32]
];

const BODY_REGIONS = [
  { key: "head", label: "head", mode: "any", indices: [0, 7, 8] },
  { key: "shoulders", label: "shoulders", mode: "all", indices: [11, 12] },
  { key: "hips", label: "hips", mode: "all", indices: [23, 24] },
  { key: "knees", label: "knees", mode: "all", indices: [25, 26] },
  { key: "ankles", label: "ankles", mode: "all", indices: [27, 28] },
  { key: "feet", label: "feet", mode: "pairs", groups: [[29, 31], [30, 32]] }
];

/*
 * Configurable Tadasana (Mountain Pose) assessment settings.
 * Each condition uses ONLY its own dedicated body landmarks (NEVER hands/wrists 13–22).
 * Hysteresis (fail vs clear) prevents flickering near threshold boundaries.
 */
const TADASANA_CONFIG = {
  // Minimum landmark visibility for core 2D posture checks.
  assessmentVisibility: 0.55,

  // Stricter visibility for noisy front-camera foot/heel & 3D Z-axis checks.
  heelVisibility: 0.72,
  forwardVisibility: 0.6,

  // Number of recent frames averaged per independent condition.
  smoothingWindow: 6,

  // Minimum duration (ms) a state transition must persist before switching UI/voice.
  feedbackHoldMs: 450,

  // Criterion weights (sum = 100) for the approximate prototype score.
  weights: {
    forward: 14,
    sideways: 16,
    shoulders: 18,
    hips: 16,
    knees: 20,
    heels: 8,
    head: 8
  },

  // Forward lean (3D worldLandmarks shoulderMid -> hipMid pitch, degrees).
  forward: {
    failDeg: 13,
    clearDeg: 9,
    maxDeg: 35
  },

  // Sideways lean (2D shoulderMid -> hipMid angle from vertical, degrees).
  sideways: {
    failDeg: 8,
    clearDeg: 5.5,
    maxDeg: 22
  },

  // Shoulder tilt (2D leftShoulder 11 -> rightShoulder 12 from horizontal, degrees).
  shoulders: {
    failDeg: 6,
    clearDeg: 4.2,
    maxDeg: 20
  },

  // Hip tilt (2D leftHip 23 -> rightHip 24 from horizontal, degrees; validated with shoulders).
  // Slightly wider than shoulders to prevent casual/clothing noise from masking other checks.
  hips: {
    failDeg: 8,
    clearDeg: 5.5,
    maxDeg: 22
  },

  // Knee bend (hip -> knee -> ankle angle; 180° is straight).
  knees: {
    failBelowDeg: 162,
    clearAboveDeg: 166,
    minDeg: 120
  },

  // Lifted heels (ONLY ankle 27/28, heel 29/30, toe 31/32 landmarks).
  // Metric: (toe.y - heel.y) / distance(ankle, toe) per foot.
  // Flat standing feet on a front-view webcam typically stay ~0.05–0.52.
  // Truly lifting heels onto toes pushes BOTH feet sharply higher (> 0.70 or > +0.28 over baseline).
  heels: {
    failLiftRatio: 0.70,
    clearLiftRatio: 0.56,
    baselineRiseFail: 0.28,
    baselineRiseClear: 0.18,
    maxLiftRatio: 1.4,
    baselineFrames: 12
  },

  // Head tilt (ear 7/8 horizontal tilt combined with ear-mid -> shoulder-mid lateral lean).
  head: {
    failTiltDeg: 9,
    clearTiltDeg: 6.2,
    maxTiltDeg: 26
  }
};

/*
 * Exact condition-to-message mapping. Every condition maps ONLY to its own message.
 * No generic fallback can ever assign the heel message to another condition.
 */
const POSTURE_MESSAGES = {
  forward: "Your posture is incorrect. Stand straight.",
  sideways: "You are leaning to one side. Balance your body.",
  shoulders: "Your shoulders are uneven. Keep them level.",
  hips: "Your hips are uneven. Balance your hips.",
  knees: "Your knees are bent. Straighten them gently.",
  heels: "Your heels are lifted. Keep them on the floor.",
  head: "Your head is tilted. Look straight ahead.",
  fullBodyMissing: "I cannot see your full body. Move back a little.",
  checking: "Checking posture...",
  correct: "Correct! Your Tadasana posture looks good. Keep holding the pose."
};

// Priority order when multiple conditions fail simultaneously.
const CONDITION_PRIORITY = [
  "shoulders",
  "sideways",
  "knees",
  "head",
  "hips",
  "forward",
  "heels"
];

const CRITERION_KEYS = ["head", "shoulders", "hips", "sideways", "forward", "knees", "heels"];

/*
 * Configurable framing instruction text.
 * Exact standing distance varies by device screen size, webcam field of view,
 * and room setup — adjust these labels as needed rather than assuming one distance.
 */
const CAMERA_SETUP_CONFIG = {
  distanceHint: "far enough back so your entire body fits in the frame (often around 5–8 ft / 1.5–2.5 m)",
  deviceNote: "Exact framing distance depends on your device and camera lens."
};

/*
 * Configurable browser SpeechSynthesis settings for hands-free coaching.
 */
/*
 * State-based voice coaching settings.
 * Speaks ONCE on each real posture state transition instead of repeating on a timer.
 */
const VOICE_CONFIG = {
  enabledByDefault: true,
  minTransitionGapMs: 1200, // Anti-flap gap if two different states change back-to-back
  speakingTimeoutMs: 10000, // Safety expiry if a browser drops utterance.onend
  rate: 0.95,
  pitch: 1.0,
  volume: 1.0
};

const voiceSupported =
  typeof window !== "undefined" &&
  "speechSynthesis" in window &&
  typeof SpeechSynthesisUtterance !== "undefined";

const voiceState = {
  enabled: VOICE_CONFIG.enabledByDefault && voiceSupported,
  isSpeaking: false,
  currentUtteranceIsInfo: false,
  replaceTimerId: null,
  speakingStartedAt: 0,
  lastTransitionSpokenAt: -Infinity,
  lastAnnouncedStateKey: null, // State-based memory: stays silent while same state persists
  lastSpokenText: ""
};

const sessionState = {
  isTrainerMode: false,
  timerIntervalId: null,
  startedAtMs: null,
  accumulatedMs: 0
};

/* ---------- Milestone 4: Guided Multi-Asana Practice Configuration ---------- */

// Set duration per set (seconds). Demo mode: 10s. Change back to 30 after the demo!
const DEMO_SET_DURATION_SECONDS = 10;
const DEMO_TOTAL_PER_ASANA_SECONDS = DEMO_SET_DURATION_SECONDS * 3;

function formatDurationLabel(totalSeconds, lang = "en") {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (lang === "ta") {
    if (mins > 0 && secs > 0) return `${mins} நிமிடம் ${secs} விநாடிகள்`;
    if (mins > 0) return `${mins} நிமிடங்கள்`;
    return `${secs} விநாடிகள்`;
  }
  if (typeof formatExtraDurationLabel === "function") {
    const extraLabel = formatExtraDurationLabel(totalSeconds, lang);
    if (extraLabel) return extraLabel;
  }
  const minPart = mins === 1 ? "1 minute" : `${mins} minutes`;
  const secPart = secs === 1 ? "1 second" : `${secs} seconds`;
  if (mins > 0 && secs > 0) return `${minPart} ${secPart}`;
  if (mins > 0) return minPart;
  return secPart;
}

const PRACTICE_CONFIG = {
  storageKey: "yogabuddy_practice_v1",
  languageStorageKey: "yogabuddy_language_v1",
  defaultSetDurationSeconds: DEMO_SET_DURATION_SECONDS,
  restAfterSet2Seconds: 5, // 5-second rest ONLY between Set 2 and Set 3
  readyHoldMs: 2000,       // Require 2 continuous seconds of CORRECT posture before starting any set
  asanas: [
    {
      id: "tadasana",
      name: "Tadasana",
      displayTitle: "Tadasana – Mountain Pose",
      totalSets: 3,
      setDurationSeconds: DEMO_SET_DURATION_SECONDS,
      totalTargetLabel: formatDurationLabel(DEMO_TOTAL_PER_ASANA_SECONDS, "en"),
      assessmentMode: "tadasana"
    },
    {
      id: "warrior1",
      name: "Warrior I (Virabhadrasana I)",
      displayTitle: "Warrior I – Virabhadrasana I",
      totalSets: 3,
      setDurationSeconds: DEMO_SET_DURATION_SECONDS,
      totalTargetLabel: formatDurationLabel(DEMO_TOTAL_PER_ASANA_SECONDS, "en"),
      // Separate Warrior I rules (NEVER reuses Tadasana detection rules).
      assessmentMode: "warrior1"
    }
  ]
};

/*
 * Dedicated Warrior I (Virabhadrasana I) posture thresholds.
 * Completely independent from Tadasana rules.
 * Tuned for real-world front, diagonal, and mirrored webcams so normal
 * beginner Warrior I poses trigger reliably while Tadasana stays rejected.
 * Note: A single 2D webcam cannot accurately measure hip rotation, heel pressure, or 3D depth.
 */
const WARRIOR1_CONFIG = {
  visibility: 0.45,          // Per-criterion confidence (avoids permanent lockout on raised arms)
  minStanceRatio: 1.05,      // Ankle distance / shoulder width (allows diagonal/front lunge views)
  minKneeAngleDiffDeg: 18,   // Alternative lunge cue: backKneeDeg - frontKneeDeg >= 18°
  frontKneeMaxDeg: 155,      // Bent front knee angle (Tadasana straight legs ~168–180°)
  maxKneeAnkleOffset: 0.75,  // Generous knee-over-ankle ratio for diagonal camera angles
  backKneeMinDeg: 140,       // Straighter back leg extension
  armRaiseMarginY: -0.02,    // Wrist near/above shoulder height (smaller Y = higher on screen)
  elbowRaiseMarginY: 0.02,   // Fallback when wrists graze/clip above top edge of frame
  minElbowDeg: 105,          // Reasonably extended raised elbows
  maxTorsoSideLeanDeg: 22,   // Upright torso over hips
  maxShoulderTiltDeg: 16,    // Tolerates natural shoulder twist in diagonal lunge
  maxHeadTiltDeg: 20,        // Tolerates looking slightly upward toward raised hands
  smoothingFrames: 5,        // Rolling smoothing window to ignore 1-frame MediaPipe jitter
  readyGraceMs: 350          // Brief grace window before resetting stability on momentary blip
};

const warrior1Runtime = {
  recentPassFlags: [],       // Rolling window of recent pose pass booleans
  lastResult: null,
  unstableSinceMs: null
};

const W1_CRITERION_KEYS = [
  "stance",
  "frontKnee",
  "kneeOverAnkle",
  "backLeg",
  "arms",
  "torso",
  "headShoulders"
];

/* ---------- English & Tamil (தமிழ்) Localization ---------- */

const I18N = {
  en: {
    langTag: "en-IN",
    tagline: "Your personal AI yoga posture coach",
    languageLabel: "Language",
    todaysPractice: "Today's Practice",
    resetProgress: "Reset Progress",
    asana1Order: "ASANA 1",
    asana2Order: "ASANA 2",
    tadasanaName: "Tadasana",
    tadasanaTitle: "Tadasana – Mountain Pose",
    tadasanaSubtitle: "Mountain Pose",
    warrior1Name: "Warrior I (Virabhadrasana I)",
    warrior1Title: "Warrior I – Virabhadrasana I",
    warrior1Subtitle: "Unlock after completing 3 Tadasana sets",
    goalLabel: "Goal:",
    goalValue: "3 sets",
    durationLabel: "Duration:",
    durationValue: `${DEMO_SET_DURATION_SECONDS} seconds per set`,
    totalTargetLabel: "Total target:",
    totalTargetValue: formatDurationLabel(DEMO_TOTAL_PER_ASANA_SECONDS, "en"),
    progressLabel: "Progress",
    setsFormat: (done, total) => `${done}/${total} sets`,
    setsCompletedFormat: (done, total) => `${done}/${total} sets completed`,
    practiceSummary: (done, total, timeStr) =>
      `${done} / ${total} sets completed today · Total practice time: ${timeStr}`,
    practiceSummaryDone: (total, timeStr) =>
      `All ${total} sets completed! Total practice time: ${timeStr}.`,
    practiceSummaryEmpty: "Complete 3 sets of each pose to finish today's guided session.",
    monitorLiveNote: "Live posture assessment active",
    monitorPendingNote: "Live Warrior I posture assessment active",
    badgeLocked: "Locked",
    badgeCompleted: "Completed",
    badgeInProgress: "In Progress",
    badgeReady: "Start Practice",
    btnStartPractice: "Start Practice",
    btnLocked: "Locked",
    btnPracticeAgain: "Practice Again",
    btnResumeSet: (n) => `Resume Set ${n}`,
    btnContinuePractice: (n, total) => `Continue Practice (Set ${n}/${total})`,
    completionHeading: "Congratulations! You completed today's yoga practice.",
    summaryWarrior1Label: "Warrior I",
    summaryTotalTimeLabel: "Total Practice Time",
    summaryStatusLabel: "Status",
    summaryStatusDone: "Completed",
    btnStartNewPractice: "Start New Practice",
    setupTitle: "Full-Body Setup",
    setupDistanceHtml:
      `Step <strong>${CAMERA_SETUP_CONFIG.distanceHint}</strong>. ${CAMERA_SETUP_CONFIG.deviceNote}`,
    setupVisibleHtml:
      "Keep your <strong>head, shoulders, hips, knees, ankles, and feet</strong> fully visible.",
    setupHeightText: "Place your device at chest or waist height in a well-lit space.",
    poseInstructionsTitle: "How to Perform Tadasana",
    poseSteps: [
      "Stand straight.",
      "Keep both feet on the floor.",
      "Keep your knees straight but relaxed.",
      "Keep your hips balanced.",
      "Keep your shoulders level.",
      "Keep your head straight.",
      "Relax your arms beside your body.",
      "Breathe slowly.",
      "Hold the pose for 20–30 seconds."
    ],
    bodyDetectionLabel: "Body Detection:",
    bodyWaiting: "Waiting for camera",
    bodyWaitingShort: "Waiting",
    bodyLoading: "Loading model...",
    bodyUnavailable: "Camera unavailable",
    bodyChecking: "Checking body...",
    bodyFull: "Full body detected",
    bodyPartial: "Full body not visible",
    bodyNone: "No body detected",
    bodyDefaultMsg: "Start the camera and step back until your full body is visible from head to feet.",
    bodyLoadingMsg: "Preparing pose detection. Please wait a moment.",
    bodyUnavailableMsg: "Allow camera permission and click Start to try again.",
    bodyCheckingMsg: "Step back until your head, shoulders, hips, knees, ankles, and feet fit in the frame.",
    bodyFullMsg: "Great! Your entire body is clearly visible from head to feet.",
    bodyPartialMsg: (missing, tip) => `Cannot clearly see your ${missing}.${tip}`,
    tipStepBack: " Step farther back from the camera.",
    tipTiltDown: " Step back or tilt the camera slightly down.",
    tipTiltUp: " Step back or tilt the camera slightly up.",
    tipClearView: " Make sure nothing blocks your view.",
    regions: {
      head: "Head",
      shoulders: "Shoulders",
      hips: "Hips",
      knees: "Knees",
      ankles: "Ankles",
      feet: "Feet"
    },
    statusNotStarted: "Camera is not started.",
    statusLoadingModel: "Loading pose detection model...",
    statusRequestingCam: "Requesting webcam permission...",
    statusCamActive: "Camera active. Stand where your full body is visible.",
    statusBodyDetected: "Body detected! Pose tracking is working.",
    statusPartialBody: "Partial body detected. Adjust your position.",
    statusNoBody: "No body detected. Move into the camera frame.",
    sessionLabel: "Session",
    btnReset: "Reset",
    btnVoiceOn: "Voice: On",
    btnVoiceOff: "Voice: Off",
    btnVoiceUnavailable: "Voice: Unavailable",
    btnExitTrainer: "Exit Trainer Mode",
    btnStartCam: "Start Camera & Pose Tracking",
    btnTrackingActive: "Tracking Active",
    btnStartTrainer: "Start Trainer Mode",
    placeholderTitle: "Full-body camera preview",
    placeholderSubtitle: "Frame your head to feet inside the view",
    voiceNoteOn: "Voice coaching is on (speaks once per posture change, stays silent while unchanged).",
    voiceNoteOff: "Voice coaching is muted. Turn it on to hear posture cues.",
    voiceNoteUnsupported: "Voice feedback is not supported in this browser.",
    voiceFallbackTaMissing: "",
    lastSpokenPrefix: "Last spoken:",
    voiceEnabledSpeak: "Voice feedback enabled.",
    cameraReadySpeak: "Camera active.",
    trainerEnteredSpeak: "Trainer mode started.",
    assessmentTitleTadasana: "Tadasana Assessment",
    assessmentTitleWarrior1: "Warrior I Assessment",
    scoreLabel: "Posture Score",
    scoreNote: "Approximate prototype score — not a medical or professional yoga assessment.",
    coachingLabel: "Live Feedback",
    badgeCorrect: "Correct Posture",
    badgeIncorrect: "Incorrect Posture",
    badgeChecking: "Checking posture...",
    badgePaused: "Paused",
    badgeCompleted: "Completed",
    badgeRulesPending: "Rules Pending",
    alsoDetected: (list) => `Also detected: ${list.join(", ")}.`,
    criteriaNames: {
      head: "Head",
      shoulders: "Shoulders",
      hips: "Hips",
      sideways: "Torso (Sideways)",
      forward: "Torso (Forward)",
      knees: "Knees",
      heels: "Heels"
    },
    secondaryNames: {
      forward: "forward lean",
      sideways: "side lean",
      shoulders: "uneven shoulders",
      hips: "uneven hips",
      knees: "bent knees",
      heels: "lifted heels",
      head: "tilted head"
    },
    pills: {
      tilted: "Tilted",
      straight: "Straight",
      uneven: "Uneven",
      level: "Level",
      leaning: "Leaning",
      upright: "Upright",
      bent: "Bent",
      lifted: "Lifted",
      flat: "Flat"
    },
    detailWaiting: "Waiting",
    detailChecking: "Checking...",
    detailHeadChecking: "Checking head...",
    detailForwardUnavail: "3D estimate unavailable",
    detailHeelsUnclear: "Feet unclear — checking",
    detailHeelsRaised: "Heels raised",
    detailHeelsFlat: "On the floor",
    detailTilt: (deg) => `${deg}° tilt`,
    detailSideLean: (deg) => `${deg}° side lean`,
    detailForwardEst: (deg) => `${deg}° forward est.`,
    posture: {
      forward: "Your posture is incorrect. Stand straight.",
      sideways: "You are leaning to one side. Balance your body.",
      shoulders: "Your shoulders are uneven. Keep them level.",
      hips: "Your hips are uneven. Balance your hips.",
      knees: "Your knees are bent. Straighten them gently.",
      heels: "Your heels are lifted. Keep them on the floor.",
      head: "Your head is tilted. Look straight ahead.",
      fullBodyMissing: "I cannot see your full body. Move back a little.",
      checking: "Checking posture...",
      correct: "Correct! Your Tadasana posture looks good. Keep holding the pose."
    },
    hudSetOf: (setNum, total) => `Set ${setNum} of ${total}`,
    hudCompletedSetOf: (total) => `Completed (${total} of ${total})`,
    hudMonitorActive: "Monitoring Active",
    hudMonitorPaused: "Monitoring Paused",
    hudMonitorPending: "Warrior I Monitoring",
    hudMonitorReady: "Getting Ready",
    hudMonitorRest: "5-second rest",
    hudTimerSet: "Set Timer",
    hudTimerRest: "5-second rest",
    hudTimerReady: "Ready",
    hudTimerPaused: "Paused",
    hudTimerDone: "Done",
    btnPause: "Pause",
    btnResume: "Resume",
    btnStartWarrior1: "Start Warrior I",
    btnExitPractice: "Exit Practice",
    hudMsgActiveTadasana: "Hold Tadasana steadily while posture monitoring runs.",
    hudMsgActiveWarrior1: "Hold Warrior I steadily while posture monitoring runs.",
    hudMsgGetIntoPose: (asanaId, setNum) =>
      setNum === 3
        ? "Get ready for Set 3"
        : asanaId === "warrior1"
          ? "Get into Warrior I position"
          : "Get into Tadasana position",
    hudMsgCheckingPose: "Checking your posture...",
    hudMsgPositionConfirmed: "Perfect! Position confirmed.",
    hudMsgRest: () => "5-second rest — take a break and relax.",
    hudMsgRestPanel: () => "5-second rest — relax! Posture corrections are paused.",
    hudMsgPaused: "Paused. Press Resume to continue your countdown and readiness progress.",
    hudMsgPausedExitTrainer: "Set paused when exiting Trainer Mode.",
    hudMsgTadasanaCompleted: "Tadasana completed",
    hudMsgAsanaComplete: (name) => `${name} completed`,
    hudMsgSetCompleteStop: "Excellent! You have completed all 3 sets.",
    hudMsgPausedMonitoring: "Paused. Resume to continue posture monitoring.",
    warrior1PendingMsg: "Get into Warrior I position",
    warrior1InstructionsTitle: "How to Perform Warrior I (Virabhadrasana I)",
    warrior1FigureCaption: "Reference Pose: Warrior I",
    warrior1LimitNote: "Note: A single 2D webcam cannot accurately measure hip rotation, heel pressure, or 3D depth.",
    warrior1Steps: [
      "Stand straight with your feet together.",
      "Step one foot backward to create a comfortable wide stance.",
      "Turn your back foot slightly outward.",
      "Keep your front foot pointing forward.",
      "Bend your front knee while keeping it aligned over your ankle.",
      "Keep your back leg straight and your back heel grounded as comfortably as possible.",
      "Turn your hips and torso toward the front as comfortably as your flexibility allows.",
      "Raise both arms above your head.",
      "Keep your shoulders relaxed and torso upright.",
      "Look forward or slightly upward without straining your neck.",
      "Hold the position and breathe naturally."
    ],
    warrior1CriteriaNames: {
      stance: "Wide Stance",
      frontKnee: "Front Knee Bend",
      kneeOverAnkle: "Knee Over Ankle",
      backLeg: "Back Leg Extension",
      arms: "Arms Overhead",
      torso: "Upright Torso",
      headShoulders: "Head & Shoulders"
    },
    warrior1DiagTitle: "Warrior I Readiness Check",
    diagLabels: {
      fullBody: "Full body visible:",
      frontKnee: "Front knee:",
      arms: "Arms overhead:",
      backLeg: "Back leg:",
      torso: "Torso:",
      overall: "Overall posture:",
      stability: "Stability progress:"
    },
    diagValues: {
      yes: "Yes",
      no: "No",
      correct: "Correct",
      adjust: "Needs adjustment",
      checking: "Checking"
    },
    warrior1Cues: {
      checking: "Checking your posture...",
      fullBodyMissing: "Move back so your full body is visible.",
      stance: "Step your feet wider apart for Warrior I.",
      frontKnee: "Bend your front knee a little more.",
      kneeOverAnkle: "Keep your front knee aligned with your ankle.",
      backLeg: "Straighten your back leg gently.",
      arms: "Raise both arms overhead.",
      torso: "Keep your upper body upright.",
      headShoulders: "Keep your shoulders level and look straight ahead.",
      correct: "Perfect! Your Warrior I posture looks good."
    },
    set1DoneSpeak: () => "Great job! Set 1 completed. Let's get ready for Set 2.",
    set2DoneRestSpeak: () => "Excellent! Set 2 completed. Take a 5-second break and relax.",
    gettingReadySpeak: (asanaId, setNum) =>
      setNum === 3
        ? "Get ready for Set 3."
        : asanaId === "warrior1"
          ? "Get into Warrior I position."
          : "Get into Tadasana position.",
    setStartSpeak: (setNum) =>
      setNum === 3
        ? "Let's start Set 3."
        : `Perfect! Position confirmed. Starting Set ${setNum}.`,
    tadasanaToWarriorSpeak: "Tadasana completed! Excellent work. Now let's move to Warrior I (Virabhadrasana I).",
    warrior1CompleteSpeak: "Excellent! You have successfully completed Warrior I (Virabhadrasana I). Congratulations! Today's yoga practice is complete.",
    allSetsCompleteSpeak: "Congratulations! You completed today's yoga practice.",
    asanaDoneSpeak: () => "Excellent! Tadasana completed. Let's move to Warrior I.",
    footer: "AI-powered posture feedback prototype"
  },
  ta: {
    langTag: "ta-IN",
    tagline: "உங்கள் தனிப்பட்ட AI யோகா பயிற்சியாளர்",
    languageLabel: "மொழி",
    todaysPractice: "இன்றைய பயிற்சி",
    resetProgress: "முன்னேற்றத்தை மீட்டமை",
    asana1Order: "ஆசனம் 1",
    asana2Order: "ஆசனம் 2",
    tadasanaName: "தடாசனம்",
    tadasanaTitle: "தடாசனம் – மலை நிலை",
    tadasanaSubtitle: "மலை நிலை (Mountain Pose)",
    warrior1Name: "வீரபத்ராசனம் I (Warrior I)",
    warrior1Title: "வீரபத்ராசனம் I – Warrior I",
    warrior1Subtitle: "3 தடாசன செட்களை முடித்த பின் திறக்கும்",
    goalLabel: "இலக்கு:",
    goalValue: "3 செட்கள்",
    durationLabel: "நேரம்:",
    durationValue: `ஒரு செட்டிற்கு ${DEMO_SET_DURATION_SECONDS} விநாடிகள்`,
    totalTargetLabel: "மொத்த இலக்கு:",
    totalTargetValue: formatDurationLabel(DEMO_TOTAL_PER_ASANA_SECONDS, "ta"),
    progressLabel: "முன்னேற்றம்",
    setsFormat: (done, total) => `${done}/${total} செட்கள்`,
    setsCompletedFormat: (done, total) => `${done}/${total} செட்கள் முடிந்தன`,
    practiceSummary: (done, total, timeStr) =>
      `இன்று ${done} / ${total} செட்கள் முடிந்தன · மொத்த பயிற்சி நேரம்: ${timeStr}`,
    practiceSummaryDone: (total, timeStr) =>
      `அனைத்து ${total} செட்களும் முடிந்தன! மொத்த பயிற்சி நேரம்: ${timeStr}.`,
    practiceSummaryEmpty: "இன்றைய பயிற்சியை முடிக்க ஒவ்வொரு ஆசனத்திலும் 3 செட்களை செய்யவும்.",
    monitorLiveNote: "நேரடி உடல் நிலை கண்காணிப்பு இயக்கத்தில் உள்ளது",
    monitorPendingNote: "நேரடி வீரபத்ராசனம் I கண்காணிப்பு இயக்கத்தில் உள்ளது",
    badgeLocked: "பூட்டப்பட்டுள்ளது",
    badgeCompleted: "முடிந்தது",
    badgeInProgress: "நடக்கிறது",
    badgeReady: "பயிற்சியை தொடங்கு",
    btnStartPractice: "பயிற்சியை தொடங்கு",
    btnLocked: "பூட்டப்பட்டுள்ளது",
    btnPracticeAgain: "மீண்டும் பயிற்சி செய்",
    btnResumeSet: (n) => `செட் ${n} தொடர்`,
    btnContinuePractice: (n, total) => `பயிற்சியை தொடர் (செட் ${n}/${total})`,
    completionHeading: "வாழ்த்துக்கள்! இன்றைய யோகா பயிற்சியை நீங்கள் வெற்றிகரமாக முடித்துவிட்டீர்கள்.",
    summaryWarrior1Label: "வீரபத்ராசனம் I",
    summaryTotalTimeLabel: "மொத்த பயிற்சி நேரம்",
    summaryStatusLabel: "நிலை",
    summaryStatusDone: "முடிந்தது",
    btnStartNewPractice: "புதிய பயிற்சியை தொடங்கு",
    setupTitle: "முழு உடல் அமைப்பு",
    setupDistanceHtml:
      "உங்கள் முழு உடலும் திரையில் தெரியும் அளவுக்கு <strong>பின்னால் நகரவும்</strong> (சரியான தூரம் உங்கள் சாதனம் மற்றும் கேமரா லென்ஸை பொறுத்தது).",
    setupVisibleHtml:
      "உங்கள் <strong>தலை, தோள்கள், இடுப்பு, முழங்கால்கள், கணுக்கால் மற்றும் பாதங்கள்</strong> முழுமையாக தெரிய வேண்டும்.",
    setupHeightText: "நல்ல வெளிச்சம் உள்ள இடத்தில் சாதனத்தை மார்பு அல்லது இடுப்பு உயரத்தில் வைக்கவும்.",
    poseInstructionsTitle: "தடாசனம் செய்யும் முறை",
    poseSteps: [
      "நேராக நிற்கவும்.",
      "இரண்டு பாதங்களையும் தரையில் வைக்கவும்.",
      "முழங்கால்களை நேராக, ஆனால் தளர்வாக வைக்கவும்.",
      "இடுப்பை சமநிலையில் வைக்கவும்.",
      "தோள்களை ஒரே மட்டத்தில் வைக்கவும்.",
      "தலையை நேராக வைக்கவும்.",
      "கைகளை உடலின் பக்கங்களில் தளர்வாக விடவும்.",
      "மெதுவாக மூச்சு விடவும்.",
      "20–30 விநாடிகள் இந்த நிலையில் இருக்கவும்."
    ],
    bodyDetectionLabel: "உடல் கண்டறிதல்:",
    bodyWaiting: "கேமராவுக்காக காத்திருக்கிறது",
    bodyWaitingShort: "காத்திருக்கிறது",
    bodyLoading: "மாடல் ஏற்றப்படுகிறது...",
    bodyUnavailable: "கேமரா கிடைக்கவில்லை",
    bodyChecking: "உடல் சரிபார்க்கப்படுகிறது...",
    bodyFull: "முழு உடல் தெரிகிறது",
    bodyPartial: "முழு உடல் தெரியவில்லை",
    bodyNone: "உடல் தெரியவில்லை",
    bodyDefaultMsg: "கேமராவை இயக்கி, தலை முதல் பாதம் வரை தெரியும் வரை பின்னால் நகரவும்.",
    bodyLoadingMsg: "உடல் நிலை கண்டறிதல் தயாராகிறது. சிறிது காத்திருக்கவும்.",
    bodyUnavailableMsg: "கேமரா அனுமதி வழங்கி மீண்டும் Start பொத்தானை அழுத்தவும்.",
    bodyCheckingMsg: "தலை, தோள்கள், இடுப்பு, முழங்கால்கள், கணுக்கால், பாதங்கள் தெரியும் வரை பின்னால் நகரவும்.",
    bodyFullMsg: "நன்று! தலை முதல் பாதம் வரை உங்கள் முழு உடலும் தெளிவாக தெரிகிறது.",
    bodyPartialMsg: (missing, tip) => `உங்கள் ${missing} தெளிவாக தெரியவில்லை.${tip}`,
    tipStepBack: " கேமராவிலிருந்து இன்னும் பின்னால் நகரவும்.",
    tipTiltDown: " பின்னால் நகரவும் அல்லது கேமராவை சற்று கீழே சாய்க்கவும்.",
    tipTiltUp: " பின்னால் நகரவும் அல்லது கேமராவை சற்று மேலே சாய்க்கவும்.",
    tipClearView: " உங்கள் உடலை எதுவும் மறைக்காமல் பார்க்கவும்.",
    regions: {
      head: "தலை",
      shoulders: "தோள்கள்",
      hips: "இடுப்பு",
      knees: "முழங்கால்கள்",
      ankles: "கணுக்கால்",
      feet: "பாதங்கள்"
    },
    statusNotStarted: "கேமரா தொடங்கப்படவில்லை.",
    statusLoadingModel: "உடல் நிலை கண்டறிதல் மாடல் ஏற்றப்படுகிறது...",
    statusRequestingCam: "கேமரா அனுமதி கேட்கப்படுகிறது...",
    statusCamActive: "கேமரா இயங்குகிறது. உங்கள் முழு உடலும் தெரியும் இடத்தில் நிற்கவும்.",
    statusBodyDetected: "உடல் கண்டறியப்பட்டது! கண்காணிப்பு இயங்குகிறது.",
    statusPartialBody: "உடலின் ஒரு பகுதி மட்டுமே தெரிகிறது. நிலையை மாற்றவும்.",
    statusNoBody: "உடல் தெரியவில்லை. கேமரா முன்னால் நிற்கவும்.",
    sessionLabel: "நேரம்",
    btnReset: "மீட்டமை",
    btnVoiceOn: "குரல்: இயக்கு",
    btnVoiceOff: "குரல்: நிறுத்து",
    btnVoiceUnavailable: "குரல்: கிடைக்கவில்லை",
    btnExitTrainer: "பயிற்சி திரையை மூடு",
    btnStartCam: "கேமரா மற்றும் கண்காணிப்பை தொடங்கு",
    btnTrackingActive: "கண்காணிப்பு இயங்குகிறது",
    btnStartTrainer: "முழு திரை பயிற்சி",
    placeholderTitle: "முழு உடல் கேமரா முன்னோட்டம்",
    placeholderSubtitle: "தலை முதல் பாதம் வரை திரையில் தெரியும்படி நிற்கவும்",
    voiceNoteOn: "குரல் வழிகாட்டல் இயக்கத்தில் உள்ளது (நிலை மாறும்போது ஒருமுறை மட்டும் பேசும்).",
    voiceNoteOff: "குரல் வழிகாட்டல் நிறுத்தப்பட்டுள்ளது. கேட்க மீண்டும் இயக்கவும்.",
    voiceNoteUnsupported: "இந்த உலாவியில் குரல் வழிகாட்டல் ஆதரிக்கப்படவில்லை.",
    voiceFallbackTaMissing: "குறிப்பு: இந்த சாதனத்தில் தமிழ் குரல் இல்லை; அருகிலுள்ள கிடைக்கும் குரல் பயன்படுத்தப்படுகிறது. திரை வழிகாட்டுதல் தமிழில் இருக்கும்.",
    lastSpokenPrefix: "கடைசியாக கூறியது:",
    voiceEnabledSpeak: "குரல் வழிகாட்டல் இயக்கப்பட்டது.",
    cameraReadySpeak: "கேமரா இயங்குகிறது.",
    trainerEnteredSpeak: "பயிற்சி முறை தொடங்கப்பட்டது.",
    assessmentTitleTadasana: "தடாசன மதிப்பீடு",
    assessmentTitleWarrior1: "வீரபத்ராசனம் I மதிப்பீடு",
    scoreLabel: "உடல் நிலை மதிப்பெண்",
    scoreNote: "இது தோராயமான முன்மாதிரி மதிப்பெண் மட்டுமே — மருத்துவ அல்லது தொழில்முறை யோகா மதிப்பீடு அல்ல.",
    coachingLabel: "நேரடி வழிகாட்டல்",
    badgeCorrect: "சரியான நிலை",
    badgeIncorrect: "தவறான நிலை",
    badgeChecking: "உடல் நிலை சரிபார்க்கப்படுகிறது...",
    badgePaused: "நிறுத்தப்பட்டது",
    badgeCompleted: "முடிந்தது",
    badgeRulesPending: "விதிகள் நிலுவையில்",
    alsoDetected: (list) => `மேலும் கண்டறியப்பட்டது: ${list.join(", ")}.`,
    criteriaNames: {
      head: "தலை",
      shoulders: "தோள்கள்",
      hips: "இடுப்பு",
      sideways: "உடல் (பக்கவாட்டு)",
      forward: "உடல் (முன்னோக்கி)",
      knees: "முழங்கால்கள்",
      heels: "குதிகால்கள்"
    },
    secondaryNames: {
      forward: "முன்னோக்கி சாய்வு",
      sideways: "பக்கவாட்டு சாய்வு",
      shoulders: "சமமில்லாத தோள்கள்",
      hips: "சமமில்லாத இடுப்பு",
      knees: "வளைந்த முழங்கால்கள்",
      heels: "உயர்ந்த குதிகால்கள்",
      head: "சாய்ந்த தலை"
    },
    pills: {
      tilted: "சாய்ந்துள்ளது",
      straight: "நேராக",
      uneven: "சமமில்லை",
      level: "சமம்",
      leaning: "சாய்வு",
      upright: "நேர்",
      bent: "வளைந்துள்ளது",
      lifted: "உயர்ந்துள்ளது",
      flat: "தரையில்"
    },
    detailWaiting: "காத்திருக்கிறது",
    detailChecking: "சரிபார்க்கிறது...",
    detailHeadChecking: "தலை சரிபார்க்கப்படுகிறது...",
    detailForwardUnavail: "3D மதிப்பீடு கிடைக்கவில்லை",
    detailHeelsUnclear: "பாதம் தெளிவாக இல்லை",
    detailHeelsRaised: "குதிகால்கள் உயர்ந்துள்ளன",
    detailHeelsFlat: "தரையில் உள்ளன",
    detailTilt: (deg) => `${deg}° சாய்வு`,
    detailSideLean: (deg) => `${deg}° பக்க சாய்வு`,
    detailForwardEst: (deg) => `${deg}° முன் சாய்வு`,
    posture: {
      forward: "உங்கள் உடல் நிலை சரியில்லை. நேராக நிற்கவும்.",
      sideways: "நீங்கள் ஒரு பக்கம் சாய்கிறீர்கள். உடலை சமநிலையில் வைக்கவும்.",
      shoulders: "உங்கள் தோள்கள் ஒரே மட்டத்தில் இல்லை. சமமாக வைக்கவும்.",
      hips: "உங்கள் இடுப்பு சமநிலையில் இல்லை. சமமாக வைக்கவும்.",
      knees: "உங்கள் முழங்கால்கள் வளைந்துள்ளன. மெதுவாக நேராக்கவும்.",
      heels: "உங்கள் குதிகால்கள் உயர்ந்துள்ளன. தரையில் வைக்கவும்.",
      head: "உங்கள் தலை சாய்ந்துள்ளது. நேராகப் பார்க்கவும்.",
      fullBodyMissing: "உங்கள் முழு உடலையும் பார்க்க முடியவில்லை. சற்று பின்னால் நகரவும்.",
      checking: "உடல் நிலை சரிபார்க்கப்படுகிறது...",
      correct: "சரி! உங்கள் தடாசன நிலை நன்றாக உள்ளது. இந்த நிலையிலேயே தொடரவும்."
    },
    hudSetOf: (setNum, total) => `செட் ${setNum} / ${total}`,
    hudCompletedSetOf: (total) => `முடிந்தது (${total} / ${total})`,
    hudMonitorActive: "கண்காணிப்பு இயங்குகிறது",
    hudMonitorPaused: "கண்காணிப்பு நிறுத்தம்",
    hudMonitorPending: "வீரபத்ராசனம் I கண்காணிப்பு",
    hudMonitorReady: "தயாராகவும்",
    hudMonitorRest: "5 விநாடி ஓய்வு",
    hudTimerSet: "செட் நேரம்",
    hudTimerRest: "5 விநாடி ஓய்வு",
    hudTimerReady: "தயார்",
    hudTimerPaused: "நிறுத்தம்",
    hudTimerDone: "முடிந்தது",
    btnPause: "நிறுத்து",
    btnResume: "தொடர்",
    btnStartWarrior1: "வீரபத்ராசனம் I தொடங்கு",
    btnExitPractice: "பயிற்சியை மூடு",
    hudMsgActiveTadasana: "கண்காணிப்பு நடக்கும் போது தடாசனத்தில் நிலையாக நிற்கவும்.",
    hudMsgActiveWarrior1: "கண்காணிப்பு நடக்கும் போது வீரபத்ராசனத்தில் நிலையாக நிற்கவும்.",
    hudMsgGetIntoPose: (asanaId, setNum) =>
      setNum === 3
        ? "செட் 3-க்கு தயாராகுங்கள்"
        : asanaId === "warrior1"
          ? "வீரபத்ராசனம் I நிலைக்கு வாருங்கள்"
          : "தடாசன நிலைக்கு வாருங்கள்",
    hudMsgCheckingPose: "உங்கள் உடல் நிலை சரிபார்க்கப்படுகிறது...",
    hudMsgPositionConfirmed: "சிறப்பு! நிலை உறுதி செய்யப்பட்டது.",
    hudMsgRest: () => "5 விநாடி ஓய்வு — தளர்வாக இருங்கள்.",
    hudMsgRestPanel: () => "5 விநாடி ஓய்வு — தளர்வாக இருங்கள்! உடல் நிலை திருத்தங்கள் நிறுத்தப்பட்டுள்ளன.",
    hudMsgPaused: "நிறுத்தப்பட்டது. தொடர 'தொடர்' பொத்தானை அழுத்தவும்.",
    hudMsgPausedExitTrainer: "பயிற்சி திரையை மூடியதால் செட் நிறுத்தப்பட்டது.",
    hudMsgTadasanaCompleted: "தடாசனம் முடிந்தது",
    hudMsgAsanaComplete: (name) => `${name} முடிந்தது`,
    hudMsgSetCompleteStop: "மிகச்சிறப்பு! நீங்கள் அனைத்து 3 செட்களையும் முடித்துவிட்டீர்கள்.",
    hudMsgPausedMonitoring: "நிறுத்தப்பட்டது. கண்காணிப்பை தொடர 'தொடர்' பொத்தானை அழுத்தவும்.",
    warrior1PendingMsg: "வீரபத்ராசனம் I நிலைக்கு வாருங்கள்",
    warrior1InstructionsTitle: "வீரபத்ராசனம் I (Warrior I) செய்யும் முறை",
    warrior1FigureCaption: "மாதிரி நிலை: வீரபத்ராசனம் I",
    warrior1LimitNote: "குறிப்பு: ஒரு 2D வெப்கேம் மூலம் இடுப்பு சுழற்சி, குதிகால் அழுத்தம் அல்லது 3D ஆழத்தை துல்லியமாக அளக்க முடியாது.",
    warrior1Steps: [
      "இரண்டு பாதங்களையும் சேர்த்து நேராக நிற்கவும்.",
      "ஒரு பாதத்தை பின்னால் வைத்து வசதியான அகலமான நிலையில் நிற்கவும்.",
      "பின் பாதத்தை சற்று வெளிப்புறமாக திருப்பவும்.",
      "முன் பாதத்தை நேராக முன்னோக்கி வைக்கவும்.",
      "முன் முழங்காலை மடக்கி, கணுக்காலுக்கு நேராக மேலே வைக்கவும்.",
      "பின் காலை நேராக வைத்து, பின் குதிகாலை வசதியாக தரையில் வைக்கவும்.",
      "உங்கள் நெகிழ்வுத்தன்மைக்கேற்ப இடுப்பையும் உடலையும் முன்னோக்கி திருப்பவும்.",
      "இரண்டு கைகளையும் தலைக்கு மேலே உயர்த்தவும்.",
      "தோள்களை தளர்வாகவும் உடலை நேராகவும் வைக்கவும்.",
      "கழுத்தை அழுத்தாமல் நேராக அல்லது சற்று மேலே பார்க்கவும்.",
      "இந்த நிலையில் நின்று இயல்பாக மூச்சு விடவும்."
    ],
    warrior1CriteriaNames: {
      stance: "அகலமான நிலை",
      frontKnee: "முன் முழங்கால் மடிப்பு",
      kneeOverAnkle: "முழங்கால்–கணுக்கால் நேர்",
      backLeg: "பின் கால் நேர்நிலை",
      arms: "கைகள் மேலே",
      torso: "நேரான உடல்",
      headShoulders: "தலை & தோள்கள்"
    },
    warrior1DiagTitle: "வீரபத்ராசனம் I தயார்நிலை சரிபார்ப்பு",
    diagLabels: {
      fullBody: "முழு உடல் தெரிகிறதா:",
      frontKnee: "முன் முழங்கால்:",
      arms: "கைகள் மேலே:",
      backLeg: "பின் கால்:",
      torso: "உடல்:",
      overall: "மொத்த நிலை:",
      stability: "நிலைத்தன்மை:"
    },
    diagValues: {
      yes: "ஆம்",
      no: "இல்லை",
      correct: "சரி",
      adjust: "மாற்றம் தேவை",
      checking: "சரிபார்க்கிறது"
    },
    warrior1Cues: {
      checking: "உங்கள் உடல் நிலை சரிபார்க்கப்படுகிறது...",
      fullBodyMissing: "உங்கள் முழு உடலும் தெரியும்படி பின்னால் நகரவும்.",
      stance: "வீரபத்ராசனம் I-க்காக பாதங்களை அகலமாக வைக்கவும்.",
      frontKnee: "முன் முழங்காலை இன்னும் சற்று மடக்கவும்.",
      kneeOverAnkle: "முன் முழங்காலை கணுக்காலுக்கு நேராக வைக்கவும்.",
      backLeg: "பின் காலை மெதுவாக நேராக்கவும்.",
      arms: "இரண்டு கைகளையும் தலைக்கு மேலே உயர்த்தவும்.",
      torso: "மேல் உடலை நேராக வைக்கவும்.",
      headShoulders: "தோள்களை சமமாக வைத்து நேராகப் பார்க்கவும்.",
      correct: "சிறப்பு! உங்கள் வீரபத்ராசனம் I நிலை நன்றாக உள்ளது."
    },
    set1DoneSpeak: () => "நல்ல முயற்சி! முதல் செட் முடிந்தது. இரண்டாவது செட்டுக்குத் தயாராகுங்கள்.",
    set2DoneRestSpeak: () => "மிகச்சிறப்பு! இரண்டாவது செட் முடிந்தது. 5 விநாடிகள் ஓய்வு எடுத்துக்கொள்ளுங்கள்.",
    gettingReadySpeak: (asanaId, setNum) =>
      setNum === 3
        ? "மூன்றாவது செட்டுக்குத் தயாராகுங்கள்."
        : asanaId === "warrior1"
          ? "வீரபத்ராசனம் ஒன்று நிலைக்கு வாருங்கள்."
          : "தடாசன நிலைக்கு வாருங்கள்.",
    setStartSpeak: (setNum) =>
      setNum === 3
        ? "மூன்றாவது செட்டை தொடங்குவோம்."
        : `சிறப்பு! நிலை உறுதி செய்யப்பட்டது. செட் ${setNum} தொடங்குகிறது.`,
    tadasanaToWarriorSpeak: "தாடாசனம் முடிந்தது! அருமையாகச் செய்தீர்கள். இப்போது வீரபத்ராசனத்திற்குச் செல்லலாம்.",
    warrior1CompleteSpeak: "அருமை! நீங்கள் வீரபத்ராசனத்தை வெற்றிகரமாக முடித்துவிட்டீர்கள். வாழ்த்துகள்! இன்றைய யோகா பயிற்சி நிறைவடைந்தது.",
    allSetsCompleteSpeak: "வாழ்த்துக்கள்! இன்றைய யோகா பயிற்சியை நீங்கள் வெற்றிகரமாக முடித்துவிட்டீர்கள்.",
    asanaDoneSpeak: () => "மிகச்சிறப்பு! தடாசனம் முடிந்தது. இப்போது வீரபத்ராசனம் ஒன்றுக்குச் செல்வோம்.",
    footer: "AI உதவியுடன் உடல் நிலை வழிகாட்டும் முன்மாதிரி"
  }
};

let currentLanguage = "en";
let lastBodyVisibilitySnapshot = {
  state: "idle",
  missingLabels: [],
  tipKey: null,
  regions: null
};
let lastEvaluationSnapshot = null;
let lastStableFeedbackKey = "paused";
let lastFullBodyVisible = false;
let lastCorrectPoseDetected = false;

function t() {
  return I18N[currentLanguage] || I18N.en;
}

function getAsanaLocalizedName(asana) {
  if (!asana) return "";
  return asana.id === "tadasana" ? t().tadasanaName : t().warrior1Name;
}

function getAsanaLocalizedTitle(asana) {
  if (!asana) return "";
  return asana.id === "tadasana" ? t().tadasanaTitle : t().warrior1Title;
}

/*
 * Selects the best available SpeechSynthesis voice for the requested language.
 * Tamil: prefers ta-IN, then any ta-* voice, then falls back cleanly.
 * English: prefers en-IN, then en-US, then any en-* voice.
 */
function selectVoiceForLanguage(voices, lang) {
  const meta = typeof LANGUAGE_META !== "undefined" ? LANGUAGE_META[lang] : null;
  const preferredTag = meta ? meta.langTag : (lang === "ta" ? "ta-IN" : "en-IN");
  if (!Array.isArray(voices) || voices.length === 0) {
    return { voice: null, langTag: preferredTag, isPreferred: false };
  }

  const normalize = (v) => String(v.lang || "").toLowerCase().replace("_", "-");

  if (lang === "ta" || (lang !== "en" && meta)) {
    const targetTag = meta ? meta.langTag.toLowerCase() : "ta-in";
    const targetPrefix = meta ? meta.prefix : "ta";
    const exact = voices.find((v) => normalize(v) === targetTag);
    if (exact) return { voice: exact, langTag: exact.lang, isPreferred: true };
    const anyMatch = voices.find((v) => normalize(v).startsWith(targetPrefix));
    if (anyMatch) return { voice: anyMatch, langTag: anyMatch.lang, isPreferred: true };
    const enIn = voices.find((v) => normalize(v) === "en-in");
    const fallback = enIn || voices.find((v) => v.default) || voices[0];
    return { voice: fallback || null, langTag: meta ? meta.langTag : "ta-IN", isPreferred: false };
  }

  const enIn = voices.find((v) => normalize(v) === "en-in");
  if (enIn) return { voice: enIn, langTag: enIn.lang, isPreferred: true };
  const enUs = voices.find((v) => normalize(v) === "en-us");
  if (enUs) return { voice: enUs, langTag: enUs.lang, isPreferred: true };
  const anyEn = voices.find((v) => normalize(v).startsWith("en"));
  if (anyEn) return { voice: anyEn, langTag: anyEn.lang, isPreferred: true };
  const fallback = voices.find((v) => v.default) || voices[0];
  return { voice: fallback || null, langTag: "en-US", isPreferred: false };
}

function getAvailableVoices() {
  if (!voiceSupported || typeof window.speechSynthesis.getVoices !== "function") {
    return [];
  }
  return window.speechSynthesis.getVoices() || [];
}

function loadSavedLanguage() {
  try {
    const saved = window.localStorage.getItem(PRACTICE_CONFIG.languageStorageKey);
    if (SUPPORTED_LANGUAGES.includes(saved)) {
      currentLanguage = saved;
    }
  } catch (_) {}
}

function saveLanguage(lang) {
  try {
    window.localStorage.setItem(PRACTICE_CONFIG.languageStorageKey, lang);
  } catch (_) {}
}

const practiceState = {
  completedSets: {
    tadasana: 0,
    warrior1: 0
  },
  totalPracticeSeconds: 0,
  sessionCompleted: false,
  dailyHistory: {},
  totalCompletedSessions: 0,
  currentView: "dashboard",

  // Separate explicit states:
  // "idle" | "active_set" | "rest" | "getting_ready" | "paused" | "completed"
  phase: "idle",
  pausedFromPhase: null,
  activeAsanaId: null,
  currentSetNumber: 1,

  // Separate timer values & interval handles (never run simultaneously).
  activeSetRemainingMs: PRACTICE_CONFIG.defaultSetDurationSeconds * 1000,
  activeSetIntervalId: null,
  activeSetLastTickMs: null,

  restRemainingMs: PRACTICE_CONFIG.restAfterSet2Seconds * 1000,
  restIntervalId: null,
  restLastTickMs: null,

  readyHoldMs: 0,
  readyIntervalId: null,
  readyLastTickMs: null,

  transitionTimeoutId: null,
  transitioningToWarrior1: false,
  transitionAnnouncedForAsana: null,
  warrior1CompleteAnnounced: false,
  finalSpeechTimeoutId: null,

  setElapsedAccountedMs: 0
};

const STATE_COLORS = {
  pass: "#36e27b",
  warn: "#f5b942",
  attention: "#ef4444",
  paused: "#36e27b"
};

const assessmentState = {
  samples: [],
  conditionFailing: {
    forward: false,
    sideways: false,
    shoulders: false,
    hips: false,
    knees: false,
    heels: false,
    head: false
  },
  heelBaselineSamples: [],
  heelBaselineRatio: null,
  activeFeedbackKey: "paused",
  activeFeedbackText: "Move into the camera frame to continue assessment.",
  activeFeedbackLevel: "paused",
  pendingFeedbackKey: null,
  pendingSinceMs: 0,
  lastCriterionStates: null
};

function syncCameraLayout() {
  if (video.videoWidth > 0 && video.videoHeight > 0) {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ratio = video.videoWidth / video.videoHeight;
    cameraBox.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
    cameraBox.style.setProperty("--cam-ratio", ratio.toFixed(4));
  }
}

function getCurrentAspectRatio() {
  if (video.videoWidth > 0 && video.videoHeight > 0) {
    return video.videoWidth / video.videoHeight;
  }
  return 4 / 3;
}

function isLandmarkVisibleAndInFrame(point, threshold = VISIBILITY_THRESHOLD) {
  return Boolean(
    point &&
    (point.visibility ?? 0) > threshold &&
    point.x >= 0 &&
    point.x <= 1 &&
    point.y >= 0 &&
    point.y <= 1
  );
}

function evaluateBodyVisibility(landmarks) {
  const results = {};
  const missingLabels = [];

  for (const region of BODY_REGIONS) {
    let visible = false;

    if (region.mode === "any") {
      visible = region.indices.some((idx) => isLandmarkVisibleAndInFrame(landmarks[idx]));
    } else if (region.mode === "all") {
      visible = region.indices.every((idx) => isLandmarkVisibleAndInFrame(landmarks[idx]));
    } else if (region.mode === "pairs") {
      visible = region.groups.every((group) =>
        group.some((idx) => isLandmarkVisibleAndInFrame(landmarks[idx]))
      );
    }

    results[region.key] = visible;
    if (!visible) {
      missingLabels.push(region.label);
    }
  }

  return {
    regions: results,
    missingLabels,
    isFullBody: missingLabels.length === 0
  };
}

function formatList(items) {
  if (items.length <= 1) return items[0] || "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

/* ---------- Reusable Geometry & Angle Helpers ---------- */

function toIsotropicPoint(point, aspectRatio = 1) {
  return {
    x: point.x * aspectRatio,
    y: point.y
  };
}

function getMidpoint(a, b) {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2
  };
}

function getDistance(a, b, aspectRatio = 1) {
  const pa = toIsotropicPoint(a, aspectRatio);
  const pb = toIsotropicPoint(b, aspectRatio);
  return Math.hypot(pa.x - pb.x, pa.y - pb.y);
}

/*
 * Calculates the interior angle (0°–180°) at point B formed by segments BA and BC.
 * Scales X by aspectRatio so non-square camera frames do not distort joint angles.
 */
function calculateAngle(pointA, pointB, pointC, aspectRatio = 1) {
  const a = toIsotropicPoint(pointA, aspectRatio);
  const b = toIsotropicPoint(pointB, aspectRatio);
  const c = toIsotropicPoint(pointC, aspectRatio);

  const abX = a.x - b.x;
  const abY = a.y - b.y;
  const cbX = c.x - b.x;
  const cbY = c.y - b.y;

  const magAB = Math.hypot(abX, abY);
  const magCB = Math.hypot(cbX, cbY);
  if (magAB === 0 || magCB === 0) return null;

  const dot = abX * cbX + abY * cbY;
  const cosine = Math.min(1, Math.max(-1, dot / (magAB * magCB)));
  return (Math.acos(cosine) * 180) / Math.PI;
}

/*
 * Measures how far a segment connecting two points tilts from horizontal (0°–90°).
 */
function calculateHorizontalTiltDeg(pointA, pointB, aspectRatio = 1) {
  const a = toIsotropicPoint(pointA, aspectRatio);
  const b = toIsotropicPoint(pointB, aspectRatio);
  const dx = Math.abs(b.x - a.x);
  const dy = Math.abs(b.y - a.y);
  if (dx === 0 && dy === 0) return null;
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

/*
 * Measures how far a segment connecting two points leans from vertical (0°–90°).
 */
function calculateVerticalLeanDeg(topPoint, bottomPoint, aspectRatio = 1) {
  const top = toIsotropicPoint(topPoint, aspectRatio);
  const bottom = toIsotropicPoint(bottomPoint, aspectRatio);
  const dx = Math.abs(top.x - bottom.x);
  const dy = Math.abs(bottom.y - top.y);
  if (dx === 0 && dy === 0) return null;
  return (Math.atan2(dx, dy) * 180) / Math.PI;
}

/* ---------- Piecewise Linear Criterion Scoring ---------- */

function scoreMaxThreshold(value, failValue, maxValue) {
  if (value <= failValue) return 100;
  if (value >= maxValue) return 0;
  const t = (value - failValue) / (maxValue - failValue);
  return Math.max(0, 80 - t * 80);
}

function scoreMinThreshold(value, failBelowValue, minValue) {
  if (value >= failBelowValue) return 100;
  if (value <= minValue) return 0;
  const t = (failBelowValue - value) / (failBelowValue - minValue);
  return Math.max(0, 80 - t * 80);
}

/* ---------- Independent Tadasana Condition Checks ---------- */
/*
 * NOTE: Hand, elbow, and wrist landmarks (indices 13–22) are NEVER read by any
 * posture check below. Moving arms/hands cannot trigger heel, hip, knee, or head errors.
 */

function checkShoulders(landmarks, aspectRatio) {
  const minVis = TADASANA_CONFIG.assessmentVisibility;
  const leftShoulder = landmarks[11];
  const rightShoulder = landmarks[12];
  if (
    !isLandmarkVisibleAndInFrame(leftShoulder, minVis) ||
    !isLandmarkVisibleAndInFrame(rightShoulder, minVis)
  ) {
    return null;
  }
  const width = getDistance(leftShoulder, rightShoulder, aspectRatio);
  if (width < 0.04) return null;
  return calculateHorizontalTiltDeg(leftShoulder, rightShoulder, aspectRatio);
}

function checkHips(landmarks, aspectRatio) {
  const minVis = TADASANA_CONFIG.assessmentVisibility;
  const leftShoulder = landmarks[11];
  const rightShoulder = landmarks[12];
  const leftHip = landmarks[23];
  const rightHip = landmarks[24];
  if (
    !isLandmarkVisibleAndInFrame(leftShoulder, minVis) ||
    !isLandmarkVisibleAndInFrame(rightShoulder, minVis) ||
    !isLandmarkVisibleAndInFrame(leftHip, minVis) ||
    !isLandmarkVisibleAndInFrame(rightHip, minVis)
  ) {
    return null;
  }
  const hipWidth = getDistance(leftHip, rightHip, aspectRatio);
  if (hipWidth < 0.03) return null;
  return calculateHorizontalTiltDeg(leftHip, rightHip, aspectRatio);
}

function checkSidewaysLean(landmarks, aspectRatio) {
  const minVis = TADASANA_CONFIG.assessmentVisibility;
  const leftShoulder = landmarks[11];
  const rightShoulder = landmarks[12];
  const leftHip = landmarks[23];
  const rightHip = landmarks[24];
  if (
    !isLandmarkVisibleAndInFrame(leftShoulder, minVis) ||
    !isLandmarkVisibleAndInFrame(rightShoulder, minVis) ||
    !isLandmarkVisibleAndInFrame(leftHip, minVis) ||
    !isLandmarkVisibleAndInFrame(rightHip, minVis)
  ) {
    return null;
  }
  const shoulderMid = getMidpoint(leftShoulder, rightShoulder);
  const hipMid = getMidpoint(leftHip, rightHip);
  return calculateVerticalLeanDeg(shoulderMid, hipMid, aspectRatio);
}

function checkForwardLean(worldLandmarks) {
  if (!worldLandmarks || worldLandmarks.length < 25) return null;
  const ls = worldLandmarks[11];
  const rs = worldLandmarks[12];
  const lh = worldLandmarks[23];
  const rh = worldLandmarks[24];
  const minVis = TADASANA_CONFIG.forwardVisibility;

  if (
    !ls || !rs || !lh || !rh ||
    (ls.visibility ?? 0) < minVis ||
    (rs.visibility ?? 0) < minVis ||
    (lh.visibility ?? 0) < minVis ||
    (rh.visibility ?? 0) < minVis
  ) {
    return null;
  }

  const shoulderMidY = (ls.y + rs.y) / 2;
  const shoulderMidZ = (ls.z + rs.z) / 2;
  const hipMidY = (lh.y + rh.y) / 2;
  const hipMidZ = (lh.z + rh.z) / 2;

  // MediaPipe worldLandmarks: +Y down, -Z toward camera.
  // Forward lean makes shoulderMidZ more negative than hipMidZ.
  const dy = hipMidY - shoulderMidY;
  const forwardDz = hipMidZ - shoulderMidZ;
  if (dy <= 0.05) return null;

  return Math.max(0, (Math.atan2(forwardDz, dy) * 180) / Math.PI);
}

function checkKnees(landmarks, aspectRatio) {
  const minVis = TADASANA_CONFIG.assessmentVisibility;
  const leftHip = landmarks[23];
  const leftKnee = landmarks[25];
  const leftAnkle = landmarks[27];
  const rightHip = landmarks[24];
  const rightKnee = landmarks[26];
  const rightAnkle = landmarks[28];

  const leftOk =
    isLandmarkVisibleAndInFrame(leftHip, minVis) &&
    isLandmarkVisibleAndInFrame(leftKnee, minVis) &&
    isLandmarkVisibleAndInFrame(leftAnkle, minVis);
  const rightOk =
    isLandmarkVisibleAndInFrame(rightHip, minVis) &&
    isLandmarkVisibleAndInFrame(rightKnee, minVis) &&
    isLandmarkVisibleAndInFrame(rightAnkle, minVis);

  if (!leftOk || !rightOk) return null;

  const leftDeg = calculateAngle(leftHip, leftKnee, leftAnkle, aspectRatio);
  const rightDeg = calculateAngle(rightHip, rightKnee, rightAnkle, aspectRatio);
  if (leftDeg === null || rightDeg === null) return null;

  return { leftDeg, rightDeg };
}

/*
 * Heel lift detection uses ONLY ankle (27, 28), heel (29, 30), and toe (31, 32) landmarks.
 * Requires strict visibility on BOTH feet so front-camera noise or arm movement cannot
 * trigger false "heels lifted" warnings.
 */
function checkHeels(landmarks, aspectRatio) {
  const minVis = TADASANA_CONFIG.heelVisibility;
  const leftAnkle = landmarks[27];
  const leftHeel = landmarks[29];
  const leftToe = landmarks[31];
  const rightAnkle = landmarks[28];
  const rightHeel = landmarks[30];
  const rightToe = landmarks[32];

  const bothFeetClear =
    isLandmarkVisibleAndInFrame(leftAnkle, minVis) &&
    isLandmarkVisibleAndInFrame(leftHeel, minVis) &&
    isLandmarkVisibleAndInFrame(leftToe, minVis) &&
    isLandmarkVisibleAndInFrame(rightAnkle, minVis) &&
    isLandmarkVisibleAndInFrame(rightHeel, minVis) &&
    isLandmarkVisibleAndInFrame(rightToe, minVis);

  if (!bothFeetClear) return null;

  const leftFootLen = getDistance(leftAnkle, leftToe, aspectRatio);
  const rightFootLen = getDistance(rightAnkle, rightToe, aspectRatio);
  if (leftFootLen < 0.015 || rightFootLen < 0.015) return null;

  // Vertical rise of heel above toe normalized solely by ankle-to-toe length.
  const leftLift = (leftToe.y - leftHeel.y) / leftFootLen;
  const rightLift = (rightToe.y - rightHeel.y) / rightFootLen;

  return {
    leftLift,
    rightLift,
    avgLift: (leftLift + rightLift) / 2,
    minLift: Math.min(leftLift, rightLift)
  };
}

/*
 * Head tilt uses ear landmarks (7, 8) and shoulder landmarks (11, 12).
 * Measures both ear-line tilt and lateral offset of ear midpoint over shoulder midpoint.
 */
function checkHeadTilt(landmarks, aspectRatio) {
  const minVis = TADASANA_CONFIG.assessmentVisibility;
  const leftEar = landmarks[7];
  const rightEar = landmarks[8];
  const leftShoulder = landmarks[11];
  const rightShoulder = landmarks[12];

  if (
    !isLandmarkVisibleAndInFrame(leftEar, minVis) ||
    !isLandmarkVisibleAndInFrame(rightEar, minVis) ||
    !isLandmarkVisibleAndInFrame(leftShoulder, minVis) ||
    !isLandmarkVisibleAndInFrame(rightShoulder, minVis)
  ) {
    return null;
  }

  const earTiltDeg = calculateHorizontalTiltDeg(leftEar, rightEar, aspectRatio);
  const earMid = getMidpoint(leftEar, rightEar);
  const shoulderMid = getMidpoint(leftShoulder, rightShoulder);
  const neckLeanDeg = calculateVerticalLeanDeg(earMid, shoulderMid, aspectRatio);

  if (earTiltDeg === null || neckLeanDeg === null) return null;

  // Use the stronger signal between tilted ears and head leaned away from shoulder center.
  return Math.max(earTiltDeg, neckLeanDeg * 0.85);
}

const POSTURE_CHECKS = {
  shoulders: {
    key: "shoulders",
    landmarks: [11, 12],
    message: POSTURE_MESSAGES.shoulders,
    measure: (lm, ar) => checkShoulders(lm, ar)
  },
  hips: {
    key: "hips",
    landmarks: [11, 12, 23, 24],
    message: POSTURE_MESSAGES.hips,
    measure: (lm, ar) => checkHips(lm, ar)
  },
  sideways: {
    key: "sideways",
    landmarks: [11, 12, 23, 24],
    message: POSTURE_MESSAGES.sideways,
    measure: (lm, ar) => checkSidewaysLean(lm, ar)
  },
  forward: {
    key: "forward",
    landmarks: [11, 12, 23, 24],
    message: POSTURE_MESSAGES.forward,
    measure: (_lm, _ar, wlm) => checkForwardLean(wlm)
  },
  knees: {
    key: "knees",
    landmarks: [23, 24, 25, 26, 27, 28],
    message: POSTURE_MESSAGES.knees,
    measure: (lm, ar) => checkKnees(lm, ar)
  },
  heels: {
    key: "heels",
    landmarks: [27, 28, 29, 30, 31, 32],
    message: POSTURE_MESSAGES.heels,
    measure: (lm, ar) => checkHeels(lm, ar)
  },
  head: {
    key: "head",
    landmarks: [7, 8, 11, 12],
    message: POSTURE_MESSAGES.head,
    measure: (lm, ar) => checkHeadTilt(lm, ar)
  }
};

function computeRawTadasanaMetrics(landmarks, aspectRatio = 1, worldLandmarks = null) {
  if (!landmarks) return null;

  const shoulderTiltDeg = POSTURE_CHECKS.shoulders.measure(landmarks, aspectRatio, worldLandmarks);
  const hipTiltDeg = POSTURE_CHECKS.hips.measure(landmarks, aspectRatio, worldLandmarks);
  const sidewaysLeanDeg = POSTURE_CHECKS.sideways.measure(landmarks, aspectRatio, worldLandmarks);
  const forwardLeanDeg = POSTURE_CHECKS.forward.measure(landmarks, aspectRatio, worldLandmarks);
  const knees = POSTURE_CHECKS.knees.measure(landmarks, aspectRatio, worldLandmarks);
  const heels = POSTURE_CHECKS.heels.measure(landmarks, aspectRatio, worldLandmarks);
  const headTiltDeg = POSTURE_CHECKS.head.measure(landmarks, aspectRatio, worldLandmarks);

  // Require core 2D regions (shoulders, hips, sideways, knees) to produce an assessment.
  if (
    shoulderTiltDeg === null ||
    hipTiltDeg === null ||
    sidewaysLeanDeg === null ||
    knees === null
  ) {
    return null;
  }

  return {
    shoulderTiltDeg,
    hipTiltDeg,
    sidewaysLeanDeg,
    forwardLeanDeg,
    leftKneeAngleDeg: knees.leftDeg,
    rightKneeAngleDeg: knees.rightDeg,
    heelAvgLift: heels ? heels.avgLift : null,
    heelMinLift: heels ? heels.minLift : null,
    headTiltDeg
  };
}

function updateHeelBaseline(avgLift) {
  if (avgLift === null || !Number.isFinite(avgLift)) return;
  if (assessmentState.heelBaselineSamples.length < TADASANA_CONFIG.heels.baselineFrames) {
    // Only record realistic flat-foot values into the initial baseline.
    if (avgLift < TADASANA_CONFIG.heels.failLiftRatio) {
      assessmentState.heelBaselineSamples.push(avgLift);
      if (assessmentState.heelBaselineSamples.length >= TADASANA_CONFIG.heels.baselineFrames) {
        const sorted = [...assessmentState.heelBaselineSamples].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        assessmentState.heelBaselineRatio = sorted[mid];
      }
    }
  }
}

function averageOptional(samples, key) {
  let sum = 0;
  let count = 0;
  for (const s of samples) {
    if (typeof s[key] === "number" && Number.isFinite(s[key])) {
      sum += s[key];
      count += 1;
    }
  }
  return count > 0 ? sum / count : null;
}

function averageSamples(samples) {
  return {
    shoulderTiltDeg: averageOptional(samples, "shoulderTiltDeg"),
    hipTiltDeg: averageOptional(samples, "hipTiltDeg"),
    sidewaysLeanDeg: averageOptional(samples, "sidewaysLeanDeg"),
    forwardLeanDeg: averageOptional(samples, "forwardLeanDeg"),
    leftKneeAngleDeg: averageOptional(samples, "leftKneeAngleDeg"),
    rightKneeAngleDeg: averageOptional(samples, "rightKneeAngleDeg"),
    heelAvgLift: averageOptional(samples, "heelAvgLift"),
    heelMinLift: averageOptional(samples, "heelMinLift"),
    headTiltDeg: averageOptional(samples, "headTiltDeg")
  };
}

function applyMaxHysteresis(prevFail, value, failThreshold, clearThreshold) {
  if (prevFail) return value > clearThreshold;
  return value > failThreshold;
}

function applyMinHysteresis(prevFail, value, failBelow, clearAbove) {
  if (prevFail) return value < clearAbove;
  return value < failBelow;
}

function evaluateMetrics(metrics, prevFailingMap = null, heelBaselineRatio = null) {
  const cfg = TADASANA_CONFIG;
  const w = cfg.weights;
  const prev = prevFailingMap || {};

  const shouldersFail = applyMaxHysteresis(
    Boolean(prev.shoulders),
    metrics.shoulderTiltDeg,
    cfg.shoulders.failDeg,
    cfg.shoulders.clearDeg
  );

  const hipsFail = applyMaxHysteresis(
    Boolean(prev.hips),
    metrics.hipTiltDeg,
    cfg.hips.failDeg,
    cfg.hips.clearDeg
  );

  const sidewaysFail = applyMaxHysteresis(
    Boolean(prev.sideways),
    metrics.sidewaysLeanDeg,
    cfg.sideways.failDeg,
    cfg.sideways.clearDeg
  );

  const worstKneeDeg = Math.min(metrics.leftKneeAngleDeg, metrics.rightKneeAngleDeg);
  const kneesFail = applyMinHysteresis(
    Boolean(prev.knees),
    worstKneeDeg,
    cfg.knees.failBelowDeg,
    cfg.knees.clearAboveDeg
  );

  const headAvailable = metrics.headTiltDeg !== null;
  const headFail =
    headAvailable &&
    applyMaxHysteresis(Boolean(prev.head), metrics.headTiltDeg, cfg.head.failTiltDeg, cfg.head.clearTiltDeg);

  const forwardAvailable = metrics.forwardLeanDeg !== null;
  const forwardFail =
    forwardAvailable &&
    applyMaxHysteresis(Boolean(prev.forward), metrics.forwardLeanDeg, cfg.forward.failDeg, cfg.forward.clearDeg);

  const heelsAvailable = metrics.heelAvgLift !== null && metrics.heelMinLift !== null;
  let heelsFail = false;
  if (heelsAvailable) {
    const absFail = applyMaxHysteresis(
      Boolean(prev.heels),
      metrics.heelMinLift,
      cfg.heels.failLiftRatio,
      cfg.heels.clearLiftRatio
    );
    let relFail = false;
    if (heelBaselineRatio !== null) {
      const rise = metrics.heelAvgLift - heelBaselineRatio;
      const minRise = metrics.heelMinLift - heelBaselineRatio;
      relFail = prev.heels
        ? rise > cfg.heels.baselineRiseClear && minRise > cfg.heels.baselineRiseClear * 0.65
        : rise > cfg.heels.baselineRiseFail && minRise > cfg.heels.baselineRiseFail * 0.65;
    }
    heelsFail = absFail || relFail;
  }

  const nextFailingMap = {
    forward: forwardFail,
    sideways: sidewaysFail,
    shoulders: shouldersFail,
    hips: hipsFail,
    knees: kneesFail,
    heels: heelsFail,
    head: headFail
  };

  const shoulderScore = scoreMaxThreshold(metrics.shoulderTiltDeg, cfg.shoulders.failDeg, cfg.shoulders.maxDeg);
  const hipScore = scoreMaxThreshold(metrics.hipTiltDeg, cfg.hips.failDeg, cfg.hips.maxDeg);
  const sidewaysScore = scoreMaxThreshold(metrics.sidewaysLeanDeg, cfg.sideways.failDeg, cfg.sideways.maxDeg);
  const kneeScore =
    (scoreMinThreshold(metrics.leftKneeAngleDeg, cfg.knees.failBelowDeg, cfg.knees.minDeg) +
      scoreMinThreshold(metrics.rightKneeAngleDeg, cfg.knees.failBelowDeg, cfg.knees.minDeg)) / 2;
  const headScore = headAvailable
    ? scoreMaxThreshold(metrics.headTiltDeg, cfg.head.failTiltDeg, cfg.head.maxTiltDeg)
    : null;
  const forwardScore = forwardAvailable
    ? scoreMaxThreshold(metrics.forwardLeanDeg, cfg.forward.failDeg, cfg.forward.maxDeg)
    : null;
  const heelsScore = heelsAvailable
    ? heelsFail
      ? 35
      : 100
    : null;

  const weightedEntries = [
    [shoulderScore, w.shoulders],
    [hipScore, w.hips],
    [sidewaysScore, w.sideways],
    [kneeScore, w.knees]
  ];
  if (headScore !== null) weightedEntries.push([headScore, w.head]);
  if (forwardScore !== null) weightedEntries.push([forwardScore, w.forward]);
  if (heelsScore !== null) weightedEntries.push([heelsScore, w.heels]);

  let weightedSum = 0;
  let activeWeight = 0;
  for (const [score, weight] of weightedEntries) {
    weightedSum += score * weight;
    activeWeight += weight;
  }

  let totalScore = activeWeight > 0 ? Math.round(weightedSum / activeWeight) : 0;

  const anyIncorrect = Object.values(nextFailingMap).some(Boolean);
  if (anyIncorrect && totalScore > 79) {
    totalScore = 79;
  }

  const allCoreEvaluated = headAvailable;
  const overallStatus = anyIncorrect ? "attention" : allCoreEvaluated ? "pass" : "paused";

  const criteria = {
    head: {
      key: "head",
      status: !headAvailable ? "paused" : headFail ? "attention" : "pass",
      score: headScore ?? 100,
      detail: !headAvailable ? "Checking head..." : `${metrics.headTiltDeg.toFixed(1)}° tilt`,
      pill: !headAvailable ? "—" : headFail ? "Tilted" : "Straight",
      feedback: POSTURE_CHECKS.head.message
    },
    shoulders: {
      key: "shoulders",
      status: shouldersFail ? "attention" : "pass",
      score: shoulderScore,
      detail: `${metrics.shoulderTiltDeg.toFixed(1)}° tilt`,
      pill: shouldersFail ? "Uneven" : "Level",
      feedback: POSTURE_CHECKS.shoulders.message
    },
    hips: {
      key: "hips",
      status: hipsFail ? "attention" : "pass",
      score: hipScore,
      detail: `${metrics.hipTiltDeg.toFixed(1)}° tilt`,
      pill: hipsFail ? "Uneven" : "Level",
      feedback: POSTURE_CHECKS.hips.message
    },
    sideways: {
      key: "sideways",
      status: sidewaysFail ? "attention" : "pass",
      score: sidewaysScore,
      detail: `${metrics.sidewaysLeanDeg.toFixed(1)}° side lean`,
      pill: sidewaysFail ? "Leaning" : "Upright",
      feedback: POSTURE_CHECKS.sideways.message
    },
    forward: {
      key: "forward",
      status: !forwardAvailable ? "paused" : forwardFail ? "attention" : "pass",
      score: forwardScore ?? 100,
      detail: !forwardAvailable ? "3D estimate unavailable" : `${metrics.forwardLeanDeg.toFixed(1)}° forward est.`,
      pill: !forwardAvailable ? "—" : forwardFail ? "Leaning" : "Upright",
      feedback: POSTURE_CHECKS.forward.message
    },
    knees: {
      key: "knees",
      status: kneesFail ? "attention" : "pass",
      score: kneeScore,
      detail: `L ${Math.round(metrics.leftKneeAngleDeg)}° · R ${Math.round(metrics.rightKneeAngleDeg)}°`,
      pill: kneesFail ? "Bent" : "Straight",
      feedback: POSTURE_CHECKS.knees.message
    },
    heels: {
      key: "heels",
      status: !heelsAvailable ? "paused" : heelsFail ? "attention" : "pass",
      score: heelsScore ?? 100,
      detail: !heelsAvailable
        ? "Feet unclear — checking"
        : heelsFail
          ? "Heels raised"
          : "On the floor",
      pill: !heelsAvailable ? "—" : heelsFail ? "Lifted" : "Flat",
      feedback: POSTURE_CHECKS.heels.message
    }
  };

  const primary = pickPrimaryFeedback(criteria, allCoreEvaluated);

  return {
    totalScore,
    overallStatus,
    criteria,
    failingMap: nextFailingMap,
    primaryCandidate: primary.candidate,
    secondaryLabels: primary.secondaryLabels
  };
}

function pickPrimaryFeedback(criteria, allCoreEvaluated = true) {
  const failing = CONDITION_PRIORITY
    .map((key) => criteria[key])
    .filter((item) => item && item.status === "attention");

  if (failing.length > 0) {
    const top = failing[0];
    const secondaryNames = {
      forward: "forward lean",
      sideways: "side lean",
      shoulders: "uneven shoulders",
      hips: "uneven hips",
      knees: "bent knees",
      heels: "lifted heels",
      head: "tilted head"
    };
    return {
      candidate: {
        key: `${top.key}_incorrect`,
        level: "attention",
        text: top.feedback
      },
      secondaryLabels: failing.slice(1).map((item) => secondaryNames[item.key])
    };
  }

  if (!allCoreEvaluated) {
    return {
      candidate: {
        key: "checking",
        level: "paused",
        text: POSTURE_MESSAGES.checking
      },
      secondaryLabels: []
    };
  }

  return {
    candidate: {
      key: "all_good",
      level: "pass",
      text: POSTURE_MESSAGES.correct
    },
    secondaryLabels: []
  };
}

function resolveStableFeedback(candidate, nowMs) {
  if (candidate.key === assessmentState.activeFeedbackKey) {
    assessmentState.pendingFeedbackKey = null;
    assessmentState.activeFeedbackText = candidate.text;
    assessmentState.activeFeedbackLevel = candidate.level;
    return {
      text: assessmentState.activeFeedbackText,
      level: assessmentState.activeFeedbackLevel
    };
  }

  if (assessmentState.activeFeedbackKey === "paused") {
    assessmentState.activeFeedbackKey = candidate.key;
    assessmentState.activeFeedbackText = candidate.text;
    assessmentState.activeFeedbackLevel = candidate.level;
    assessmentState.pendingFeedbackKey = null;
    return {
      text: assessmentState.activeFeedbackText,
      level: assessmentState.activeFeedbackLevel
    };
  }

  if (assessmentState.pendingFeedbackKey !== candidate.key) {
    assessmentState.pendingFeedbackKey = candidate.key;
    assessmentState.pendingSinceMs = nowMs;
  } else if (nowMs - assessmentState.pendingSinceMs >= TADASANA_CONFIG.feedbackHoldMs) {
    assessmentState.activeFeedbackKey = candidate.key;
    assessmentState.activeFeedbackText = candidate.text;
    assessmentState.activeFeedbackLevel = candidate.level;
    assessmentState.pendingFeedbackKey = null;
  }

  return {
    text: assessmentState.activeFeedbackText,
    level: assessmentState.activeFeedbackLevel
  };
}

function resetAssessment(message = "Move into the camera frame to continue assessment.") {
  assessmentState.samples = [];
  assessmentState.conditionFailing = {
    forward: false,
    sideways: false,
    shoulders: false,
    hips: false,
    knees: false,
    heels: false,
    head: false
  };
  assessmentState.activeFeedbackKey = "paused";
  assessmentState.activeFeedbackText = message;
  assessmentState.activeFeedbackLevel = "paused";
  assessmentState.pendingFeedbackKey = null;
  assessmentState.pendingSinceMs = 0;
  assessmentState.lastCriterionStates = null;

  renderPausedAssessmentUI(message);
}

function formatSessionTime(totalMs) {
  const totalSeconds = Math.max(0, Math.floor(totalMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

function getElapsedSessionMs(nowMs = Date.now()) {
  if (sessionState.startedAtMs === null) {
    return sessionState.accumulatedMs;
  }
  return sessionState.accumulatedMs + Math.max(0, nowMs - sessionState.startedAtMs);
}

function renderSessionTimer() {
  if (sessionTimerEl) {
    sessionTimerEl.textContent = formatSessionTime(getElapsedSessionMs());
  }
}

function startSessionTimer() {
  if (sessionState.startedAtMs !== null) return;
  sessionState.startedAtMs = Date.now();
  renderSessionTimer();
  if (sessionState.timerIntervalId === null) {
    sessionState.timerIntervalId = window.setInterval(renderSessionTimer, 250);
  }
}

function resetSessionTimer() {
  sessionState.accumulatedMs = 0;
  sessionState.startedAtMs = isTrackingActive || sessionState.isTrainerMode ? Date.now() : null;
  renderSessionTimer();
}

/*
 * State-based voice decision:
 * - Speaks ONCE when the posture state changes to a new key.
 * - Stays SILENT while the same state continues (no timer-based repetition!).
 * - Never interrupts an utterance currently playing.
 */
function shouldSpeakMessage(state, key, text, nowMs, config = VOICE_CONFIG) {
  if (!state.enabled || !text) {
    return { speak: false, reason: "disabled" };
  }

  // Never announce "checking" state aloud.
  if (key === "checking") {
    return { speak: false, reason: "checking_silent" };
  }

  // Do not interrupt active speech (auto-expire if a browser drops onend).
  if (state.isSpeaking) {
    if (nowMs - state.speakingStartedAt < config.speakingTimeoutMs) {
      return { speak: false, reason: "currently_speaking" };
    }
    state.isSpeaking = false;
  }

  // State-based suppression: stay silent while the same posture state persists.
  if (key === state.lastAnnouncedStateKey) {
    return { speak: false, reason: "same_state" };
  }

  // Anti-flap safety gap between rapid state transitions.
  if (nowMs - state.lastTransitionSpokenAt < config.minTransitionGapMs) {
    return { speak: false, reason: "transition_gap" };
  }

  return { speak: true, reason: "state_changed" };
}

function speakFeedback(key, text, nowMs = Date.now(), options = {}) {
  const { force = false, isInfo = false, replaceStalePosture = false, onDone = null } = options;
  if (!voiceSupported || !voiceState.enabled || !text) return false;

  const synth = window.speechSynthesis;
  if (synth.paused) {
    try {
      synth.resume();
    } catch (_) {
      // Ignore resume errors on restricted browsers.
    }
  }

  // Allow a newer posture cue (e.g. Warrior I) to replace an outdated/queued posture cue,
  // while NEVER interrupting critical info/transition/completion announcements.
  const canReplaceStale =
    replaceStalePosture &&
    !isInfo &&
    !voiceState.currentUtteranceIsInfo &&
    key !== "checking" &&
    key !== voiceState.lastAnnouncedStateKey &&
    nowMs - voiceState.lastTransitionSpokenAt >= VOICE_CONFIG.minTransitionGapMs;

  if (!force && !canReplaceStale) {
    if (synth.speaking) return false;
    if (!isInfo) {
      const decision = shouldSpeakMessage(voiceState, key, text, nowMs, VOICE_CONFIG);
      if (!decision.speak) return false;
    }
  }

  if (canReplaceStale && (synth.speaking || synth.pending)) {
    if (voiceState.replaceTimerId !== null) {
      window.clearTimeout(voiceState.replaceTimerId);
      voiceState.replaceTimerId = null;
    }
    try {
      synth.cancel();
    } catch (_) {}
    voiceState.isSpeaking = false;
    voiceState.lastAnnouncedStateKey = key;
    voiceState.lastTransitionSpokenAt = nowMs;
    voiceState.replaceTimerId = window.setTimeout(() => {
      voiceState.replaceTimerId = null;
      // Only speak if this cue is still the active desired Warrior I feedback.
      if (voiceState.lastAnnouncedStateKey === key && voiceState.enabled && !voiceState.currentUtteranceIsInfo) {
        speakFeedback(key, text, Date.now(), { force: true, isInfo: false, onDone });
      }
    }, 60);
    return true;
  }

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    const chosen = selectVoiceForLanguage(getAvailableVoices(), currentLanguage);
    if (chosen.voice) {
      utterance.voice = chosen.voice;
    }
    utterance.lang = chosen.langTag;
    utterance.rate = VOICE_CONFIG.rate;
    utterance.pitch = VOICE_CONFIG.pitch;
    utterance.volume = VOICE_CONFIG.volume;

    let doneCalled = false;
    const finishUtterance = () => {
      voiceState.isSpeaking = false;
      voiceState.currentUtteranceIsInfo = false;
      if (onDone && !doneCalled) {
        doneCalled = true;
        onDone();
      }
    };

    utterance.onstart = () => {
      voiceState.isSpeaking = true;
      voiceState.currentUtteranceIsInfo = Boolean(isInfo);
      voiceState.speakingStartedAt = Date.now();
    };
    utterance.onend = finishUtterance;
    utterance.onerror = finishUtterance;

    if (force && synth.speaking) {
      synth.cancel();
    }

    voiceState.isSpeaking = true;
    voiceState.currentUtteranceIsInfo = Boolean(isInfo);
    voiceState.speakingStartedAt = nowMs;
    if (!isInfo) {
      voiceState.lastTransitionSpokenAt = nowMs;
      voiceState.lastAnnouncedStateKey = key;
    }
    voiceState.lastSpokenText = text;
    if (lastSpokenNote) {
      lastSpokenNote.textContent = `${t().lastSpokenPrefix} "${text}"`;
    }

    synth.speak(utterance);
    return true;
  } catch (err) {
    voiceState.isSpeaking = false;
    voiceState.currentUtteranceIsInfo = false;
    console.warn("Speech synthesis failed:", err);
    return false;
  }
}

function speakWarrior1Cue(cueKey, cueText, nowMs = Date.now()) {
  if (!cueKey || cueKey === "checking" || !cueText) return false;
  return speakFeedback(`w1_${cueKey}`, cueText, nowMs, {
    isInfo: false,
    replaceStalePosture: true
  });
}

/*
 * Speaks a critical transition announcement completely before invoking onAfter().
 * Prevents duplicates, handles browser speech errors/dropped onend events via a safe
 * fallback timeout, and still pauses briefly when voice is muted/unavailable.
 */
function clearTransitionTimeout() {
  if (practiceState.transitionTimeoutId !== null) {
    window.clearTimeout(practiceState.transitionTimeoutId);
    practiceState.transitionTimeoutId = null;
  }
  if (practiceState.finalSpeechTimeoutId !== null) {
    window.clearTimeout(practiceState.finalSpeechTimeoutId);
    practiceState.finalSpeechTimeoutId = null;
  }
}

function speakThenTransition(key, text, onAfter) {
  clearTransitionTimeout();
  let transitioned = false;

  const proceed = () => {
    if (transitioned) return;
    transitioned = true;
    clearTransitionTimeout();
    if (typeof onAfter === "function") onAfter();
  };

  if (!voiceSupported || !voiceState.enabled || !text) {
    practiceState.transitionTimeoutId = window.setTimeout(proceed, 2000);
    return;
  }

  // Estimate a generous fallback window (5s–9s) in case the browser drops utterance.onend.
  const estimatedMs = Math.min(9000, Math.max(5000, text.length * 105));
  practiceState.transitionTimeoutId = window.setTimeout(proceed, estimatedMs);

  const started = speakFeedback(key, text, Date.now(), {
    force: true,
    isInfo: true,
    onDone: () => {
      clearTransitionTimeout();
      // Small breath after speech finishes before switching instruction screen.
      practiceState.transitionTimeoutId = window.setTimeout(proceed, 200);
    }
  });

  if (!started) {
    clearTransitionTimeout();
    practiceState.transitionTimeoutId = window.setTimeout(proceed, 2000);
  }
}

function updateVoiceUI() {
  if (!voiceToggleButton || !voiceStatusNote) return;
  const strings = t();

  if (!voiceSupported) {
    voiceToggleButton.disabled = true;
    voiceToggleButton.setAttribute("aria-pressed", "false");
    voiceToggleButton.textContent = strings.btnVoiceUnavailable;
    voiceStatusNote.textContent = strings.voiceNoteUnsupported;
    if (voiceFallbackNote) voiceFallbackNote.hidden = true;
    if (settingsVoiceToggle) {
      settingsVoiceToggle.disabled = true;
      settingsVoiceToggle.setAttribute("aria-pressed", "false");
      settingsVoiceToggle.textContent = strings.btnVoiceUnavailable;
    }
    return;
  }

  voiceToggleButton.disabled = false;
  voiceToggleButton.setAttribute("aria-pressed", String(voiceState.enabled));
  voiceToggleButton.textContent = voiceState.enabled ? strings.btnVoiceOn : strings.btnVoiceOff;
  voiceStatusNote.textContent = voiceState.enabled ? strings.voiceNoteOn : strings.voiceNoteOff;
  if (settingsVoiceToggle) {
    settingsVoiceToggle.disabled = false;
    settingsVoiceToggle.setAttribute("aria-pressed", String(voiceState.enabled));
    settingsVoiceToggle.textContent = voiceState.enabled ? strings.btnVoiceOn : strings.btnVoiceOff;
  }

  if (voiceFallbackNote) {
    const voices = getAvailableVoices();
    const chosen = selectVoiceForLanguage(voices, currentLanguage);
    const showMissingVoiceNotice =
      currentLanguage !== "en" &&
      voiceState.enabled &&
      voices.length > 0 &&
      !chosen.isPreferred;
    voiceFallbackNote.hidden = !showMissingVoiceNotice;
    voiceFallbackNote.textContent = showMissingVoiceNotice ? strings.voiceFallbackTaMissing : "";
  }

  if (lastSpokenNote) {
    lastSpokenNote.textContent = voiceState.lastSpokenText
      ? `${strings.lastSpokenPrefix} "${voiceState.lastSpokenText}"`
      : `${strings.lastSpokenPrefix} —`;
  }
}

function toggleVoiceFeedback() {
  if (!voiceSupported) return;
  voiceState.enabled = !voiceState.enabled;
  if (!voiceState.enabled) {
    window.speechSynthesis.cancel();
    voiceState.isSpeaking = false;
  } else {
    voiceState.lastAnnouncedStateKey = null;
    speakFeedback("voice_enabled", t().voiceEnabledSpeak, Date.now(), { force: true, isInfo: true });
  }
  updateVoiceUI();
}

function enterTrainerMode() {
  if (typeof switchView === "function") switchView("practice");
  sessionState.isTrainerMode = true;
  document.body.classList.add("trainer-mode-active");
  startSessionTimer();

  if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {
      // Fallback CSS full-viewport mode remains active even if fullscreen is blocked.
    });
  }

  // Re-sync camera container sizing for the enlarged Trainer Mode layout.
  requestAnimationFrame(syncCameraLayout);

  if (!isTrackingActive && !isStarting) {
    startApp();
  } else {
    speakFeedback(
      "trainer_entered",
      "Trainer mode started.",
      Date.now(),
      { isInfo: true }
    );
  }
}

function exitTrainerMode(fromFullscreenEvent = false) {
  if (!sessionState.isTrainerMode) return;
  sessionState.isTrainerMode = false;
  document.body.classList.remove("trainer-mode-active");

  if (!fromFullscreenEvent && document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }

  // Safely pause an active/resting/getting-ready guided session when leaving Trainer Mode.
  if (
    practiceState.phase === "active_set" ||
    practiceState.phase === "rest" ||
    practiceState.phase === "getting_ready"
  ) {
    pauseGuidedSet(t().hudMsgPausedExitTrainer);
  }

  requestAnimationFrame(syncCameraLayout);
}

/* ---------- Milestone 4: Practice Helpers, Persistence & Set Manager ---------- */

function getAsanaById(id) {
  return PRACTICE_CONFIG.asanas.find((a) => a.id === id) || null;
}

function isAsanaUnlocked(asanaId) {
  if (asanaId === "tadasana") return true;
  if (asanaId === "warrior1") {
    const tadasana = getAsanaById("tadasana");
    return practiceState.completedSets.tadasana >= tadasana.totalSets;
  }
  return false;
}

/*
 * Dedicated Warrior I (Virabhadrasana I) posture assessment.
 * Completely separate from Tadasana rules.
 * Evaluates each criterion independently using per-landmark visibility so a single
 * clipped wrist (above the top edge) or turned head NEVER causes a permanent "checking" lock!
 * Symmetric across left/right leading legs and mirrored webcam feeds.
 */
function evaluateWarrior1Posture(landmarks, aspectRatio = 1) {
  const emptyCriteria = {
    stance: { status: "paused", detail: "Checking..." },
    frontKnee: { status: "paused", detail: "Checking..." },
    kneeOverAnkle: { status: "paused", detail: "Checking..." },
    backLeg: { status: "paused", detail: "Checking..." },
    arms: { status: "paused", detail: "Checking..." },
    torso: { status: "paused", detail: "Checking..." },
    headShoulders: { status: "paused", detail: "Checking..." }
  };

  if (!landmarks) {
    return { status: "checking", cueKey: "checking", criteria: emptyCriteria };
  }

  const minVis = WARRIOR1_CONFIG.visibility;
  const isVis = (pt) => Boolean(pt && (pt.visibility ?? 0) >= minVis);
  const inFrame = (pt) => isLandmarkVisibleAndInFrame(pt, minVis);

  const ls = landmarks[11];
  const rs = landmarks[12];
  const le = landmarks[13];
  const re = landmarks[14];
  const lw = landmarks[15];
  const rw = landmarks[16];
  const lh = landmarks[23];
  const rh = landmarks[24];
  const lk = landmarks[25];
  const rk = landmarks[26];
  const la = landmarks[27];
  const ra = landmarks[28];

  // Require only shoulders, hips, knees, and ankles for core assessment.
  // Wrists may graze/exit the top edge of a laptop webcam while raised overhead!
  const coreReady =
    inFrame(ls) && inFrame(rs) &&
    inFrame(lh) && inFrame(rh) &&
    inFrame(lk) && inFrame(rk) &&
    inFrame(la) && inFrame(ra);

  if (!coreReady) {
    return { status: "checking", cueKey: "checking", criteria: emptyCriteria };
  }

  const shoulderWidth = getDistance(ls, rs, aspectRatio);
  if (shoulderWidth < 0.04) {
    return { status: "checking", cueKey: "checking", criteria: emptyCriteria };
  }

  // 1. Knees & Lunge Detection (fully symmetric for left or right leading leg!)
  const leftKneeDeg = calculateAngle(lh, lk, la, aspectRatio);
  const rightKneeDeg = calculateAngle(rh, rk, ra, aspectRatio);
  if (leftKneeDeg === null || rightKneeDeg === null) {
    return { status: "checking", cueKey: "checking", criteria: emptyCriteria };
  }

  const leftIsFront = leftKneeDeg <= rightKneeDeg;
  const frontKneeDeg = leftIsFront ? leftKneeDeg : rightKneeDeg;
  const backKneeDeg = leftIsFront ? rightKneeDeg : leftKneeDeg;
  const frontKneePt = leftIsFront ? lk : rk;
  const frontAnklePt = leftIsFront ? la : ra;

  const frontKneePass = frontKneeDeg <= WARRIOR1_CONFIG.frontKneeMaxDeg;
  const backLegPass = backKneeDeg >= WARRIOR1_CONFIG.backKneeMinDeg;

  // 2. Wide stance (accepts wide 2D spacing OR clear front/back lunge angle asymmetry)
  const ankleWidth = getDistance(la, ra, aspectRatio);
  const stanceRatio = ankleWidth / shoulderWidth;
  const kneeAngleDiff = backKneeDeg - frontKneeDeg;
  const stancePass =
    stanceRatio >= WARRIOR1_CONFIG.minStanceRatio ||
    kneeAngleDiff >= WARRIOR1_CONFIG.minKneeAngleDiffDeg;

  // 3. Front knee approximate alignment over ankle (advisory check with diagonal tolerance)
  const kneeAnkleOffsetRatio =
    (Math.abs(frontKneePt.x - frontAnklePt.x) * aspectRatio) / shoulderWidth;
  const kneeOverAnklePass = kneeAnkleOffsetRatio <= WARRIOR1_CONFIG.maxKneeAnkleOffset;

  // 4. Both arms raised overhead (supports wrists slightly above top frame edge!)
  let armsStatus = "paused";
  let armsPass = false;
  const checkOneArmRaised = (shoulder, elbow, wrist) => {
    const wristInView = isVis(wrist);
    const elbowInView = isVis(elbow);
    if (wristInView && wrist.y < shoulder.y - WARRIOR1_CONFIG.armRaiseMarginY) {
      if (elbowInView) {
        const elbowDeg = calculateAngle(shoulder, elbow, wrist, aspectRatio);
        return elbowDeg === null || elbowDeg >= WARRIOR1_CONFIG.minElbowDeg;
      }
      return true;
    }
    // Fallback: wrists clipped near/above top of webcam frame while elbows clearly raised up!
    if (elbowInView && elbow.y < shoulder.y - WARRIOR1_CONFIG.elbowRaiseMarginY && (!wristInView || wrist.y <= 0.05)) {
      return true;
    }
    if (!wristInView && !elbowInView) {
      return null; // Unreliable — checking
    }
    return false;
  };

  const leftArmRaised = checkOneArmRaised(ls, le, lw);
  const rightArmRaised = checkOneArmRaised(rs, re, rw);
  if (leftArmRaised === null || rightArmRaised === null) {
    armsStatus = "paused";
    armsPass = false;
  } else if (leftArmRaised && rightArmRaised) {
    armsStatus = "pass";
    armsPass = true;
  } else {
    armsStatus = "attention";
    armsPass = false;
  }

  // 5. Upright torso
  const torsoLeanDeg = calculateVerticalLeanDeg(
    getMidpoint(ls, rs),
    getMidpoint(lh, rh),
    aspectRatio
  );
  const torsoPass =
    torsoLeanDeg !== null && torsoLeanDeg <= WARRIOR1_CONFIG.maxTorsoSideLeanDeg;

  // 6. Head & shoulder alignment (non-blocking if ears are occluded/looking up)
  const shoulderTiltDeg = calculateHorizontalTiltDeg(ls, rs, aspectRatio);
  const shouldersOk =
    shoulderTiltDeg !== null && shoulderTiltDeg <= WARRIOR1_CONFIG.maxShoulderTiltDeg;

  const leftEar = landmarks[7];
  const rightEar = landmarks[8];
  const earsVisible = isVis(leftEar) && isVis(rightEar);
  const headTiltDeg = earsVisible
    ? calculateHorizontalTiltDeg(leftEar, rightEar, aspectRatio)
    : null;
  const headOk = !earsVisible || headTiltDeg === null || headTiltDeg <= WARRIOR1_CONFIG.maxHeadTiltDeg;
  const headShouldersPass = shouldersOk && headOk;

  const criteria = {
    stance: {
      status: stancePass ? "pass" : "attention",
      detail: `${stanceRatio.toFixed(2)}× width`
    },
    frontKnee: {
      status: frontKneePass ? "pass" : "attention",
      detail: `${Math.round(frontKneeDeg)}°`
    },
    kneeOverAnkle: {
      status: kneeOverAnklePass ? "pass" : "attention",
      detail: kneeOverAnklePass ? "Aligned" : "Shifted"
    },
    backLeg: {
      status: backLegPass ? "pass" : "attention",
      detail: `${Math.round(backKneeDeg)}°`
    },
    arms: {
      status: armsStatus,
      detail: armsStatus === "pass" ? "Raised" : armsStatus === "paused" ? "Checking..." : "Raise arms"
    },
    torso: {
      status: torsoPass ? "pass" : "attention",
      detail: torsoLeanDeg !== null ? `${torsoLeanDeg.toFixed(1)}° lean` : "Checking..."
    },
    headShoulders: {
      status: headShouldersPass ? "pass" : "attention",
      detail: headShouldersPass ? "Aligned" : "Level head/shoulders"
    }
  };

  // Core required checks for starting the 30-second countdown (prevents Tadasana from ever passing!):
  let cueKey = "correct";
  let overallStatus = "pass";

  if (armsStatus === "paused") {
    cueKey = "checking";
    overallStatus = "checking";
  } else if (!armsPass) {
    cueKey = "arms";
    overallStatus = "incorrect";
  } else if (!stancePass) {
    cueKey = "stance";
    overallStatus = "incorrect";
  } else if (!frontKneePass) {
    cueKey = "frontKnee";
    overallStatus = "incorrect";
  } else if (!backLegPass) {
    cueKey = "backLeg";
    overallStatus = "incorrect";
  } else if (!torsoPass) {
    cueKey = "torso";
    overallStatus = "incorrect";
  } else if (!kneeOverAnklePass) {
    cueKey = "kneeOverAnkle";
    overallStatus = "incorrect";
  } else if (!shouldersOk) {
    cueKey = "headShoulders";
    overallStatus = "incorrect";
  }

  return {
    status: overallStatus,
    cueKey,
    criteria,
    stanceRatio,
    frontKneeDeg,
    backKneeDeg,
    torsoLeanDeg
  };
}

function updateWarrior1DiagnosticsUI(w1Result = null) {
  if (!w1DiagnosticsPanel) return;

  const activeAsana = practiceState.activeAsanaId ? getAsanaById(practiceState.activeAsanaId) : null;
  const showPanel =
    Boolean(activeAsana && activeAsana.assessmentMode === "warrior1") &&
    (practiceState.phase === "getting_ready" ||
      (practiceState.phase === "paused" && practiceState.pausedFromPhase === "getting_ready"));

  w1DiagnosticsPanel.hidden = !showPanel;
  if (!showPanel) return;

  const s = t();
  const dv = s.diagValues;
  const setDiag = (el, text, cls) => {
    if (!el) return;
    el.textContent = text;
    el.className = `diag-val state-${cls}`;
  };

  setDiag(w1DiagFullBody, lastFullBodyVisible ? dv.yes : dv.no, lastFullBodyVisible ? "pass" : "attention");

  const mapCrit = (crit) => {
    if (!crit || crit.status === "paused") return [dv.checking, "paused"];
    return crit.status === "pass" ? [dv.correct, "pass"] : [dv.adjust, "attention"];
  };

  const r = w1Result || warrior1Runtime.lastResult;
  const fk = mapCrit(r?.criteria?.frontKnee);
  const ar = mapCrit(r?.criteria?.arms);
  const bl = mapCrit(r?.criteria?.backLeg);
  const tr = mapCrit(r?.criteria?.torso);

  setDiag(w1DiagFrontKnee, fk[0], fk[1]);
  setDiag(w1DiagArms, ar[0], ar[1]);
  setDiag(w1DiagBackLeg, bl[0], bl[1]);
  setDiag(w1DiagTorso, tr[0], tr[1]);

  if (!lastFullBodyVisible || !r || r.status === "checking") {
    setDiag(w1DiagOverall, dv.checking, "paused");
  } else if (r.status === "pass") {
    setDiag(w1DiagOverall, dv.correct, "pass");
  } else {
    setDiag(w1DiagOverall, dv.adjust, "attention");
  }

  const sec = (practiceState.readyHoldMs / 1000).toFixed(1);
  const target = (PRACTICE_CONFIG.readyHoldMs / 1000).toFixed(1);
  setDiag(
    w1DiagStability,
    `${sec}s / ${target}s`,
    practiceState.readyHoldMs >= PRACTICE_CONFIG.readyHoldMs ? "pass" : "paused"
  );
}

function renderWarrior1CriteriaUI(w1) {
  const s = t();
  for (const key of W1_CRITERION_KEYS) {
    const item = w1.criteria[key];
    const row = document.querySelector(`.criterion-row[data-w1="${key}"]`);
    const detail = document.getElementById(`w1-detail-${key}`);
    const pill = document.getElementById(`w1-pill-${key}`);

    if (row) row.className = `criterion-row state-${item.status}`;
    if (detail) detail.textContent = item.status === "paused" ? s.detailChecking : item.detail;
    if (pill) {
      pill.className = `criterion-pill state-${item.status}`;
      pill.textContent =
        item.status === "paused" ? "—" : item.status === "pass" ? "OK" : "!";
    }
  }
}

function isPostureMonitoringEnabled() {
  // Free mode (idle), active_set, and getting_ready monitor real posture continuously.
  // rest, paused, and completed disable posture monitoring and correction alerts!
  if (practiceState.phase === "idle") return true;
  return practiceState.phase === "active_set" || practiceState.phase === "getting_ready";
}

function createDefaultProgressSnapshot() {
  return {
    version: 1,
    completedSets: { tadasana: 0, warrior1: 0 },
    totalPracticeSeconds: 0,
    sessionCompleted: false,
    dailyHistory: {},
    totalCompletedSessions: 0,
    pausedSession: null,
    updatedAt: new Date().toISOString()
  };
}

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function sanitizeDailyHistory(rawHistory) {
  const clean = {};
  if (!rawHistory || typeof rawHistory !== "object") return clean;
  for (const [key, val] of Object.entries(rawHistory)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !val || typeof val !== "object") continue;
    const seconds = Number(val.seconds);
    const sets = Number(val.sets);
    const sessions = Number(val.sessions);
    clean[key] = {
      seconds: Number.isFinite(seconds) && seconds >= 0 ? Math.floor(seconds) : 0,
      sets: Number.isFinite(sets) && sets >= 0 ? Math.floor(sets) : 0,
      sessions: Number.isFinite(sessions) && sessions >= 0 ? Math.floor(sessions) : 0
    };
  }
  return clean;
}

function sanitizeLoadedProgress(raw) {
  const clean = createDefaultProgressSnapshot();
  if (!raw || typeof raw !== "object") return clean;

  const tadasanaMax = getAsanaById("tadasana").totalSets;
  const warriorMax = getAsanaById("warrior1").totalSets;

  const tDone = Number(raw.completedSets?.tadasana);
  const wDone = Number(raw.completedSets?.warrior1);
  clean.completedSets.tadasana = Number.isFinite(tDone)
    ? Math.max(0, Math.min(tadasanaMax, Math.floor(tDone)))
    : 0;
  clean.completedSets.warrior1 =
    clean.completedSets.tadasana >= tadasanaMax && Number.isFinite(wDone)
      ? Math.max(0, Math.min(warriorMax, Math.floor(wDone)))
      : 0;

  const secs = Number(raw.totalPracticeSeconds);
  clean.totalPracticeSeconds = Number.isFinite(secs) && secs >= 0 ? Math.floor(secs) : 0;
  clean.sessionCompleted =
    clean.completedSets.tadasana >= tadasanaMax &&
    clean.completedSets.warrior1 >= warriorMax;

  clean.dailyHistory = sanitizeDailyHistory(raw.dailyHistory);
  const rawSessions = Number(raw.totalCompletedSessions);
  clean.totalCompletedSessions =
    Number.isFinite(rawSessions) && rawSessions >= 0 ? Math.floor(rawSessions) : 0;

  // Restore any interrupted mid-set/rest/ready session safely in paused state (never auto-start).
  if (raw.pausedSession && typeof raw.pausedSession === "object") {
    const asana = getAsanaById(raw.pausedSession.asanaId);
    if (asana && clean.completedSets[asana.id] < asana.totalSets) {
      const rawPhase =
        raw.pausedSession.pausedFromPhase === "active"
          ? "active_set"
          : raw.pausedSession.pausedFromPhase;
      const allowedPhases = ["active_set", "rest", "getting_ready"];
      const savedPhase = allowedPhases.includes(rawPhase) ? rawPhase : "active_set";
      const setNum = Math.max(
        1,
        Math.min(asana.totalSets, Math.floor(Number(raw.pausedSession.setNumber) || (clean.completedSets[asana.id] + 1)))
      );
      const remSec = Math.max(
        0,
        Math.min(asana.setDurationSeconds, Math.floor(Number(raw.pausedSession.remainingSeconds) || asana.setDurationSeconds))
      );
      const restSec = Math.max(
        0,
        Math.min(PRACTICE_CONFIG.restAfterSet2Seconds, Math.floor(Number(raw.pausedSession.restRemainingSeconds) || 0))
      );
      const readyMs = Math.max(
        0,
        Math.min(PRACTICE_CONFIG.readyHoldMs, Math.floor(Number(raw.pausedSession.readyHoldMs) || 0))
      );
      clean.pausedSession = {
        asanaId: asana.id,
        setNumber: setNum,
        remainingSeconds: savedPhase === "active_set" ? Math.max(1, remSec) : asana.setDurationSeconds,
        pausedFromPhase: savedPhase,
        restRemainingSeconds: restSec,
        readyHoldMs: readyMs
      };
    }
  }

  return clean;
}

function savePracticeProgress() {
  try {
    const savePaused =
      (practiceState.phase === "active_set" ||
        practiceState.phase === "rest" ||
        practiceState.phase === "getting_ready" ||
        practiceState.phase === "paused") &&
      practiceState.activeAsanaId;

    const snapshot = {
      version: 1,
      completedSets: {
        tadasana: practiceState.completedSets.tadasana,
        warrior1: practiceState.completedSets.warrior1
      },
      totalPracticeSeconds: Math.floor(practiceState.totalPracticeSeconds),
      sessionCompleted: practiceState.sessionCompleted,
      dailyHistory: sanitizeDailyHistory(practiceState.dailyHistory),
      totalCompletedSessions: Math.max(0, Math.floor(Number(practiceState.totalCompletedSessions) || 0)),
      pausedSession: savePaused
        ? {
            asanaId: practiceState.activeAsanaId,
            setNumber: practiceState.currentSetNumber,
            remainingSeconds: Math.max(0, Math.ceil(practiceState.activeSetRemainingMs / 1000)),
            pausedFromPhase:
              practiceState.phase === "paused"
                ? (practiceState.pausedFromPhase || "active_set")
                : practiceState.phase,
            restRemainingSeconds: Math.max(0, Math.ceil(practiceState.restRemainingMs / 1000)),
            readyHoldMs: Math.max(0, Math.min(PRACTICE_CONFIG.readyHoldMs, Math.floor(practiceState.readyHoldMs)))
          }
        : null,
      updatedAt: new Date().toISOString()
    };
    window.localStorage.setItem(PRACTICE_CONFIG.storageKey, JSON.stringify(snapshot));
  } catch (err) {
    console.warn("Unable to save practice progress:", err);
  }
}

function loadPracticeProgress() {
  try {
    const rawText = window.localStorage.getItem(PRACTICE_CONFIG.storageKey);
    if (!rawText) return;
    const parsed = JSON.parse(rawText);
    const clean = sanitizeLoadedProgress(parsed);

    practiceState.completedSets = clean.completedSets;
    practiceState.totalPracticeSeconds = clean.totalPracticeSeconds;
    practiceState.sessionCompleted = clean.sessionCompleted;
    practiceState.dailyHistory = clean.dailyHistory || {};
    practiceState.totalCompletedSessions = clean.totalCompletedSessions || 0;

    if (clean.pausedSession && isAsanaUnlocked(clean.pausedSession.asanaId)) {
      practiceState.activeAsanaId = clean.pausedSession.asanaId;
      practiceState.currentSetNumber = clean.pausedSession.setNumber;
      practiceState.activeSetRemainingMs = clean.pausedSession.remainingSeconds * 1000;
      practiceState.restRemainingMs = clean.pausedSession.restRemainingSeconds * 1000;
      practiceState.readyHoldMs = clean.pausedSession.readyHoldMs;
      practiceState.pausedFromPhase = clean.pausedSession.pausedFromPhase;
      practiceState.phase = "paused";
      practiceState.setElapsedAccountedMs = 0;
    }
  } catch (err) {
    console.warn("Unable to load saved practice progress:", err);
  }
}

/* ---------- Separate Non-Overlapping Timer Controllers ---------- */

function clearActiveSetTimer() {
  if (practiceState.activeSetIntervalId !== null) {
    window.clearInterval(practiceState.activeSetIntervalId);
    practiceState.activeSetIntervalId = null;
  }
  practiceState.activeSetLastTickMs = null;
}

function clearRestTimer() {
  if (practiceState.restIntervalId !== null) {
    window.clearInterval(practiceState.restIntervalId);
    practiceState.restIntervalId = null;
  }
  practiceState.restLastTickMs = null;
}

function clearReadyTimer() {
  if (practiceState.readyIntervalId !== null) {
    window.clearInterval(practiceState.readyIntervalId);
    practiceState.readyIntervalId = null;
  }
  practiceState.readyLastTickMs = null;
}

function clearAllPracticeTimers() {
  clearActiveSetTimer();
  clearRestTimer();
  clearReadyTimer();
  clearTransitionTimeout();
}

function startActiveSetTimer() {
  clearAllPracticeTimers();
  practiceState.activeSetLastTickMs = Date.now();
  practiceState.activeSetIntervalId = window.setInterval(tickActiveSetTimer, 200);
}

function startRestTimer() {
  clearAllPracticeTimers();
  practiceState.restLastTickMs = Date.now();
  practiceState.restIntervalId = window.setInterval(tickRestTimer, 200);
}

function startReadyTimer() {
  clearAllPracticeTimers();
  practiceState.readyLastTickMs = Date.now();
  practiceState.readyIntervalId = window.setInterval(tickReadyTimer, 200);
}

function addElapsedPracticeMs(deltaMs) {
  if (deltaMs <= 0) return;
  const totalBefore = Math.floor(practiceState.setElapsedAccountedMs / 1000);
  practiceState.setElapsedAccountedMs += deltaMs;
  const totalAfter = Math.floor(practiceState.setElapsedAccountedMs / 1000);
  if (totalAfter > totalBefore) {
    practiceState.totalPracticeSeconds += totalAfter - totalBefore;
  }
}

function tickActiveSetTimer() {
  if (practiceState.phase !== "active_set") {
    clearActiveSetTimer();
    return;
  }

  const nowMs = Date.now();
  const prevMs = practiceState.activeSetLastTickMs ?? nowMs;
  const deltaMs = Math.max(0, Math.min(2000, nowMs - prevMs));
  practiceState.activeSetLastTickMs = nowMs;

  const consumedMs = Math.min(deltaMs, practiceState.activeSetRemainingMs);
  practiceState.activeSetRemainingMs = Math.max(0, practiceState.activeSetRemainingMs - deltaMs);
  addElapsedPracticeMs(consumedMs);

  if (practiceState.activeSetRemainingMs <= 0) {
    completeCurrentSet();
    return;
  }
  savePracticeProgress();
  renderPracticeHUD();
}

function tickRestTimer() {
  if (practiceState.phase !== "rest") {
    clearRestTimer();
    return;
  }

  const nowMs = Date.now();
  const prevMs = practiceState.restLastTickMs ?? nowMs;
  const deltaMs = Math.max(0, Math.min(2000, nowMs - prevMs));
  practiceState.restLastTickMs = nowMs;

  practiceState.restRemainingMs = Math.max(0, practiceState.restRemainingMs - deltaMs);
  if (practiceState.restRemainingMs <= 0) {
    enterGettingReadyMode();
    return;
  }
  savePracticeProgress();
  renderPracticeHUD();
}

function tickReadyTimer() {
  if (practiceState.phase !== "getting_ready") {
    clearReadyTimer();
    return;
  }

  const nowMs = Date.now();
  const prevMs = practiceState.readyLastTickMs ?? nowMs;
  const deltaMs = Math.max(0, Math.min(2000, nowMs - prevMs));
  practiceState.readyLastTickMs = nowMs;

  // CRITICAL: Require BOTH full-body visibility AND correct pose continuously for 2 seconds.
  // Use a tiny grace window (350ms) for Warrior I so 1-frame landmark blips don't wipe out stability,
  // while genuinely incorrect posture or leaving the frame resets readyHoldMs cleanly.
  if (lastFullBodyVisible && lastCorrectPoseDetected) {
    warrior1Runtime.unstableSinceMs = null;
    practiceState.readyHoldMs = Math.min(
      PRACTICE_CONFIG.readyHoldMs,
      practiceState.readyHoldMs + deltaMs
    );
    if (practiceState.readyHoldMs >= PRACTICE_CONFIG.readyHoldMs) {
      startNextSetAutomatically();
      return;
    }
  } else if (!lastFullBodyVisible) {
    warrior1Runtime.unstableSinceMs = null;
    practiceState.readyHoldMs = 0;
  } else if (practiceState.readyHoldMs > 0) {
    const graceMs =
      practiceState.activeAsanaId === "warrior1" ? WARRIOR1_CONFIG.readyGraceMs : 0;
    if (warrior1Runtime.unstableSinceMs === null) {
      warrior1Runtime.unstableSinceMs = nowMs;
    }
    if (nowMs - warrior1Runtime.unstableSinceMs >= graceMs) {
      practiceState.readyHoldMs = 0;
      warrior1Runtime.unstableSinceMs = null;
    }
  }
  renderPracticeHUD();
  updateWarrior1DiagnosticsUI();
}

function enterGettingReadyMode(options = {}) {
  const { speak = true } = options;
  const asana = getAsanaById(practiceState.activeAsanaId);
  clearAllPracticeTimers();
  practiceState.phase = "getting_ready";
  // Keep exercise countdown visually at the configured set duration during readiness.
  practiceState.activeSetRemainingMs = asana
    ? asana.setDurationSeconds * 1000
    : PRACTICE_CONFIG.defaultSetDurationSeconds * 1000;
  practiceState.restRemainingMs = 0;
  practiceState.readyHoldMs = 0;
  lastCorrectPoseDetected = false;
  voiceState.lastAnnouncedStateKey = null;

  resetAssessment(
    t().hudMsgGetIntoPose(practiceState.activeAsanaId, practiceState.currentSetNumber),
    t().hudMsgCheckingPose
  );
  warrior1Runtime.recentPassFlags = [];
  warrior1Runtime.unstableSinceMs = null;
  warrior1Runtime.lastResult = null;
  savePracticeProgress();
  startReadyTimer();
  renderPracticeDashboard();
  renderPracticeHUD();
  updateWarrior1DiagnosticsUI(null);
  if (speak) {
    speakFeedback(
      `getting_ready_${practiceState.activeAsanaId}_${practiceState.currentSetNumber}`,
      t().gettingReadySpeak(practiceState.activeAsanaId, practiceState.currentSetNumber),
      Date.now(),
      { isInfo: true }
    );
  }
}

function startNextSetAutomatically() {
  const asana = getAsanaById(practiceState.activeAsanaId);
  if (!asana) return;

  clearAllPracticeTimers();
  practiceState.currentSetNumber = Math.min(
    asana.totalSets,
    practiceState.completedSets[asana.id] + 1
  );
  // Start EVERY new set with a fresh 30-second countdown.
  practiceState.activeSetRemainingMs = asana.setDurationSeconds * 1000;
  practiceState.restRemainingMs = 0;
  practiceState.readyHoldMs = 0;
  practiceState.setElapsedAccountedMs = 0;
  practiceState.pausedFromPhase = null;
  practiceState.phase = "active_set";
  voiceState.lastAnnouncedStateKey = null;

  savePracticeProgress();
  startActiveSetTimer();
  renderPracticeDashboard();
  renderPracticeHUD();
  speakFeedback(
    `start_set_${asana.id}_${practiceState.currentSetNumber}`,
    t().setStartSpeak(practiceState.currentSetNumber),
    Date.now(),
    { isInfo: true }
  );
}

function completeCurrentSet() {
  // Explicitly STOP the active 30-second exercise timer first.
  clearAllPracticeTimers();
  practiceState.activeSetRemainingMs = 0;

  const asana = getAsanaById(practiceState.activeAsanaId);
  if (!asana) return;

  const completedCount = Math.min(asana.totalSets, practiceState.completedSets[asana.id] + 1);
  practiceState.completedSets[asana.id] = completedCount;
  if (typeof recordDailyCompletion === "function") {
    recordDailyCompletion(asana.setDurationSeconds, false);
  }
  practiceState.readyHoldMs = 0;
  practiceState.pausedFromPhase = null;
  lastCorrectPoseDetected = false;

  if (completedCount === 1) {
    // Set 1 -> Set 2: NO rest! Go straight into getting_ready for Set 2.
    practiceState.currentSetNumber = 2;
    enterGettingReadyMode({ speak: false });
    speakFeedback(
      `set1_done_${asana.id}`,
      t().set1DoneSpeak(),
      Date.now(),
      { isInfo: true }
    );
  } else if (completedCount === 2) {
    // Set 2 -> Set 3: 5-second rest break (monitoring & voice corrections disabled).
    practiceState.phase = "rest";
    practiceState.currentSetNumber = 3;
    practiceState.restRemainingMs = PRACTICE_CONFIG.restAfterSet2Seconds * 1000;

    savePracticeProgress();
    resetAssessment(t().hudMsgRestPanel(), t().hudMonitorRest);
    startRestTimer();

    speakFeedback(
      `set2_rest_${asana.id}`,
      t().set2DoneRestSpeak(),
      Date.now(),
      { isInfo: true }
    );
  } else if (completedCount >= asana.totalSets) {
    const tadasanaDone = practiceState.completedSets.tadasana >= getAsanaById("tadasana").totalSets;
    const warriorDone = practiceState.completedSets.warrior1 >= getAsanaById("warrior1").totalSets;

    if (asana.id === "tadasana" && !warriorDone) {
      // Prevent duplicate announcements if completion is somehow triggered twice.
      if (practiceState.transitioningToWarrior1 || practiceState.transitionAnnouncedForAsana === "tadasana") {
        return;
      }

      // 1. Stop timers, mark Tadasana 3/3 completed, keep Tadasana screen visible during announcement.
      practiceState.phase = "completed";
      practiceState.restRemainingMs = 0;
      practiceState.transitioningToWarrior1 = true;
      practiceState.transitionAnnouncedForAsana = "tadasana";

      const announceMsg = t().tadasanaToWarriorSpeak;
      savePracticeProgress();
      resetAssessment(announceMsg, t().hudMsgTadasanaCompleted);

      // 2. Speak the full announcement completely, THEN switch to Warrior I instructions & readiness.
      speakThenTransition("tadasana_complete_to_warrior1", announceMsg, () => {
        if (!practiceState.transitioningToWarrior1) return;
        practiceState.transitioningToWarrior1 = false;
        const warrior1 = getAsanaById("warrior1");
        practiceState.activeAsanaId = "warrior1";
        practiceState.currentSetNumber = 1;
        updateActivePoseHeaders(warrior1);
        enterGettingReadyMode({ speak: false });
      });
    } else {
      // Full session completed (or Warrior I 3/3 completed).
      practiceState.phase = "completed";
      practiceState.restRemainingMs = 0;
      const wasSessionCompleted = practiceState.sessionCompleted;
      practiceState.sessionCompleted = tadasanaDone && warriorDone;
      if (practiceState.sessionCompleted && !wasSessionCompleted) {
        if (typeof recordDailyCompletion === "function") {
          recordDailyCompletion(0, true);
        }
      }

      savePracticeProgress();
      resetAssessment(
        practiceState.sessionCompleted
          ? t().completionHeading
          : t().hudMsgAsanaComplete(getAsanaLocalizedName(asana)),
        t().badgeCompleted
      );

      // Announce final Warrior I completion EXACTLY once, even if a posture cue was speaking.
      if (!practiceState.warrior1CompleteAnnounced) {
        practiceState.warrior1CompleteAnnounced = true;
        const finalMsg =
          asana.id === "warrior1" ? t().warrior1CompleteSpeak : t().allSetsCompleteSpeak;
        const speakKey =
          practiceState.sessionCompleted ? "session_complete" : `asana_done_${asana.id}`;

        const triggerFinalSpeech = () => {
          speakFeedback(speakKey, finalMsg, Date.now(), {
            force: true,
            isInfo: true,
            onDone: () => {
              if (practiceState.finalSpeechTimeoutId !== null) {
                window.clearTimeout(practiceState.finalSpeechTimeoutId);
                practiceState.finalSpeechTimeoutId = null;
              }
            }
          });
        };

        // Avoid Chrome silently dropping back-to-back cancel()+speak() when a cue is active.
        if (voiceSupported && voiceState.enabled && window.speechSynthesis.speaking) {
          try {
            window.speechSynthesis.cancel();
          } catch (_) {}
          practiceState.finalSpeechTimeoutId = window.setTimeout(() => {
            practiceState.finalSpeechTimeoutId = null;
            triggerFinalSpeech();
          }, 80);
        } else {
          triggerFinalSpeech();
        }
      }
    }
  }

  renderPracticeDashboard();
  renderPracticeHUD();
}

function startGuidedAsana(asanaId) {
  const asana = getAsanaById(asanaId);
  if (!asana || !isAsanaUnlocked(asanaId)) return;

  if (typeof switchView === "function") switchView("practice");

  if (!isTrackingActive && !isStarting) {
    startApp();
  }

  const alreadyDone = practiceState.completedSets[asana.id];
  if (alreadyDone >= asana.totalSets) {
    practiceState.completedSets[asana.id] = 0;
    practiceState.sessionCompleted = false;
    practiceState.transitioningToWarrior1 = false;
    if (asana.id === "tadasana") {
      practiceState.transitionAnnouncedForAsana = null;
    } else if (asana.id === "warrior1") {
      practiceState.warrior1CompleteAnnounced = false;
    }
  }

  const canResumeSaved =
    practiceState.phase === "paused" &&
    practiceState.activeAsanaId === asana.id;

  practiceState.activeAsanaId = asana.id;
  if (canResumeSaved) {
    resumeGuidedSet();
    return;
  }

  // Always start in getting_ready with countdown held at 30s — NEVER start timer immediately!
  practiceState.currentSetNumber = practiceState.completedSets[asana.id] + 1;
  practiceState.setElapsedAccountedMs = 0;
  practiceState.pausedFromPhase = null;
  updateActivePoseHeaders(asana);
  enterGettingReadyMode({ speak: true });

  const trainerSection = document.querySelector(".trainer");
  if (trainerSection && !sessionState.isTrainerMode) {
    trainerSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function pauseGuidedSet(reasonMessage = null) {
  if (
    practiceState.phase !== "active_set" &&
    practiceState.phase !== "rest" &&
    practiceState.phase !== "getting_ready"
  ) {
    return;
  }
  clearAllPracticeTimers();
  practiceState.pausedFromPhase = practiceState.phase;
  practiceState.phase = "paused";
  savePracticeProgress();
  resetAssessment(reasonMessage || t().hudMsgPausedMonitoring, t().badgePaused);
  renderPracticeDashboard();
  renderPracticeHUD();
}

function resumeGuidedSet() {
  const asana = getAsanaById(practiceState.activeAsanaId);
  if (!asana || practiceState.phase !== "paused") return;

  if (!isTrackingActive && !isStarting) {
    startApp();
  }

  const targetPhase = practiceState.pausedFromPhase || "active_set";
  practiceState.phase = targetPhase;
  practiceState.pausedFromPhase = null;
  voiceState.lastAnnouncedStateKey = null;

  updateActivePoseHeaders(asana);
  savePracticeProgress();

  if (targetPhase === "rest") {
    resetAssessment(t().hudMsgRestPanel(), t().hudMonitorRest);
    startRestTimer();
  } else if (targetPhase === "getting_ready") {
    resetAssessment(
      t().hudMsgGetIntoPose(asana.id, practiceState.currentSetNumber),
      t().hudMsgCheckingPose
    );
    startReadyTimer();
  } else {
    startActiveSetTimer();
  }

  renderPracticeDashboard();
  renderPracticeHUD();
}

function exitGuidedPractice() {
  clearAllPracticeTimers();
  practiceState.transitioningToWarrior1 = false;
  practiceState.transitionAnnouncedForAsana = null;
  practiceState.warrior1CompleteAnnounced = false;
  practiceState.phase = "idle";
  practiceState.pausedFromPhase = null;
  practiceState.activeAsanaId = null;
  practiceState.readyHoldMs = 0;
  practiceState.setElapsedAccountedMs = 0;
  voiceState.lastAnnouncedStateKey = null;

  const tadasana = getAsanaById("tadasana");
  updateActivePoseHeaders(tadasana);
  savePracticeProgress();
  renderPracticeDashboard();
  renderPracticeHUD();
}

function resetAllPracticeProgress() {
  clearAllPracticeTimers();
  practiceState.transitioningToWarrior1 = false;
  practiceState.transitionAnnouncedForAsana = null;
  practiceState.warrior1CompleteAnnounced = false;
  practiceState.completedSets = { tadasana: 0, warrior1: 0 };
  practiceState.totalPracticeSeconds = 0;
  practiceState.sessionCompleted = false;
  practiceState.dailyHistory = {};
  practiceState.totalCompletedSessions = 0;
  practiceState.phase = "idle";
  practiceState.pausedFromPhase = null;
  practiceState.activeAsanaId = null;
  practiceState.currentSetNumber = 1;
  practiceState.activeSetRemainingMs = PRACTICE_CONFIG.defaultSetDurationSeconds * 1000;
  practiceState.restRemainingMs = PRACTICE_CONFIG.restAfterSet2Seconds * 1000;
  practiceState.readyHoldMs = 0;
  lastCorrectPoseDetected = false;
  practiceState.setElapsedAccountedMs = 0;

  try {
    window.localStorage.removeItem(PRACTICE_CONFIG.storageKey);
  } catch (_) {}

  updateActivePoseHeaders(getAsanaById("tadasana"));
  renderPracticeDashboard();
  renderPracticeHUD();
}

function updateActivePoseHeaders(asana) {
  if (!asana) return;
  const isWarrior1 = asana.assessmentMode === "warrior1";
  // Clear stale posture-cue memory/timers when changing poses, without interrupting critical announcements.
  if (voiceState.replaceTimerId !== null) {
    window.clearTimeout(voiceState.replaceTimerId);
    voiceState.replaceTimerId = null;
  }
  if (!voiceState.currentUtteranceIsInfo) {
    voiceState.lastAnnouncedStateKey = null;
  }
  const localizedTitle = getAsanaLocalizedTitle(asana);
  if (activePoseTitle) activePoseTitle.textContent = localizedTitle;
  if (toolbarPoseTitle) toolbarPoseTitle.textContent = localizedTitle;
  if (assessmentPanelTitle) {
    assessmentPanelTitle.textContent = isWarrior1
      ? t().assessmentTitleWarrior1
      : t().assessmentTitleTadasana;
  }
  if (tadasanaInstructionsBox) tadasanaInstructionsBox.hidden = isWarrior1;
  if (warrior1InstructionsBox) warrior1InstructionsBox.hidden = !isWarrior1;
  if (tadasanaCriteriaList) tadasanaCriteriaList.hidden = isWarrior1;
  if (warrior1CriteriaList) warrior1CriteriaList.hidden = !isWarrior1;
}

function renderProgressDots(container, completedCount, totalSets, activeSetIndex = null) {
  if (!container) return;
  const spans = Array.from(container.querySelectorAll("span"));
  spans.forEach((span, idx) => {
    span.classList.remove("is-done", "is-current");
    if (idx < completedCount) {
      span.classList.add("is-done");
    } else if (activeSetIndex !== null && idx === activeSetIndex) {
      span.classList.add("is-current");
    }
  });
}

function renderPracticeDashboard() {
  const strings = t();
  const tadasana = getAsanaById("tadasana");
  const warrior1 = getAsanaById("warrior1");
  const tDone = practiceState.completedSets.tadasana;
  const wDone = practiceState.completedSets.warrior1;
  const totalDone = tDone + wDone;
  const totalTarget = tadasana.totalSets + warrior1.totalSets;

  if (practiceSummaryText) {
    if (practiceState.sessionCompleted) {
      practiceSummaryText.textContent = strings.practiceSummaryDone(
        totalTarget,
        formatSessionTime(practiceState.totalPracticeSeconds * 1000)
      );
    } else if (totalDone === 0 && practiceState.totalPracticeSeconds === 0) {
      practiceSummaryText.textContent = strings.practiceSummaryEmpty;
    } else {
      practiceSummaryText.textContent = strings.practiceSummary(
        totalDone,
        totalTarget,
        formatSessionTime(practiceState.totalPracticeSeconds * 1000)
      );
    }
  }

  for (const asana of PRACTICE_CONFIG.asanas) {
    const done = practiceState.completedSets[asana.id];
    const unlocked = isAsanaUnlocked(asana.id);
    const completed = done >= asana.totalSets;
    const isActiveCard = practiceState.activeAsanaId === asana.id && practiceState.phase !== "idle";

    const card = document.getElementById(`card-${asana.id}`);
    const badge = document.getElementById(`badge-${asana.id}`);
    const progressText = document.getElementById(`progress-text-${asana.id}`);
    const dots = document.getElementById(`dots-${asana.id}`);
    const btn = document.getElementById(`btn-start-${asana.id}`);

    if (card) {
      card.classList.toggle("is-locked", !unlocked);
      card.classList.toggle("is-completed", completed);
      card.classList.toggle("is-active", isActiveCard && !completed);
    }

    if (badge) {
      if (!unlocked) {
        badge.className = "asana-status-badge status-locked";
        badge.textContent = strings.badgeLocked;
      } else if (completed) {
        badge.className = "asana-status-badge status-completed";
        badge.textContent = strings.badgeCompleted;
      } else if (done > 0 || isActiveCard) {
        badge.className = "asana-status-badge status-progress";
        badge.textContent = strings.badgeInProgress;
      } else {
        badge.className = "asana-status-badge status-ready";
        badge.textContent = strings.badgeReady;
      }
    }

    if (progressText) {
      progressText.textContent = strings.setsFormat(done, asana.totalSets);
    }

    renderProgressDots(
      dots,
      done,
      asana.totalSets,
      isActiveCard && !completed ? practiceState.currentSetNumber - 1 : null
    );

    if (btn) {
      if (!unlocked) {
        btn.disabled = true;
        btn.textContent = strings.btnLocked;
      } else if (completed) {
        btn.disabled = false;
        btn.textContent = strings.btnPracticeAgain;
      } else if (practiceState.phase === "paused" && practiceState.activeAsanaId === asana.id) {
        btn.disabled = false;
        btn.textContent = strings.btnResumeSet(practiceState.currentSetNumber);
      } else if (done > 0) {
        btn.disabled = false;
        btn.textContent = strings.btnContinuePractice(done + 1, asana.totalSets);
      } else {
        btn.disabled = false;
        btn.textContent = strings.btnStartPractice;
      }
    }
  }

  if (completionCard) {
    completionCard.hidden = !practiceState.sessionCompleted;
    if (practiceState.sessionCompleted) {
      if (summaryTadasanaEl) summaryTadasanaEl.textContent = strings.setsFormat(tDone, tadasana.totalSets);
      if (summaryWarrior1El) summaryWarrior1El.textContent = strings.setsFormat(wDone, warrior1.totalSets);
      if (summaryTotalTimeEl) {
        summaryTotalTimeEl.textContent = formatSessionTime(practiceState.totalPracticeSeconds * 1000);
      }
      if (summaryStatusEl) summaryStatusEl.textContent = strings.summaryStatusDone;
    }
  }

  if (typeof renderWellnessDashboard === "function") {
    renderWellnessDashboard();
  }
}

function renderPracticeHUD() {
  if (!practiceHud) return;
  const strings = t();

  if (practiceState.phase === "idle" || !practiceState.activeAsanaId) {
    practiceHud.hidden = true;
    updateWarrior1DiagnosticsUI();
    return;
  }

  const asana = getAsanaById(practiceState.activeAsanaId);
  if (!asana) {
    practiceHud.hidden = true;
    return;
  }

  const done = practiceState.completedSets[asana.id];
  const monitoringOn = isPostureMonitoringEnabled();

  practiceHud.hidden = false;
  practiceHud.className = `practice-hud phase-${practiceState.phase}`;

  if (hudAsanaName) hudAsanaName.textContent = getAsanaLocalizedName(asana);
  if (hudSetLabel) {
    hudSetLabel.textContent =
      practiceState.phase === "completed"
        ? strings.hudCompletedSetOf(asana.totalSets)
        : strings.hudSetOf(practiceState.currentSetNumber, asana.totalSets);
  }

  if (hudMonitorBadge) {
    if (practiceState.phase === "rest") {
      hudMonitorBadge.className = "hud-monitor-badge state-monitoring-paused";
      hudMonitorBadge.textContent = strings.hudMonitorRest;
    } else if (practiceState.phase === "getting_ready") {
      hudMonitorBadge.className = "hud-monitor-badge state-monitoring-pending";
      hudMonitorBadge.textContent = strings.hudMonitorReady;
    } else if (!monitoringOn) {
      hudMonitorBadge.className = "hud-monitor-badge state-monitoring-paused";
      hudMonitorBadge.textContent = strings.hudMonitorPaused;
    } else if (asana.assessmentMode === "pending") {
      hudMonitorBadge.className = "hud-monitor-badge state-monitoring-pending";
      hudMonitorBadge.textContent = strings.hudMonitorPending;
    } else {
      hudMonitorBadge.className = "hud-monitor-badge state-monitoring";
      hudMonitorBadge.textContent = strings.hudMonitorActive;
    }
  }

  renderProgressDots(
    hudProgressDots,
    done,
    asana.totalSets,
    practiceState.phase === "active_set" ||
      practiceState.phase === "paused" ||
      practiceState.phase === "getting_ready"
      ? practiceState.currentSetNumber - 1
      : null
  );
  if (hudCompletedLabel) {
    hudCompletedLabel.textContent = strings.setsCompletedFormat(done, asana.totalSets);
  }

  // Pause/Resume stays available throughout active_set, rest, getting_ready, and paused phases.
  if (hudPauseResumeButton) {
    if (
      practiceState.phase === "active_set" ||
      practiceState.phase === "rest" ||
      practiceState.phase === "getting_ready"
    ) {
      hudPauseResumeButton.hidden = false;
      hudPauseResumeButton.textContent = strings.btnPause;
    } else if (practiceState.phase === "paused") {
      hudPauseResumeButton.hidden = false;
      hudPauseResumeButton.textContent = strings.btnResume;
    } else {
      hudPauseResumeButton.hidden = true;
    }
  }

  // Readiness progress bar shown during getting_ready (or paused during getting_ready).
  const showReadyBar =
    practiceState.phase === "getting_ready" ||
    (practiceState.phase === "paused" && practiceState.pausedFromPhase === "getting_ready");
  if (hudReadyBarWrap && hudReadyFill && hudReadyText) {
    hudReadyBarWrap.hidden = !showReadyBar;
    if (showReadyBar) {
      const pct = Math.min(100, Math.round((practiceState.readyHoldMs / PRACTICE_CONFIG.readyHoldMs) * 100));
      hudReadyFill.style.width = `${pct}%`;
      hudReadyText.textContent = `${(practiceState.readyHoldMs / 1000).toFixed(1)}s / ${(PRACTICE_CONFIG.readyHoldMs / 1000).toFixed(1)}s`;
    }
  }

  if (hudNextAsanaButton) {
    const showWarriorUnlock =
      practiceState.phase === "completed" &&
      asana.id === "tadasana" &&
      isAsanaUnlocked("warrior1") &&
      practiceState.completedSets.warrior1 < getAsanaById("warrior1").totalSets;
    hudNextAsanaButton.hidden = !showWarriorUnlock;
    hudNextAsanaButton.textContent = strings.btnStartWarrior1;
  }

  if (hudExitPracticeButton) {
    hudExitPracticeButton.textContent = strings.btnExitPractice;
  }

  if (hudTimerLabel && hudCountdown && hudMessage) {
    if (practiceState.phase === "active_set") {
      hudTimerLabel.textContent = strings.hudTimerSet;
      hudCountdown.textContent = formatSessionTime(Math.ceil(practiceState.activeSetRemainingMs / 1000) * 1000);
      hudMessage.textContent =
        asana.assessmentMode === "pending"
          ? strings.hudMsgActiveWarrior1
          : strings.hudMsgActiveTadasana;
    } else if (practiceState.phase === "rest") {
      hudTimerLabel.textContent = strings.hudTimerRest;
      hudCountdown.textContent = formatSessionTime(Math.ceil(practiceState.restRemainingMs / 1000) * 1000);
      hudMessage.textContent = strings.hudMsgRest();
    } else if (practiceState.phase === "getting_ready") {
      // Keep the exercise timer visually at full set duration until correct posture is confirmed!
      hudTimerLabel.textContent = strings.hudTimerSet;
      hudCountdown.textContent = formatSessionTime(asana.setDurationSeconds * 1000);
      if (lastFullBodyVisible && lastCorrectPoseDetected) {
        hudMessage.textContent = strings.hudMsgPositionConfirmed;
      } else if (lastFullBodyVisible) {
        hudMessage.textContent = strings.hudMsgCheckingPose;
      } else {
        hudMessage.textContent = strings.hudMsgGetIntoPose(asana.id, practiceState.currentSetNumber);
      }
    } else if (practiceState.phase === "paused") {
      hudTimerLabel.textContent = strings.hudTimerPaused;
      if (practiceState.pausedFromPhase === "rest") {
        hudCountdown.textContent = formatSessionTime(Math.ceil(practiceState.restRemainingMs / 1000) * 1000);
      } else if (practiceState.pausedFromPhase === "getting_ready") {
        hudCountdown.textContent = formatSessionTime(asana.setDurationSeconds * 1000);
      } else {
        hudCountdown.textContent = formatSessionTime(Math.ceil(practiceState.activeSetRemainingMs / 1000) * 1000);
      }
      hudMessage.textContent = strings.hudMsgPaused;
    } else if (practiceState.phase === "completed") {
      hudTimerLabel.textContent = strings.hudTimerDone;
      hudCountdown.textContent = "00:00";
      hudMessage.textContent = practiceState.sessionCompleted
        ? strings.completionHeading
        : strings.hudMsgAsanaComplete(getAsanaLocalizedName(asana));
    }
  }
}

function getLocalizedCriterionDetail(item) {
  const strings = t();
  if (item.key === "head") {
    return item.status === "paused"
      ? strings.detailHeadChecking
      : item.detail;
  }
  if (item.key === "forward") {
    return item.status === "paused" ? strings.detailForwardUnavail : item.detail;
  }
  if (item.key === "heels") {
    return item.status === "paused"
      ? strings.detailHeelsUnclear
      : item.status === "attention"
        ? strings.detailHeelsRaised
        : strings.detailHeelsFlat;
  }
  return item.detail;
}

function getLocalizedCriterionPill(item) {
  const pills = t().pills;
  if (item.status === "paused") return "—";
  if (item.key === "head") return item.status === "attention" ? pills.tilted : pills.straight;
  if (item.key === "shoulders" || item.key === "hips") {
    return item.status === "attention" ? pills.uneven : pills.level;
  }
  if (item.key === "sideways" || item.key === "forward") {
    return item.status === "attention" ? pills.leaning : pills.upright;
  }
  if (item.key === "knees") return item.status === "attention" ? pills.bent : pills.straight;
  if (item.key === "heels") return item.status === "attention" ? pills.lifted : pills.flat;
  return "—";
}

function getLocalizedFeedbackText(key) {
  const p = t().posture;
  if (key === "all_good") return p.correct;
  if (key === "checking") return p.checking;
  if (key === "full_body_missing") return p.fullBodyMissing;
  if (key && key.endsWith("_incorrect")) {
    const base = key.replace("_incorrect", "");
    if (p[base]) return p[base];
  }
  return p.fullBodyMissing;
}

function applyLanguage(lang, persist = true) {
  currentLanguage = SUPPORTED_LANGUAGES.includes(lang) ? lang : "en";
  if (persist) saveLanguage(currentLanguage);

  document.documentElement.lang = currentLanguage;
  if (languageSelect) languageSelect.value = currentLanguage;
  if (toolbarLanguageSelect) toolbarLanguageSelect.value = currentLanguage;
  if (settingsLanguageSelect) settingsLanguageSelect.value = currentLanguage;
  if (seniorLanguageSelect) seniorLanguageSelect.value = currentLanguage;

  const s = t();
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  const setHtml = (id, html) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  };

  setText("appTagline", s.tagline);
  setText("languageLabel", s.languageLabel);
  setText("todaysPracticeHeading", s.todaysPractice);
  setText("resetPracticeButton", s.resetProgress);
  setText("order-tadasana", s.asana1Order);
  setText("order-warrior1", s.asana2Order);
  setText("name-tadasana", s.tadasanaName);
  setText("subtitle-tadasana", s.tadasanaSubtitle);
  setText("name-warrior1", s.warrior1Name);
  setText("subtitle-warrior1", s.warrior1Subtitle);
  setHtml(
    "meta-tadasana",
    `<li><strong>${s.goalLabel}</strong> ${s.goalValue}</li><li><strong>${s.durationLabel}</strong> ${s.durationValue}</li><li><strong>${s.totalTargetLabel}</strong> ${s.totalTargetValue}</li>`
  );
  setHtml(
    "meta-warrior1",
    `<li><strong>${s.goalLabel}</strong> ${s.goalValue}</li><li><strong>${s.durationLabel}</strong> ${s.durationValue}</li><li><strong>${s.totalTargetLabel}</strong> ${s.totalTargetValue}</li>`
  );
  document.querySelectorAll(".i18n-progress-label").forEach((el) => {
    el.textContent = s.progressLabel;
  });
  setText("monitor-note-tadasana", s.monitorLiveNote);
  setText("monitor-note-warrior1", s.monitorPendingNote);
  setText("completionHeading", s.completionHeading);
  setText("summary-label-tadasana", s.tadasanaName);
  setText("summary-label-warrior1", s.summaryWarrior1Label);
  setText("summary-label-total-time", s.summaryTotalTimeLabel);
  setText("summary-label-status", s.summaryStatusLabel);
  setText("startNewPracticeButton", s.btnStartNewPractice);

  setText("setupTitle", s.setupTitle);
  setHtml("setupDistanceText", s.setupDistanceHtml);
  setHtml("setupVisibleText", s.setupVisibleHtml);
  setText("setupHeightText", s.setupHeightText);
  setText("poseInstructionsTitle", s.poseInstructionsTitle);
  const stepsList = document.getElementById("poseStepsList");
  if (stepsList) {
    stepsList.innerHTML = s.poseSteps.map((step) => `<li>${step}</li>`).join("");
  }
  setText("warrior1InstructionsTitle", s.warrior1InstructionsTitle);
  setText("warrior1FigureCaption", s.warrior1FigureCaption);
  setText("warrior1LimitNote", s.warrior1LimitNote);
  const w1StepsList = document.getElementById("warrior1StepsList");
  if (w1StepsList) {
    w1StepsList.innerHTML = s.warrior1Steps.map((step) => `<li>${step}</li>`).join("");
  }
  for (const key of W1_CRITERION_KEYS) {
    setText(`w1-name-${key}`, s.warrior1CriteriaNames[key]);
  }
  setText("w1DiagTitle", s.warrior1DiagTitle);
  setText("w1DiagLabelFullBody", s.diagLabels.fullBody);
  setText("w1DiagLabelFrontKnee", s.diagLabels.frontKnee);
  setText("w1DiagLabelArms", s.diagLabels.arms);
  setText("w1DiagLabelBackLeg", s.diagLabels.backLeg);
  setText("w1DiagLabelTorso", s.diagLabels.torso);
  setText("w1DiagLabelOverall", s.diagLabels.overall);
  setText("w1DiagLabelStability", s.diagLabels.stability);
  updateWarrior1DiagnosticsUI();

  setText("bodyStatusLabel", s.bodyDetectionLabel);
  for (const chip of regionChips) {
    const key = chip.dataset.region;
    if (s.regions[key]) chip.textContent = s.regions[key];
  }

  setText("sessionTimerLabel", s.sessionLabel);
  setText("resetTimerButton", s.btnReset);
  setText("exitTrainerButton", s.btnExitTrainer);
  if (startButton) {
    startButton.textContent = isTrackingActive ? s.btnTrackingActive : s.btnStartCam;
  }
  if (enterTrainerButton) enterTrainerButton.textContent = s.btnStartTrainer;
  setText("placeholderTitle", s.placeholderTitle);
  setText("placeholderSubtitle", s.placeholderSubtitle);
  setText("scoreLabel", s.scoreLabel);
  setText("scoreNote", s.scoreNote);
  setText("coachingLabel", s.coachingLabel);
  setText("footerText", s.footer);

  for (const key of CRITERION_KEYS) {
    setText(`name-criterion-${key}`, s.criteriaNames[key]);
  }

  const activeAsana = practiceState.activeAsanaId
    ? getAsanaById(practiceState.activeAsanaId)
    : getAsanaById("tadasana");
  updateActivePoseHeaders(activeAsana);

  // Refresh dynamic panels immediately without interrupting camera or timers.
  if (typeof applyDashboardLanguage === "function") {
    applyDashboardLanguage();
  }
  if (typeof applySeniorLanguage === "function") {
    applySeniorLanguage();
  }
  renderPracticeDashboard();
  renderPracticeHUD();
  updateVoiceUI();

  if (!isTrackingActive) {
    statusText.textContent = s.statusNotStarted;
    updateBodyUI("idle", s.bodyWaiting, s.bodyDefaultMsg);
    renderPausedAssessmentUI(s.posture.fullBodyMissing, s.badgePaused);
  } else if (lastBodyVisibilitySnapshot.state === "full") {
    statusText.textContent = s.statusBodyDetected;
    updateBodyUI("full", s.bodyFull, s.bodyFullMsg, lastBodyVisibilitySnapshot.regions);
    if (practiceState.phase === "getting_ready") {
      const asanaId = practiceState.activeAsanaId || "tadasana";
      renderPausedAssessmentUI(s.hudMsgGetIntoPose(asanaId, practiceState.currentSetNumber), s.hudMsgCheckingPose);
    } else if (practiceState.phase === "rest") {
      renderPausedAssessmentUI(s.hudMsgRestPanel(), s.hudMonitorRest);
    } else if (lastEvaluationSnapshot && isPostureMonitoringEnabled()) {
      renderActiveAssessmentUI(lastEvaluationSnapshot, {
        level: lastEvaluationSnapshot.overallStatus,
        text: getLocalizedFeedbackText(lastStableFeedbackKey)
      });
    }
  } else if (lastBodyVisibilitySnapshot.state === "partial") {
    const localizedMissing = lastBodyVisibilitySnapshot.missingLabels.map(
      (k) => s.regions[k]?.toLowerCase() || k
    );
    const tipText = s[lastBodyVisibilitySnapshot.tipKey] || s.tipClearView;
    statusText.textContent = s.statusPartialBody;
    updateBodyUI(
      "partial",
      s.bodyPartial,
      s.bodyPartialMsg(formatList(localizedMissing), tipText),
      lastBodyVisibilitySnapshot.regions
    );
  }

  // Allow the next cue to be spoken in the newly selected language.
  voiceState.lastAnnouncedStateKey = null;
}

function initSetupInstructions() {
  if (setupDistanceText) {
    setupDistanceText.innerHTML =
      `Step <strong>${CAMERA_SETUP_CONFIG.distanceHint}</strong>. ${CAMERA_SETUP_CONFIG.deviceNote}`;
  }
}

/* ---------- UI Updates ---------- */

function updateBodyUI(state, badgeText, messageText, regionMap = null) {
  bodyStatus.className = `body-badge state-${state}`;
  bodyStatus.textContent = badgeText;

  if (trainerBodyBadge) {
    trainerBodyBadge.className = `body-badge state-${state}`;
    trainerBodyBadge.textContent = badgeText;
  }

  bodyMessage.className = `body-message state-${state}`;
  bodyMessage.textContent = messageText;

  cameraBox.classList.remove("state-idle", "state-none", "state-partial", "state-full");
  cameraBox.classList.add(`state-${state}`);

  for (const chip of regionChips) {
    const key = chip.dataset.region;
    chip.classList.remove("is-visible", "is-missing");

    if (regionMap && key in regionMap) {
      chip.classList.add(regionMap[key] ? "is-visible" : "is-missing");
    }
  }
}

function renderPausedAssessmentUI(message, badgeText = null) {
  assessmentBadge.className = "assessment-badge state-paused";
  assessmentBadge.textContent = badgeText || t().badgeChecking;

  postureScoreEl.className = "score-value state-paused";
  postureScoreEl.textContent = "—";

  scoreBarFill.className = "score-bar-fill state-paused";
  scoreBarFill.style.width = "0%";
  scoreProgress.setAttribute("aria-valuenow", "0");

  coachingBox.className = "coaching-box state-paused";
  coachingMessage.textContent = message;
  if (secondaryIssuesEl) {
    secondaryIssuesEl.hidden = true;
    secondaryIssuesEl.textContent = "";
  }

  for (const key of CRITERION_KEYS) {
    const row = document.querySelector(`.criterion-row[data-criterion="${key}"]`);
    const detail = document.getElementById(`detail-${key}`);
    const pill = document.getElementById(`pill-${key}`);

    if (row) row.className = "criterion-row state-paused";
    if (detail) detail.textContent = t().detailChecking;
    if (pill) {
      pill.className = "criterion-pill state-paused";
      pill.textContent = "—";
    }
  }

  for (const key of W1_CRITERION_KEYS) {
    const row = document.querySelector(`.criterion-row[data-w1="${key}"]`);
    const detail = document.getElementById(`w1-detail-${key}`);
    const pill = document.getElementById(`w1-pill-${key}`);

    if (row) row.className = "criterion-row state-paused";
    if (detail) detail.textContent = t().detailChecking;
    if (pill) {
      pill.className = "criterion-pill state-paused";
      pill.textContent = "—";
    }
  }
}

function renderActiveAssessmentUI(evaluation, stableFeedback) {
  const s = t();
  const badgeLabels = {
    pass: s.badgeCorrect,
    attention: s.badgeIncorrect,
    paused: s.badgeChecking
  };

  assessmentBadge.className = `assessment-badge state-${evaluation.overallStatus}`;
  assessmentBadge.textContent = badgeLabels[evaluation.overallStatus] || s.badgeChecking;

  postureScoreEl.className = `score-value state-${evaluation.overallStatus}`;
  postureScoreEl.textContent =
    evaluation.overallStatus === "paused" ? "—" : `${evaluation.totalScore}/100`;

  scoreBarFill.className = `score-bar-fill state-${evaluation.overallStatus}`;
  const barValue = evaluation.overallStatus === "paused" ? 0 : evaluation.totalScore;
  scoreBarFill.style.width = `${barValue}%`;
  scoreProgress.setAttribute("aria-valuenow", String(barValue));

  coachingBox.className = `coaching-box state-${stableFeedback.level}`;
  coachingMessage.textContent = stableFeedback.text;
  if (secondaryIssuesEl) {
    if (evaluation.secondaryLabels && evaluation.secondaryLabels.length > 0 && stableFeedback.level === "attention") {
      const localizedSec = evaluation.secondaryLabels.map((lbl) => {
        const entry = Object.entries(I18N.en.secondaryNames).find(([, val]) => val === lbl);
        return entry ? s.secondaryNames[entry[0]] : lbl;
      });
      secondaryIssuesEl.hidden = false;
      secondaryIssuesEl.textContent = s.alsoDetected(localizedSec);
    } else {
      secondaryIssuesEl.hidden = true;
      secondaryIssuesEl.textContent = "";
    }
  }

  for (const item of Object.values(evaluation.criteria)) {
    const row = document.querySelector(`.criterion-row[data-criterion="${item.key}"]`);
    const detail = document.getElementById(`detail-${item.key}`);
    const pill = document.getElementById(`pill-${item.key}`);

    if (row) row.className = `criterion-row state-${item.status}`;
    if (detail) {
      let detailText = getLocalizedCriterionDetail(item);
      if (item.key === "head" || item.key === "shoulders" || item.key === "hips") {
        const m = item.detail.match(/([\d.]+)°/);
        if (m && item.status !== "paused") detailText = s.detailTilt(m[1]);
      } else if (item.key === "sideways") {
        const m = item.detail.match(/([\d.]+)°/);
        if (m && item.status !== "paused") detailText = s.detailSideLean(m[1]);
      } else if (item.key === "forward") {
        const m = item.detail.match(/([\d.]+)°/);
        if (m && item.status !== "paused") detailText = s.detailForwardEst(m[1]);
      }
      detail.textContent = detailText;
    }
    if (pill) {
      pill.className = `criterion-pill state-${item.status}`;
      pill.textContent = getLocalizedCriterionPill(item);
    }
  }
}

/* ---------- Reusable Shared MediaPipe & Stream Helpers ---------- */

async function ensurePoseLandmarker() {
  if (poseLandmarker) return poseLandmarker;
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
  );
  poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath:
        "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
      delegate: "GPU"
    },
    runningMode: "VIDEO",
    numPoses: 1
  });
  return poseLandmarker;
}

function stopMediaStream(stream) {
  if (!stream || typeof stream.getTracks !== "function") return;
  for (const track of stream.getTracks()) {
    try {
      track.stop();
    } catch (_) {}
  }
}

/* ---------- Webcam & MediaPipe Pose Loop ---------- */

async function startApp() {
  if (isStarting || isTrackingActive) return;
  isStarting = true;
  startButton.disabled = true;
  statusText.textContent = "Loading pose detection model...";
  updateBodyUI(
    "idle",
    "Loading model...",
    "Preparing pose detection. Please wait a moment."
  );

  try {
    await ensurePoseLandmarker();

    statusText.textContent = "Requesting webcam permission...";

    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
        width: { ideal: 640 },
        height: { ideal: 480 }
      },
      audio: false
    });

    video.srcObject = stream;
    await video.play();

    syncCameraLayout();
    cameraBox.classList.add("is-active");
    isTrackingActive = true;
    isStarting = false;
    startSessionTimer();

    statusText.textContent = t().statusCamActive;
    updateBodyUI(
      "none",
      t().bodyChecking,
      t().bodyCheckingMsg
    );
    resetAssessment(t().posture.fullBodyMissing);
    startButton.textContent = t().btnTrackingActive;
    speakFeedback(
      "camera_ready",
      t().cameraReadySpeak,
      Date.now(),
      { isInfo: true }
    );

    requestAnimationFrame(detectPose);

  } catch (error) {
    console.error(error);
    isStarting = false;
    statusText.textContent = "Error: " + error.message;
    updateBodyUI(
      "idle",
      "Camera unavailable",
      "Allow camera permission and click Start to try again."
    );
    resetAssessment("Start the camera to begin Tadasana assessment.");
    startButton.disabled = false;
  }
}

function detectPose() {
  if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
    lastVideoTime = video.currentTime;

    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      syncCameraLayout();
    }

    const nowMs = performance.now();
    const result = poseLandmarker.detectForVideo(video, nowMs);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (result.landmarks && result.landmarks.length > 0) {
      const landmarks = result.landmarks[0];
      const worldLandmarks =
        result.worldLandmarks && result.worldLandmarks.length > 0
          ? result.worldLandmarks[0]
          : null;
      const visibility = evaluateBodyVisibility(landmarks);
      const activeAsana = practiceState.activeAsanaId ? getAsanaById(practiceState.activeAsanaId) : null;
      const monitoringEnabled = isPostureMonitoringEnabled();

      let activeStates = null;

      if (visibility.isFullBody) {
        lastFullBodyVisible = true;
        lastBodyVisibilitySnapshot = {
          state: "full",
          missingLabels: [],
          tipKey: null,
          regions: visibility.regions
        };
        statusText.textContent = t().statusBodyDetected;
        updateBodyUI(
          "full",
          t().bodyFull,
          t().bodyFullMsg,
          visibility.regions
        );

        if (practiceState.phase === "rest") {
          // Real 5-second rest break: keep camera/skeleton live, NO incorrect-posture corrections!
          lastEvaluationSnapshot = null;
          lastCorrectPoseDetected = false;
          renderPausedAssessmentUI(t().hudMsgRestPanel(), t().hudMonitorRest);
        } else if (!monitoringEnabled) {
          lastEvaluationSnapshot = null;
          lastCorrectPoseDetected = false;
          renderPausedAssessmentUI(
            practiceState.phase === "completed"
              ? t().hudMsgSetCompleteStop
              : t().hudMsgPausedMonitoring,
            practiceState.phase === "completed" ? t().badgeCompleted : t().badgePaused
          );
        } else if (activeAsana && activeAsana.assessmentMode === "warrior1") {
          // Dedicated Warrior I assessment — NEVER reuses Tadasana rules!
          const w1 = evaluateWarrior1Posture(landmarks, getCurrentAspectRatio());

          // Smooth pass status over a short rolling window so 1-frame MediaPipe jitter
          // does not keep resetting readiness on a real webcam.
          if (w1.status !== "checking") {
            warrior1Runtime.recentPassFlags.push(w1.status === "pass");
            if (warrior1Runtime.recentPassFlags.length > WARRIOR1_CONFIG.smoothingFrames) {
              warrior1Runtime.recentPassFlags.shift();
            }
          }
          const passVotes = warrior1Runtime.recentPassFlags.filter(Boolean).length;
          const smoothedPass =
            warrior1Runtime.recentPassFlags.length >= 2
              ? passVotes / warrior1Runtime.recentPassFlags.length >= 0.6
              : w1.status === "pass";

          lastCorrectPoseDetected = smoothedPass;
          warrior1Runtime.lastResult = w1;
          lastEvaluationSnapshot = null;

          const displayStatus = smoothedPass ? "pass" : w1.status;
          const resolvedCueKey = displayStatus === "pass" ? "correct" : w1.cueKey;
          const resolvedCueText = t().warrior1Cues[resolvedCueKey] || t().warrior1Cues.checking;
          const badge =
            displayStatus === "pass"
              ? t().hudMsgPositionConfirmed
              : displayStatus === "incorrect"
                ? t().badgeIncorrect
                : t().hudMsgCheckingPose;

          assessmentBadge.className = `assessment-badge state-${displayStatus === "pass" ? "pass" : displayStatus === "incorrect" ? "attention" : "paused"}`;
          assessmentBadge.textContent = badge;
          coachingBox.className = `coaching-box state-${displayStatus === "pass" ? "pass" : displayStatus === "incorrect" ? "attention" : "paused"}`;
          coachingMessage.textContent = resolvedCueText;
          if (secondaryIssuesEl) {
            secondaryIssuesEl.hidden = true;
            secondaryIssuesEl.textContent = "";
          }
          postureScoreEl.className = `score-value state-${displayStatus === "pass" ? "pass" : displayStatus === "incorrect" ? "attention" : "paused"}`;
          postureScoreEl.textContent = displayStatus === "pass" ? "OK" : displayStatus === "incorrect" ? "!" : "—";
          scoreBarFill.className = `score-bar-fill state-${displayStatus === "pass" ? "pass" : displayStatus === "incorrect" ? "attention" : "paused"}`;
          scoreBarFill.style.width = displayStatus === "pass" ? "100%" : displayStatus === "incorrect" ? "40%" : "0%";

          renderWarrior1CriteriaUI(w1);
          updateWarrior1DiagnosticsUI(w1);

          // Speak the EXACT same resolved cueKey and resolvedCueText displayed above.
          if (resolvedCueKey !== "checking") {
            speakWarrior1Cue(resolvedCueKey, resolvedCueText, Date.now());
          }
        } else {
          const rawMetrics = computeRawTadasanaMetrics(
            landmarks,
            getCurrentAspectRatio(),
            worldLandmarks
          );
          if (rawMetrics) {
            assessmentState.samples.push(rawMetrics);
            if (assessmentState.samples.length > TADASANA_CONFIG.smoothingWindow) {
              assessmentState.samples.shift();
            }

            const smoothedMetrics = averageSamples(assessmentState.samples);
            updateHeelBaseline(smoothedMetrics.heelAvgLift);
            const evaluation = evaluateMetrics(
              smoothedMetrics,
              assessmentState.conditionFailing,
              assessmentState.heelBaselineRatio
            );
            assessmentState.conditionFailing = evaluation.failingMap;
            const stableFeedback = resolveStableFeedback(evaluation.primaryCandidate, nowMs);
            const localizedText = getLocalizedFeedbackText(assessmentState.activeFeedbackKey);

            // Real posture confirmation for getting_ready: requires ALL checks passing!
            lastCorrectPoseDetected = evaluation.overallStatus === "pass";
            lastEvaluationSnapshot = evaluation;
            lastStableFeedbackKey = assessmentState.activeFeedbackKey;

            activeStates = {
              shoulders: evaluation.criteria.shoulders.status,
              hips: evaluation.criteria.hips.status,
              torso:
                evaluation.criteria.sideways.status === "attention" ||
                evaluation.criteria.forward.status === "attention"
                  ? "attention"
                  : "pass",
              knees: evaluation.criteria.knees.status
            };
            assessmentState.lastCriterionStates = activeStates;
            renderActiveAssessmentUI(evaluation, {
              level: stableFeedback.level,
              text: localizedText
            });
            if (assessmentState.activeFeedbackKey !== "checking") {
              speakFeedback(assessmentState.activeFeedbackKey, localizedText, Date.now());
            }
          } else {
            lastCorrectPoseDetected = false;
            lastEvaluationSnapshot = null;
            resetAssessment(t().posture.checking);
          }
        }
      } else {
        lastFullBodyVisible = false;
        lastCorrectPoseDetected = false;
        const lowerMissing =
          !visibility.regions.knees ||
          !visibility.regions.ankles ||
          !visibility.regions.feet;
        const tipKey = !visibility.regions.head && lowerMissing
          ? "tipStepBack"
          : lowerMissing
            ? "tipTiltDown"
            : !visibility.regions.head
              ? "tipTiltUp"
              : "tipClearView";
        lastBodyVisibilitySnapshot = {
          state: "partial",
          missingLabels: visibility.missingLabels,
          tipKey,
          regions: visibility.regions
        };
        const localizedMissing = visibility.missingLabels.map(
          (k) => t().regions[k]?.toLowerCase() || k
        );

        statusText.textContent = t().statusPartialBody;
        updateBodyUI(
          "partial",
          t().bodyPartial,
          t().bodyPartialMsg(formatList(localizedMissing), t()[tipKey]),
          visibility.regions
        );
        if (practiceState.phase === "getting_ready") {
          practiceState.readyHoldMs = 0;
          const curAsanaId = practiceState.activeAsanaId || "tadasana";
          const missingCue =
            curAsanaId === "warrior1"
              ? t().warrior1Cues.fullBodyMissing
              : t().hudMsgGetIntoPose(curAsanaId, practiceState.currentSetNumber);
          renderPausedAssessmentUI(missingCue, t().hudMsgCheckingPose);
          if (curAsanaId === "warrior1") {
            speakWarrior1Cue("fullBodyMissing", t().warrior1Cues.fullBodyMissing, Date.now());
          }
        } else if (practiceState.phase === "rest") {
          lastEvaluationSnapshot = null;
          renderPausedAssessmentUI(t().hudMsgRestPanel(), t().hudMonitorRest);
        } else if (monitoringEnabled) {
          lastEvaluationSnapshot = null;
          const isW1 = Boolean(activeAsana && activeAsana.assessmentMode === "warrior1");
          const missingText = isW1 ? t().warrior1Cues.fullBodyMissing : t().posture.fullBodyMissing;
          resetAssessment(missingText);
          if (isW1) {
            speakWarrior1Cue("fullBodyMissing", missingText, Date.now());
          } else {
            speakFeedback("full_body_missing", missingText, Date.now());
          }
        }
      }

      updateWarrior1DiagnosticsUI();
      drawSkeleton(landmarks, activeStates);
    } else {
      lastFullBodyVisible = false;
      lastCorrectPoseDetected = false;
      lastBodyVisibilitySnapshot = {
        state: "none",
        missingLabels: [],
        tipKey: null,
        regions: null
      };
      statusText.textContent = t().statusNoBody;
      updateBodyUI(
        "none",
        t().bodyNone,
        t().posture.fullBodyMissing
      );
      if (practiceState.phase === "getting_ready") {
        practiceState.readyHoldMs = 0;
        renderPausedAssessmentUI(
          t().hudMsgGetIntoPose(practiceState.activeAsanaId || "tadasana", practiceState.currentSetNumber),
          t().hudMsgCheckingPose
        );
      } else if (practiceState.phase === "rest") {
        lastEvaluationSnapshot = null;
        renderPausedAssessmentUI(t().hudMsgRestPanel(), t().hudMonitorRest);
      } else if (isPostureMonitoringEnabled()) {
        lastEvaluationSnapshot = null;
        const activeAsana = practiceState.activeAsanaId ? getAsanaById(practiceState.activeAsanaId) : null;
        const isW1 = Boolean(activeAsana && activeAsana.assessmentMode === "warrior1");
        const missingText = isW1 ? t().warrior1Cues.fullBodyMissing : t().posture.fullBodyMissing;
        resetAssessment(missingText);
        if (isW1) {
          speakWarrior1Cue("fullBodyMissing", missingText, Date.now());
        } else {
          speakFeedback("full_body_missing", missingText, Date.now());
        }
      }
    }
  }

  requestAnimationFrame(detectPose);
}

function getConnectionColor(start, end, criterionStates) {
  if (!criterionStates) return "#36e27b";

  if (start === 11 && end === 12) return STATE_COLORS[criterionStates.shoulders];
  if (start === 23 && end === 24) return STATE_COLORS[criterionStates.hips];
  if ((start === 11 && end === 23) || (start === 12 && end === 24)) {
    return STATE_COLORS[criterionStates.torso];
  }
  if (
    (start === 23 && end === 25) ||
    (start === 25 && end === 27) ||
    (start === 24 && end === 26) ||
    (start === 26 && end === 28)
  ) {
    return STATE_COLORS[criterionStates.knees];
  }

  return "#36e27b";
}

function drawSkeleton(landmarks, criterionStates = null) {
  ctx.lineWidth = 4;
  ctx.fillStyle = "#ffcf40";

  for (const [start, end] of connections) {
    const a = landmarks[start];
    const b = landmarks[end];

    if (a.visibility > 0.5 && b.visibility > 0.5) {
      ctx.strokeStyle = getConnectionColor(start, end, criterionStates);
      ctx.beginPath();
      ctx.moveTo(a.x * canvas.width, a.y * canvas.height);
      ctx.lineTo(b.x * canvas.width, b.y * canvas.height);
      ctx.stroke();
    }
  }

  landmarks.forEach((point) => {
    if (point.visibility > 0.5) {
      ctx.beginPath();
      ctx.arc(
        point.x * canvas.width,
        point.y * canvas.height,
        5,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  });
}

/* ---------- Wellness Dashboard Navigation, Real Metrics & UI Wiring ---------- */

const DASHBOARD_I18N = {
  en: {
    sidebarSubtext: "AI Yoga Coach",
    nav: {
      dashboard: "Dashboard",
      practice: "Practice Yoga",
      seniors: "Gentle Yoga for Seniors",
      progress: "Progress & Stats",
      plan: "My Plan",
      library: "Yoga Library",
      settings: "Settings"
    },
    demoTitle: "Demo Session Ready",
    demoDesc: `${PRACTICE_CONFIG.asanas.length} guided poses · ${PRACTICE_CONFIG.defaultTotalSets} sets each · ${DEMO_SET_DURATION_SECONDS}s per set`,
    welcomePill: "AI-POWERED YOGA & WELLNESS",
    welcomeHeading: "Welcome Back!",
    welcomeSubtitle: "Your journey to a healthier, stronger and more balanced you starts here.",
    featTracking: "Real-time AI posture tracking",
    featVoice: "AI voice instructor",
    featBilingual: "English and Tamil support",
    featFeedback: "Guided yoga practice with instant feedback",
    heroStartBtn: "Start Your Practice",
    kpiLabelTime: "Total Practice Time",
    kpiSubTime: "Active guided practice",
    kpiLabelAsanas: "Asanas Completed",
    kpiSubAsanas: "Today's guided sequence",
    kpiLabelSets: "Sets Completed",
    kpiSubSets: `${PRACTICE_CONFIG.defaultTotalSets} sets per supported pose`,
    progressHeading: "Your Progress",
    viewAll: "View All",
    progConsistency: "Consistency",
    progStreak: "Practice Streak",
    progSessions: "Sessions Completed",
    progWeeklyLabel: "Weekly Practice Progress (seconds)",
    daysUnit: (n) => (n === 1 ? "1 day" : `${n} days`),
    achievementsHeading: "Achievements",
    achievements: {
      first: { title: "First Practice", desc: "Complete your first guided set." },
      tadasana: { title: "Tadasana Beginner", desc: "Finish all 3 Tadasana sets." },
      warrior1: { title: "Warrior I Beginner", desc: "Finish all 3 Warrior I sets." },
      consistency: { title: "Consistency Champion", desc: "Reach a 3-day practice streak." }
    },
    unlockedLabel: "Unlocked",
    lockedLabel: "Locked",
    recommendedHeading: "Recommended for You",
    recommendedPill: "Upcoming Routines",
    recMobilityTitle: "Daily Mobility",
    recMobilityDesc: "Gentle joint warm-ups to unlock stiffness and start the day feeling light.",
    recFlexTitle: "Flexibility Flow",
    recFlexDesc: "Slow stretching sequences to build comfortable range of motion over time.",
    recStressTitle: "Stress Relief",
    recStressDesc: "Calming restorative holds paired with unhurried breathing guidance.",
    weeklyPlanHeading: "Weekly Practice Plan",
    weeklyPlanPill: "Mon – Sun",
    dayNames: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    calNoData: "Planned",
    calSetsDone: (n) => `${n} set${n === 1 ? "" : "s"}`,
    planStatusLocked: "Locked",
    planStatusDone: "Completed",
    libUnlocked: "Available",
    libLocked: "Unlocks after Tadasana",
    libPracticeBtn: "Practice Now",
    notifHeading: "Notifications",
    notifEmpty: "No new notifications.",
    notifWarriorUnlocked: "Warrior I (Virabhadrasana I) is unlocked and ready to practice.",
    notifSessionDone: "Today's guided yoga session is complete!",
    notifTaVoiceFallback: "Tamil voice is unavailable on this browser; text remains in Tamil.",
    profileHeading: "Your Profile",
    profileSetsToday: (n) => `${n} set${n === 1 ? "" : "s"} completed today`,
    profileGoProgress: "View Progress & Stats",
    profileGoSettings: "Open Settings"
  },
  ta: {
    sidebarSubtext: "AI யோகா பயிற்சியாளர்",
    nav: {
      dashboard: "முகப்பு",
      practice: "யோகா பயிற்சி",
      seniors: "முதியோருக்கான மென்மையான யோகா",
      progress: "முன்னேற்றம்",
      plan: "என் திட்டம்",
      library: "யோகா நூலகம்",
      settings: "அமைப்புகள்"
    },
    demoTitle: "டெமோ பயிற்சி தயார்",
    demoDesc: `${PRACTICE_CONFIG.asanas.length} ஆசனங்கள் · தலா ${PRACTICE_CONFIG.defaultTotalSets} செட் · ${DEMO_SET_DURATION_SECONDS} விநாடி`,
    welcomePill: "AI யோகா மற்றும் நலவாழ்வு",
    welcomeHeading: "மீண்டும் வருக!",
    welcomeSubtitle: "ஆரோக்கியமான, வலிமையான மற்றும் சமநிலையான வாழ்க்கைக்கான உங்கள் பயணம் இங்கே தொடங்குகிறது.",
    featTracking: "நேரடி AI நிலைக் கண்காணிப்பு",
    featVoice: "AI குரல் பயிற்சியாளர்",
    featBilingual: "ஆங்கிலம் மற்றும் தமிழ் ஆதரவு",
    featFeedback: "உடனடி வழிகாட்டுதலுடன் கூடிய பயிற்சி",
    heroStartBtn: "பயிற்சியைத் தொடங்குங்கள்",
    kpiLabelTime: "மொத்த பயிற்சி நேரம்",
    kpiSubTime: "வழிகாட்டப்பட்ட பயிற்சி",
    kpiLabelAsanas: "முடிந்த ஆசனங்கள்",
    kpiSubAsanas: "இன்றைய ஆசன வரிசை",
    kpiLabelSets: "முடிந்த செட்கள்",
    kpiSubSets: `ஒரு ஆசனத்திற்கு ${PRACTICE_CONFIG.defaultTotalSets} செட்கள்`,
    progressHeading: "உங்கள் முன்னேற்றம்",
    viewAll: "அனைத்தையும் காண்க",
    progConsistency: "தொடர்ச்சி",
    progStreak: "தொடர் நாட்கள்",
    progSessions: "முடிந்த அமர்வுகள்",
    progWeeklyLabel: "வாராந்திர பயிற்சி (விநாடிகள்)",
    daysUnit: (n) => `${n} நாட்கள்`,
    achievementsHeading: "சாதனைகள்",
    achievements: {
      first: { title: "முதல் பயிற்சி", desc: "உங்கள் முதல் செட்டை முடிக்கவும்." },
      tadasana: { title: "தாடாசன ஆரம்பநிலையாளர்", desc: "3 தாடாசன செட்களையும் முடிக்கவும்." },
      warrior1: { title: "வீரபத்ராசன ஆரம்பநிலையாளர்", desc: "3 வீரபத்ராசன செட்களையும் முடிக்கவும்." },
      consistency: { title: "தொடர்ச்சிச் சாதனையாளர்", desc: "தொடர்ந்து 3 நாட்கள் பயிற்சி செய்யவும்." }
    },
    unlockedLabel: "திறக்கப்பட்டது",
    lockedLabel: "பூட்டப்பட்டுள்ளது",
    recommendedHeading: "உங்களுக்கான பரிந்துரைகள்",
    recommendedPill: "வரவிருக்கும் பயிற்சிகள்",
    recMobilityTitle: "தினசரி அசைவுப் பயிற்சி",
    recMobilityDesc: "உடல் விறைப்பைக் குறைக்க மென்மையான மூட்டுப் பயிற்சிகள்.",
    recFlexTitle: "நெகிழ்வுத்தன்மை ஓட்டம்",
    recFlexDesc: "படிப்படியாக உடல் நெகிழ்வுத்தன்மையை மேம்படுத்தும் நீட்சிப் பயிற்சிகள்.",
    recStressTitle: "மன அழுத்த நிவாரணம்",
    recStressDesc: "அமைதியான மூச்சுப் பயிற்சியுடன் கூடிய ஓய்வளிக்கும் நிலைகள்.",
    weeklyPlanHeading: "வாராந்திர பயிற்சித் திட்டம்",
    weeklyPlanPill: "திங்கள் – ஞாயிறு",
    dayNames: ["திங்", "செவ்", "புதன்", "வியா", "வெள்", "சனி", "ஞாயி"],
    calNoData: "திட்டமிடப்பட்டது",
    calSetsDone: (n) => `${n} செட்`,
    planStatusLocked: "பூட்டப்பட்டுள்ளது",
    planStatusDone: "முடிந்தது",
    libUnlocked: "கிடைக்கிறது",
    libLocked: "தாடாசனத்திற்குப் பிறகு திறக்கும்",
    libPracticeBtn: "இப்போது பயிற்சி செய்",
    notifHeading: "அறிவிப்புகள்",
    notifEmpty: "புதிய அறிவிப்புகள் இல்லை.",
    notifWarriorUnlocked: "வீரபத்ராசனம் I திறக்கப்பட்டு பயிற்சிக்குத் தயாராக உள்ளது.",
    notifSessionDone: "இன்றைய யோகா பயிற்சி முழுமையாக முடிந்துவிட்டது!",
    notifTaVoiceFallback: "இந்த உலாவியில் தமிழ் குரல் இல்லை; திரை உரை தமிழிலேயே இருக்கும்.",
    profileHeading: "உங்கள் சுயவிவரம்",
    profileSetsToday: (n) => `இன்று ${n} செட்கள் முடிந்தன`,
    profileGoProgress: "முன்னேற்றத்தைக் காண்க",
    profileGoSettings: "அமைப்புகளைத் திறக்கவும்"
  }
};

function dText() {
  return DASHBOARD_I18N[currentLanguage] || DASHBOARD_I18N.en;
}

function recordDailyCompletion(addSeconds = 0, addSession = false) {
  const key = getLocalDateKey();
  if (!practiceState.dailyHistory || typeof practiceState.dailyHistory !== "object") {
    practiceState.dailyHistory = {};
  }
  const existing = practiceState.dailyHistory[key] || { seconds: 0, sets: 0, sessions: 0 };
  if (addSeconds > 0) {
    existing.seconds += Math.floor(addSeconds);
    existing.sets += 1;
  }
  if (addSession) {
    existing.sessions += 1;
    practiceState.totalCompletedSessions = (practiceState.totalCompletedSessions || 0) + 1;
  }
  practiceState.dailyHistory[key] = existing;
}

function getWeekDays(referenceDate = new Date()) {
  const ref = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  const jsDay = ref.getDay(); // 0=Sun..6=Sat
  const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
  const monday = new Date(ref);
  monday.setDate(ref.getDate() + diffToMonday);

  const todayKey = getLocalDateKey(ref);
  const days = [];
  for (let i = 0; i < 7; i++) {
    const dt = new Date(monday);
    dt.setDate(monday.getDate() + i);
    const key = getLocalDateKey(dt);
    days.push({
      key,
      dayIndex: i,
      dateNum: dt.getDate(),
      isToday: key === todayKey
    });
  }
  return days;
}

function computeProgressMetrics(dailyHistory = {}, totalCompletedSessions = 0, referenceDate = new Date()) {
  const weekDays = getWeekDays(referenceDate);
  let activeDaysThisWeek = 0;
  const weekData = weekDays.map((d) => {
    const entry = dailyHistory[d.key] || { seconds: 0, sets: 0, sessions: 0 };
    const isActive = entry.seconds > 0 || entry.sets > 0;
    if (isActive) activeDaysThisWeek += 1;
    return {
      ...d,
      seconds: Math.max(0, Math.floor(Number(entry.seconds) || 0)),
      sets: Math.max(0, Math.floor(Number(entry.sets) || 0)),
      sessions: Math.max(0, Math.floor(Number(entry.sessions) || 0)),
      isActive
    };
  });

  const consistencyPct = Math.round((activeDaysThisWeek / 7) * 100);

  // Streak: consecutive days with real activity ending today (or yesterday if today not practiced yet).
  let streakDays = 0;
  const cursor = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  const todayEntry = dailyHistory[getLocalDateKey(cursor)];
  const todayActive = todayEntry && (todayEntry.seconds > 0 || todayEntry.sets > 0);
  if (!todayActive) {
    cursor.setDate(cursor.getDate() - 1);
  }
  for (let i = 0; i < 365; i++) {
    const key = getLocalDateKey(cursor);
    const entry = dailyHistory[key];
    if (entry && (entry.seconds > 0 || entry.sets > 0)) {
      streakDays += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return {
    consistencyPct,
    streakDays,
    totalSessions: Math.max(0, Math.floor(Number(totalCompletedSessions) || 0)),
    activeDaysThisWeek,
    weekData
  };
}

function computeAchievements(completedSets, streakDays) {
  const tDone = Math.max(0, Math.floor(Number(completedSets?.tadasana) || 0));
  const wDone = Math.max(0, Math.floor(Number(completedSets?.warrior1) || 0));
  const tMax = getAsanaById("tadasana").totalSets;
  const wMax = getAsanaById("warrior1").totalSets;
  return [
    { id: "first", icon: "🌱", unlocked: tDone + wDone >= 1 },
    { id: "tadasana", icon: "⛰️", unlocked: tDone >= tMax },
    { id: "warrior1", icon: "⚔️", unlocked: wDone >= wMax },
    { id: "consistency", icon: "🔥", unlocked: streakDays >= 3 }
  ];
}

function setSidebarOpen(isOpen) {
  if (!sidebar) return;
  sidebar.classList.toggle("is-open", Boolean(isOpen));
  if (sidebarBackdrop) sidebarBackdrop.hidden = !isOpen;
}

function closeAllTopbarMenus() {
  if (notifMenu) notifMenu.hidden = true;
  if (notifButton) notifButton.setAttribute("aria-expanded", "false");
  if (profileMenu) profileMenu.hidden = true;
  if (profileButton) profileButton.setAttribute("aria-expanded", "false");
}

function switchView(viewId) {
  const allowed = ["dashboard", "practice", "seniors", "progress", "plan", "library", "settings"];
  const target = allowed.includes(viewId) ? viewId : "dashboard";
  if (practiceState.currentView === "seniors" && target !== "seniors") {
    if (typeof closeSeniorTrainerMode === "function") {
      closeSeniorTrainerMode();
    } else if (typeof stopSeniorSession === "function") {
      stopSeniorSession("left_view");
    }
  }
  practiceState.currentView = target;

  for (const viewEl of appViews) {
    const match = viewEl.id === `view-${target}`;
    viewEl.hidden = !match;
    viewEl.classList.toggle("is-active", match);
  }
  for (const btn of navItems) {
    btn.classList.toggle("is-active", btn.dataset.view === target);
  }
  if (topbarTitle) {
    topbarTitle.textContent = dText().nav[target] || dText().nav.dashboard;
  }

  closeAllTopbarMenus();
  setSidebarOpen(false);

  if (target === "practice") {
    requestAnimationFrame(syncCameraLayout);
  }
  if (typeof window.scrollTo === "function") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function renderWeeklyChart(container, weekData, dayNames) {
  if (!container) return;
  const maxSec = Math.max(1, ...weekData.map((d) => d.seconds));
  container.innerHTML = weekData
    .map((d) => {
      const pct = d.seconds > 0 ? Math.max(10, Math.round((d.seconds / maxSec) * 100)) : 4;
      const cls = `chart-col${d.isToday ? " is-today" : ""}${d.seconds === 0 ? " is-empty" : ""}`;
      return (
        `<div class="${cls}" title="${dayNames[d.dayIndex]}: ${d.seconds}s">` +
          `<span class="chart-val">${d.seconds > 0 ? `${d.seconds}s` : "0s"}</span>` +
          `<div class="chart-bar-track"><div class="chart-bar-fill" style="height:${pct}%"></div></div>` +
          `<span class="chart-day">${dayNames[d.dayIndex]}</span>` +
        `</div>`
      );
    })
    .join("");
}

function renderAchievementsGrid(container, achievements, d) {
  if (!container) return;
  container.innerHTML = achievements
    .map((a) => {
      const copy = d.achievements[a.id];
      const statusText = a.unlocked ? d.unlockedLabel : d.lockedLabel;
      return (
        `<article class="badge-card ${a.unlocked ? "is-unlocked" : "is-locked"}">` +
          `<span class="badge-icon" aria-hidden="true">${a.icon}</span>` +
          `<div class="badge-copy">` +
            `<strong>${copy.title}</strong>` +
            `<span>${copy.desc}</span>` +
            `<small class="badge-state">${statusText}</small>` +
          `</div>` +
        `</article>`
      );
    })
    .join("");
}

function renderWeeklyCalendar(container, weekData, d) {
  if (!container) return;
  container.innerHTML = weekData
    .map((day) => {
      const stateCls =
        day.sessions > 0 ? "is-done" : day.sets > 0 ? "is-partial" : "";
      const label = day.sets > 0 ? d.calSetsDone(day.sets) : d.calNoData;
      return (
        `<div class="cal-day ${day.isToday ? "is-today" : ""} ${stateCls}">` +
          `<span class="cal-day-name">${d.dayNames[day.dayIndex]}</span>` +
          `<strong class="cal-day-num">${day.dateNum}</strong>` +
          `<span class="cal-day-dot" aria-hidden="true"></span>` +
          `<small class="cal-day-meta">${label}</small>` +
        `</div>`
      );
    })
    .join("");
}

function renderNotificationsAndProfile(d, tDone, wDone) {
  const notices = [];
  if (practiceState.sessionCompleted) {
    notices.push(d.notifSessionDone);
  } else if (isAsanaUnlocked("warrior1") && wDone === 0) {
    notices.push(d.notifWarriorUnlocked);
  }
  if (currentLanguage !== "en" && voiceSupported && voiceState.enabled) {
    const voices = getAvailableVoices();
    const chosen = selectVoiceForLanguage(voices, currentLanguage);
    if (voices.length > 0 && !chosen.isPreferred) {
      notices.push(d.notifTaVoiceFallback);
    }
  }
  if (notifDot) notifDot.hidden = notices.length === 0;
  if (notifList) {
    notifList.innerHTML =
      notices.length > 0
        ? notices.map((msg) => `<li>${msg}</li>`).join("")
        : `<li>${d.notifEmpty}</li>`;
  }
  if (profileMenuStats) {
    const todayEntry = practiceState.dailyHistory?.[getLocalDateKey()];
    const setsToday = todayEntry ? todayEntry.sets : tDone + wDone;
    profileMenuStats.textContent = d.profileSetsToday(setsToday);
  }
}

function renderWellnessDashboard() {
  const d = dText();
  const tadasana = getAsanaById("tadasana");
  const warrior1 = getAsanaById("warrior1");
  const tDone = practiceState.completedSets.tadasana;
  const wDone = practiceState.completedSets.warrior1;
  const asanasDone = (tDone >= tadasana.totalSets ? 1 : 0) + (wDone >= warrior1.totalSets ? 1 : 0);
  const totalSetsDone = tDone + wDone;
  const totalSetsTarget = tadasana.totalSets + warrior1.totalSets;

  if (kpiTotalTime) kpiTotalTime.textContent = formatSessionTime(practiceState.totalPracticeSeconds * 1000);
  if (kpiAsanasDone) kpiAsanasDone.textContent = `${asanasDone} / ${PRACTICE_CONFIG.asanas.length}`;
  if (kpiSetsDone) kpiSetsDone.textContent = `${totalSetsDone} / ${totalSetsTarget}`;

  const metrics = computeProgressMetrics(
    practiceState.dailyHistory,
    practiceState.totalCompletedSessions
  );
  const streakLabel = d.daysUnit(metrics.streakDays);

  if (progConsistencyVal) progConsistencyVal.textContent = `${metrics.consistencyPct}%`;
  if (progStreakVal) progStreakVal.textContent = streakLabel;
  if (progSessionsVal) progSessionsVal.textContent = String(metrics.totalSessions);
  if (pvConsistencyVal) pvConsistencyVal.textContent = `${metrics.consistencyPct}%`;
  if (pvStreakVal) pvStreakVal.textContent = streakLabel;
  if (pvSessionsVal) pvSessionsVal.textContent = String(metrics.totalSessions);

  renderWeeklyChart(dashWeeklyChart, metrics.weekData, d.dayNames);
  renderWeeklyChart(pvWeeklyChart, metrics.weekData, d.dayNames);

  const achievements = computeAchievements(practiceState.completedSets, metrics.streakDays);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  if (achievementsCountBadge) {
    achievementsCountBadge.textContent = `${unlockedCount} / ${achievements.length}`;
  }
  renderAchievementsGrid(dashAchievementsGrid, achievements, d);
  renderAchievementsGrid(pvAchievementsGrid, achievements, d);

  renderWeeklyCalendar(dashWeeklyCalendar, metrics.weekData, d);
  renderWeeklyCalendar(pvWeeklyCalendar, metrics.weekData, d);

  // Plan & Library dynamic lock/completion states
  if (planStatusTadasana) {
    planStatusTadasana.textContent =
      tDone >= tadasana.totalSets ? d.planStatusDone : `${tDone} / ${tadasana.totalSets}`;
  }
  const wUnlocked = isAsanaUnlocked("warrior1");
  if (planStatusWarrior1) {
    planStatusWarrior1.textContent = !wUnlocked
      ? d.planStatusLocked
      : wDone >= warrior1.totalSets
        ? d.planStatusDone
        : `${wDone} / ${warrior1.totalSets}`;
  }
  if (libWarrior1Badge) {
    libWarrior1Badge.textContent = wUnlocked ? d.libUnlocked : d.libLocked;
    libWarrior1Badge.className = `asana-status-badge ${wUnlocked ? "status-ready" : "status-locked"}`;
  }
  if (libWarrior1Btn) {
    libWarrior1Btn.disabled = !wUnlocked;
    libWarrior1Btn.textContent = wUnlocked ? d.libPracticeBtn : d.lockedLabel;
  }

  renderNotificationsAndProfile(d, tDone, wDone);
}

function applyDashboardLanguage() {
  const d = dText();
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  setText("sidebarSubtext", d.sidebarSubtext);
  setText("navLabelDashboard", d.nav.dashboard);
  setText("navLabelPractice", d.nav.practice);
  setText("navLabelSeniors", d.nav.seniors);
  setText("navLabelProgress", d.nav.progress);
  setText("navLabelPlan", d.nav.plan);
  setText("navLabelLibrary", d.nav.library);
  setText("navLabelSettings", d.nav.settings);
  setText("sidebarDemoTitle", d.demoTitle);
  setText("sidebarDemoDesc", d.demoDesc);
  if (topbarTitle) {
    topbarTitle.textContent = d.nav[practiceState.currentView] || d.nav.dashboard;
  }

  setText("welcomePill", d.welcomePill);
  setText("welcomeHeading", d.welcomeHeading);
  setText("welcomeSubtitle", d.welcomeSubtitle);
  setText("featTracking", d.featTracking);
  setText("featVoice", d.featVoice);
  setText("featBilingual", d.featBilingual);
  setText("featFeedback", d.featFeedback);
  setText("heroStartBtnText", d.heroStartBtn);

  setText("kpiLabelTime", d.kpiLabelTime);
  setText("kpiSubTime", d.kpiSubTime);
  setText("kpiLabelAsanas", d.kpiLabelAsanas);
  setText("kpiSubAsanas", d.kpiSubAsanas);
  setText("kpiLabelSets", d.kpiLabelSets);
  setText("kpiSubSets", d.kpiSubSets);

  setText("dashProgressHeading", d.progressHeading);
  setText("dashProgressMore", d.viewAll);
  setText("progLabelConsistency", d.progConsistency);
  setText("progLabelStreak", d.progStreak);
  setText("progLabelSessions", d.progSessions);
  setText("progWeeklyLabel", d.progWeeklyLabel);
  setText("dashAchievementsHeading", d.achievementsHeading);

  setText("recommendedHeading", d.recommendedHeading);
  setText("recommendedPill", d.recommendedPill);
  setText("recMobilityTitle", d.recMobilityTitle);
  setText("recMobilityDesc", d.recMobilityDesc);
  setText("recFlexTitle", d.recFlexTitle);
  setText("recFlexDesc", d.recFlexDesc);
  setText("recStressTitle", d.recStressTitle);
  setText("recStressDesc", d.recStressDesc);

  setText("weeklyPlanHeading", d.weeklyPlanHeading);
  setText("weeklyPlanPill", d.weeklyPlanPill);

  setText("notifMenuHeading", d.notifHeading);
  setText("profileMenuHeading", d.profileHeading);
  setText("profileGoProgress", d.profileGoProgress);
  setText("profileGoSettings", d.profileGoSettings);
}

function initWellnessDashboardEvents() {
  for (const btn of navItems) {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  }
  document.querySelectorAll("[data-goto-view]").forEach((el) => {
    el.addEventListener("click", () => switchView(el.dataset.gotoView));
  });
  document.querySelectorAll('[data-action="start-tadasana"]').forEach((el) => {
    el.addEventListener("click", () => startGuidedAsana("tadasana"));
  });
  document.querySelectorAll('[data-action="start-warrior1"]').forEach((el) => {
    el.addEventListener("click", () => {
      if (isAsanaUnlocked("warrior1")) startGuidedAsana("warrior1");
    });
  });

  if (heroStartBtn) {
    heroStartBtn.addEventListener("click", () => {
      if (practiceState.phase === "paused" && practiceState.activeAsanaId) {
        switchView("practice");
        resumeGuidedSet();
      } else if (practiceState.phase !== "idle" && practiceState.activeAsanaId) {
        switchView("practice");
      } else if (isAsanaUnlocked("warrior1") && practiceState.completedSets.tadasana >= getAsanaById("tadasana").totalSets && practiceState.completedSets.warrior1 < getAsanaById("warrior1").totalSets) {
        startGuidedAsana("warrior1");
      } else {
        startGuidedAsana("tadasana");
      }
    });
  }

  // Clicking anywhere on an unlocked pose card (outside its button) opens that practice flow.
  for (const asana of PRACTICE_CONFIG.asanas) {
    const card = document.getElementById(`card-${asana.id}`);
    if (!card) continue;
    card.addEventListener("click", (event) => {
      if (event.target.closest("button")) return;
      if (isAsanaUnlocked(asana.id)) startGuidedAsana(asana.id);
    });
  }

  if (sidebarToggle) {
    sidebarToggle.addEventListener("click", () => setSidebarOpen(true));
  }
  if (sidebarCloseBtn) {
    sidebarCloseBtn.addEventListener("click", () => setSidebarOpen(false));
  }
  if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener("click", () => setSidebarOpen(false));
  }

  if (notifButton && notifMenu) {
    notifButton.addEventListener("click", (event) => {
      event.stopPropagation();
      const willOpen = notifMenu.hidden;
      closeAllTopbarMenus();
      notifMenu.hidden = !willOpen;
      notifButton.setAttribute("aria-expanded", String(willOpen));
    });
  }
  if (profileButton && profileMenu) {
    profileButton.addEventListener("click", (event) => {
      event.stopPropagation();
      const willOpen = profileMenu.hidden;
      closeAllTopbarMenus();
      profileMenu.hidden = !willOpen;
      profileButton.setAttribute("aria-expanded", String(willOpen));
    });
  }

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".dropdown-wrap")) {
      closeAllTopbarMenus();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !sessionState.isTrainerMode) {
      closeAllTopbarMenus();
      setSidebarOpen(false);
    }
  });
}

/* ---------- Milestone 7.1: Gentle Yoga for Seniors (No Webcam / No Timers) ---------- */

const SENIOR_MODE_STORAGE_KEY = "yogabuddy_senior_mode_v1";
const SENIOR_ALLOWED_MODES = ["chair", "standing", "both"];
let seniorPreferredMode = "both";

const SENIOR_I18N = {
  en: {
    promoPill: "ELDERLY-FRIENDLY MODE",
    promoTitle: "Gentle Yoga for Seniors",
    promoDesc: "Gentle, guided yoga sessions designed to support comfortable movement, flexibility, mobility, and balance.",
    promoBtn: "Explore Senior Yoga",
    backBtn: "Back to Dashboard",
    phaseTag: "Camera starts only on Start Session",
    heroPill: "COMFORT-FIRST WELLNESS",
    heroHeading: "Gentle Yoga for Seniors",
    heroDesc: "Welcome to a calm, unhurried space created for comfortable movement, gentle flexibility, joint mobility, and steady balance. Move at your own pace and choose the support that feels best for you.",
    heroReassure: "Enjoy gentle, guided yoga sessions with supportive instructions. Move comfortably at your own pace and let your trainer guide you through each exercise.",
    startTrainerModeBtn: "Start Trainer Mode",
    trainerModeBackBtn: "Back to Gentle Yoga for Seniors",
    modesHeading: "Choose Your Comfortable Practice Mode",
    modesLead: "Select the option that feels safest and most enjoyable for your body today.",
    chairBadge: "SEATED SUPPORT",
    chairTitle: "Chair-Based Yoga",
    chairDesc: "Gentle exercises performed while seated on a stable, sturdy chair without wheels. Ideal for comfortable stretching, breathing, and upper-body mobility with full support.",
    chairBtnSelect: "Select Chair-Based Yoga",
    chairBtnSelected: "Chair-Based Yoga Selected",
    standingBadge: "STEADY BALANCE",
    standingTitle: "Supported Standing Yoga",
    standingDesc: "Gentle standing movements performed beside a stable chair, counter, or wall for extra balance support. Designed for comfortable posture, leg strength, and calm confidence.",
    standingBtnSelect: "Select Supported Standing Yoga",
    standingBtnSelected: "Supported Standing Selected",
    selectedPill: "Selected",
    bothTitle: "Would you like to explore both options?",
    bothDesc: "Switch comfortably between Chair-Based and Supported Standing yoga whenever you wish.",
    bothBtn: "Explore Both Modes",
    bothBtnSelected: "Exploring Both Modes",
    prefsHeading: "Your Comfort Preferences",
    prefsLead: "Adjust your preferred practice mode and language at any time.",
    prefModeLabel: "Preferred Practice Mode",
    prefModeHelp: "Choose Chair-Based, Supported Standing, or Both.",
    optChair: "Chair-Based Yoga",
    optStanding: "Supported Standing Yoga",
    optBoth: "Both Modes",
    prefLangLabel: "Language",
    prefLangHelp: "Changes all text and voice guidance across YogaBuddy AI immediately.",
    selectionTitle: {
      chair: "Your Current Choice: Chair-Based Yoga",
      standing: "Your Current Choice: Supported Standing Yoga",
      both: "Your Current Choice: Both Modes"
    },
    selectionDesc: {
      chair: "Ready to begin! Click Start Seated Arm Raise or Start Session below. Your camera turns on only when you start.",
      standing: "Ready to begin! Click Start Supported Heel Raise or Start Session below. Your camera turns on only when you start.",
      both: "Ready to begin! Choose either Seated Arm Raise or Supported Heel Raise below. Your camera turns on only when you click Start Session."
    },
    safetyHeading: "Comfort, Respect & Safety First",
    safetyItems: [
      "Everyone's body is different — always adapt movements to your own comfort level and physical ability.",
      "Take your time, pause whenever needed, and stop gently if any movement causes discomfort, pain, or dizziness.",
      "Use a sturdy, non-rolling chair or solid support on a flat surface when practicing.",
      "YogaBuddy AI is a gentle wellness companion and does not provide medical supervision or medical advice. Please consult a qualified healthcare professional if you have health concerns."
    ]
  },
  ta: {
    promoPill: "முதியோருக்கு ஏற்ற பிரிவு",
    promoTitle: "முதியோருக்கான மென்மையான யோகா",
    promoDesc: "வசதியான அசைவு, நெகிழ்வுத்தன்மை, மூட்டு இயக்கம் மற்றும் சமநிலைக்கு உதவும் மென்மையான வழிகாட்டப்பட்ட யோகா அமர்வுகள்.",
    promoBtn: "முதியோர் யோகாவைப் பார்க்கவும்",
    backBtn: "முகப்புக்குத் திரும்புக",
    phaseTag: "தொடங்கு பொத்தானை அழுத்தும்போது மட்டுமே கேமரா இயங்கும்",
    heroPill: "வசதியே முதன்மை",
    heroHeading: "முதியோருக்கான மென்மையான யோகா",
    heroDesc: "வசதியான அசைவு, மென்மையான நெகிழ்வுத்தன்மை, மூட்டு இயக்கம் மற்றும் நிலையான சமநிலைக்காக உருவாக்கப்பட்ட அமைதியான பகுதிக்கு வருக. உங்கள் வேகத்தில் நகர்ந்து, உங்களுக்குப் பொருத்தமான ஆதரவைத் தேர்ந்தெடுங்கள்.",
    heroReassure: "ஆதரவான வழிகாட்டுதலுடன் கூடிய மென்மையான யோகா பயிற்சிகளை அனுபவியுங்கள். உங்கள் வேகத்தில் வசதியாக அசைந்து, ஒவ்வொரு பயிற்சியிலும் உங்கள் பயிற்சியாளர் உங்களை வழிநடத்தட்டும்.",
    startTrainerModeBtn: "பயிற்சியாளர் பயன்முறையைத் தொடங்கு",
    trainerModeBackBtn: "முதியோர் யோகா பக்கத்திற்குத் திரும்புக",
    modesHeading: "உங்களுக்கு வசதியான பயிற்சி முறையைத் தேர்ந்தெடுக்கவும்",
    modesLead: "இன்று உங்கள் உடலுக்குப் பாதுகாப்பாகவும் மகிழ்ச்சியாகவும் உணரும் விருப்பத்தைத் தேர்ந்தெடுக்கவும்.",
    chairBadge: "அமர்ந்த நிலை ஆதரவு",
    chairTitle: "நாற்காலி யோகா",
    chairDesc: "சக்கரங்கள் இல்லாத உறுதியான நாற்காலியில் அமர்ந்து செய்யும் மென்மையான பயிற்சிகள். முழு ஆதரவுடன் நீட்சி, சுவாசம் மற்றும் மேல் உடல் இயக்கத்திற்கு ஏற்றது.",
    chairBtnSelect: "நாற்காலி யோகாவைத் தேர்ந்தெடு",
    chairBtnSelected: "நாற்காலி யோகா தேர்ந்தெடுக்கப்பட்டது",
    standingBadge: "நிலையான சமநிலை",
    standingTitle: "ஆதரவுடன் நிற்கும் யோகா",
    standingDesc: "கூடுதல் சமநிலை ஆதரவுக்காக உறுதியான நாற்காலி, மேசை அல்லது சுவருக்கு அருகில் நின்று செய்யும் மென்மையான அசைவுகள். வசதியான தோரணை மற்றும் நம்பிக்கைக்கு ஏற்றது.",
    standingBtnSelect: "ஆதரவுடன் நிற்கும் யோகாவைத் தேர்ந்தெடு",
    standingBtnSelected: "ஆதரவுடன் நிற்கும் யோகா தேர்ந்தெடுக்கப்பட்டது",
    selectedPill: "தேர்ந்தெடுக்கப்பட்டது",
    bothTitle: "இரண்டு முறைகளையும் ஆராய விரும்புகிறீர்களா?",
    bothDesc: "நீங்கள் விரும்பும்போது நாற்காலி யோகா மற்றும் ஆதரவுடன் நிற்கும் யோகா ஆகியவற்றிற்கு இடையே வசதியாக மாறலாம்.",
    bothBtn: "இரண்டு முறைகளையும் பார்",
    bothBtnSelected: "இரண்டு முறைகளும் தேர்ந்தெடுக்கப்பட்டன",
    prefsHeading: "உங்கள் வசதி விருப்பங்கள்",
    prefsLead: "உங்களுக்கு விருப்பமான பயிற்சி முறை மற்றும் மொழியை எப்போது வேண்டுமானாலும் மாற்றலாம்.",
    prefModeLabel: "விருப்பமான பயிற்சி முறை",
    prefModeHelp: "நாற்காலி யோகா, ஆதரவுடன் நிற்கும் யோகா அல்லது இரண்டும் என்பதைத் தேர்ந்தெடுக்கவும்.",
    optChair: "நாற்காலி யோகா",
    optStanding: "ஆதரவுடன் நிற்கும் யோகா",
    optBoth: "இரண்டு முறைகளும்",
    prefLangLabel: "மொழி",
    prefLangHelp: "YogaBuddy AI முழுவதும் உரை மற்றும் குரல் வழிகாட்டுதலை உடனே மாற்றுகிறது.",
    selectionTitle: {
      chair: "உங்கள் தற்போதைய தேர்வு: நாற்காலி யோகா",
      standing: "உங்கள் தற்போதைய தேர்வு: ஆதரவுடன் நிற்கும் யோகா",
      both: "உங்கள் தற்போதைய தேர்வு: இரண்டு முறைகளும்"
    },
    selectionDesc: {
      chair: "தொடங்கத் தயார்! கீழே உள்ள நாற்காலி கை உயர்த்தலைத் தொடங்கு பொத்தானை அழுத்தவும். அப்போதுதான் கேமரா இயங்கும்.",
      standing: "தொடங்கத் தயார்! கீழே உள்ள ஆதரவுடன் குதிகால் உயர்த்தலைத் தொடங்கு பொத்தானை அழுத்தவும். அப்போதுதான் கேமரா இயங்கும்.",
      both: "தொடங்கத் தயார்! நாற்காலி கை உயர்த்தல் அல்லது ஆதரவுடன் குதிகால் உயர்த்தலைத் தேர்ந்தெடுக்கவும். தொடங்கு பொத்தானை அழுத்தும்போதுதான் கேமரா இயங்கும்."
    },
    safetyHeading: "வசதி, மரியாதை & பாதுகாப்பே முதன்மை",
    safetyItems: [
      "ஒவ்வொருவரின் உடலும் வேறுபட்டது — எப்போதும் உங்கள் வசதி மற்றும் உடல் திறனுக்கு ஏற்ப அசைவுகளை மாற்றியமைத்துக் கொள்ளுங்கள்.",
      "நிதானமாகச் செய்யுங்கள், தேவைப்படும்போது இடைவெளி எடுத்துக்கொள்ளுங்கள்; அசௌகரியம், வலி அல்லது தலைசுற்றல் ஏற்பட்டால் மெதுவாக நிறுத்துங்கள்.",
      "பயிற்சியின்போது சமதளத்தில் உள்ள உறுதியான, சக்கரங்கள் இல்லாத நாற்காலி அல்லது திடமான ஆதரவைப் பயன்படுத்துங்கள்.",
      "YogaBuddy AI ஒரு மென்மையான நலவாழ்வுத் துணை மட்டுமே; இது மருத்துவக் கண்காணிப்போ மருத்துவ ஆலோசனையோ வழங்காது. உடல்நலக் கவலைகள் இருந்தால் தகுதியான மருத்துவரை அணுகவும்."
    ]
  }
};

function sText() {
  return SENIOR_I18N[currentLanguage] || SENIOR_I18N.en;
}

function loadSeniorPreference() {
  try {
    const saved = window.localStorage.getItem(SENIOR_MODE_STORAGE_KEY);
    if (SENIOR_ALLOWED_MODES.includes(saved)) {
      seniorPreferredMode = saved;
    }
  } catch (_) {}
}

function saveSeniorPreference(mode) {
  try {
    window.localStorage.setItem(SENIOR_MODE_STORAGE_KEY, mode);
  } catch (_) {}
}

function renderSeniorYogaView() {
  const s = sText();
  const isChairOnly = seniorPreferredMode === "chair";
  const isStandingOnly = seniorPreferredMode === "standing";
  const isBoth = seniorPreferredMode === "both";

  // Highlight ONLY the actively selected card; keep Both visually distinct on the Both bar
  // so toggling between Chair-Based and Supported Standing is always unmistakable.
  if (seniorCardChair) {
    seniorCardChair.classList.toggle("is-selected", isChairOnly);
    seniorCardChair.classList.toggle("is-included", isBoth);
  }
  if (seniorCardStanding) {
    seniorCardStanding.classList.toggle("is-selected", isStandingOnly);
    seniorCardStanding.classList.toggle("is-included", isBoth);
  }
  if (seniorChairCheck) {
    seniorChairCheck.hidden = !isChairOnly;
    seniorChairCheck.textContent = s.selectedPill;
  }
  if (seniorStandingCheck) {
    seniorStandingCheck.hidden = !isStandingOnly;
    seniorStandingCheck.textContent = s.selectedPill;
  }
  if (seniorSelectChairBtn) {
    seniorSelectChairBtn.setAttribute("aria-pressed", String(isChairOnly));
    seniorSelectChairBtn.textContent = isChairOnly ? s.chairBtnSelected : s.chairBtnSelect;
  }
  if (seniorSelectStandingBtn) {
    seniorSelectStandingBtn.setAttribute("aria-pressed", String(isStandingOnly));
    seniorSelectStandingBtn.textContent = isStandingOnly ? s.standingBtnSelected : s.standingBtnSelect;
  }
  if (seniorSelectBothBtn) {
    seniorSelectBothBtn.classList.toggle("is-selected", isBoth);
    seniorSelectBothBtn.setAttribute("aria-pressed", String(isBoth));
    seniorSelectBothBtn.textContent = isBoth ? s.bothBtnSelected : s.bothBtn;
  }
  if (seniorTmChairBtn) {
    const chairActive = seniorPreferredMode === "chair" || (seniorSessionState && seniorSessionState.exerciseId === "seated_arm_raise" && isBoth);
    seniorTmChairBtn.classList.toggle("is-active", chairActive);
    seniorTmChairBtn.setAttribute("aria-pressed", String(chairActive));
    seniorTmChairBtn.textContent = s.chairTitle;
  }
  if (seniorTmStandingBtn) {
    const standingActive = seniorPreferredMode === "standing" || (seniorSessionState && seniorSessionState.exerciseId === "supported_heel_raise" && isBoth);
    seniorTmStandingBtn.classList.toggle("is-active", standingActive);
    seniorTmStandingBtn.setAttribute("aria-pressed", String(standingActive));
    seniorTmStandingBtn.textContent = s.standingTitle;
  }
  if (seniorPrefModeSelect) seniorPrefModeSelect.value = seniorPreferredMode;
  if (seniorExerciseSelect) {
    if (isChairOnly) seniorExerciseSelect.value = "seated_arm_raise";
    else if (isStandingOnly) seniorExerciseSelect.value = "supported_heel_raise";
  }
  if (seniorLanguageSelect) seniorLanguageSelect.value = currentLanguage;
  if (seniorSelectionTitle) seniorSelectionTitle.textContent = s.selectionTitle[seniorPreferredMode];
  if (seniorSelectionDesc) seniorSelectionDesc.textContent = s.selectionDesc[seniorPreferredMode];
}

function setSeniorPracticeMode(mode, persist = true) {
  if (!SENIOR_ALLOWED_MODES.includes(mode)) return;
  seniorPreferredMode = mode;
  if (mode === "chair" && seniorExerciseSelect) {
    seniorExerciseSelect.value = "seated_arm_raise";
  } else if (mode === "standing" && seniorExerciseSelect) {
    seniorExerciseSelect.value = "supported_heel_raise";
  }
  if (persist) saveSeniorPreference(mode);
  renderSeniorYogaView();
}

function applySeniorLanguage() {
  const s = sText();
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  setText("seniorPromoPill", s.promoPill);
  setText("seniorPromoTitle", s.promoTitle);
  setText("seniorPromoDesc", s.promoDesc);
  setText("exploreSeniorYogaBtnText", s.promoBtn);
  setText("seniorBackBtnText", s.backBtn);
  setText("seniorPhaseTag", s.phaseTag);
  setText("seniorHeroPill", s.heroPill);
  setText("seniorHeroHeading", s.heroHeading);
  setText("seniorHeroDesc", s.heroDesc);
  setText("seniorHeroReassure", s.heroReassure);
  setText("seniorStartTrainerModeBtnText", s.startTrainerModeBtn);
  setText("seniorTrainerBackBtnText", s.trainerModeBackBtn);
  setText("seniorModesHeading", s.modesHeading);
  setText("seniorModesLead", s.modesLead);
  setText("seniorChairBadge", s.chairBadge);
  setText("seniorChairTitle", s.chairTitle);
  setText("seniorChairDesc", s.chairDesc);
  setText("seniorStandingBadge", s.standingBadge);
  setText("seniorStandingTitle", s.standingTitle);
  setText("seniorStandingDesc", s.standingDesc);
  setText("seniorBothTitle", s.bothTitle);
  setText("seniorBothDesc", s.bothDesc);
  setText("seniorPrefsHeading", s.prefsHeading);
  setText("seniorPrefsLead", s.prefsLead);
  setText("seniorPrefModeLabel", s.prefModeLabel);
  setText("seniorPrefModeHelp", s.prefModeHelp);
  setText("seniorOptChair", s.optChair);
  setText("seniorOptStanding", s.optStanding);
  setText("seniorOptBoth", s.optBoth);
  setText("seniorPrefLangLabel", s.prefLangLabel);
  setText("seniorPrefLangHelp", s.prefLangHelp);
  setText("seniorSafetyHeading", s.safetyHeading);
  s.safetyItems.forEach((item, idx) => {
    setText(`seniorSafetyItem${idx + 1}`, item);
  });
  renderSeniorYogaView();
  if (typeof applySeniorTrainerLanguage === "function") {
    applySeniorTrainerLanguage();
  }
}

let seniorYogaEventsBound = false;

function initSeniorYogaEvents() {
  if (seniorYogaEventsBound) return;
  seniorYogaEventsBound = true;

  if (seniorSelectChairBtn) {
    seniorSelectChairBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      setSeniorPracticeMode("chair", true);
    });
  }
  if (seniorSelectStandingBtn) {
    seniorSelectStandingBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      setSeniorPracticeMode("standing", true);
    });
  }
  if (seniorSelectBothBtn) {
    seniorSelectBothBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      setSeniorPracticeMode("both", true);
    });
  }
  if (seniorCardChair) {
    seniorCardChair.addEventListener("click", (event) => {
      if (event.target.closest("button")) return;
      setSeniorPracticeMode("chair", true);
    });
  }
  if (seniorCardStanding) {
    seniorCardStanding.addEventListener("click", (event) => {
      if (event.target.closest("button")) return;
      setSeniorPracticeMode("standing", true);
    });
  }
  if (seniorPrefModeSelect) {
    seniorPrefModeSelect.addEventListener("change", (event) => {
      setSeniorPracticeMode(event.target.value, true);
    });
  }
  if (seniorLanguageSelect) {
    seniorLanguageSelect.addEventListener("change", (event) => {
      applyLanguage(event.target.value, true);
    });
  }
  if (typeof initSeniorTrainerEvents === "function") {
    initSeniorTrainerEvents();
  }
}

/* ---------- Milestone 7.2: Camera-Based Elderly Yoga AI Trainer ---------- */

const SENIOR_TARGET_REPS_STORAGE_KEY = "yogabuddy_senior_target_reps_v1";

const SENIOR_EXERCISE_CONFIG = {
  minLandmarkVisibility: 0.5,
  voiceCooldownMs: 6000,
  voiceTransitionGapMs: 1200,
  defaultTargetReps: 5,
  allowedTargetReps: [3, 5, 8, 10, 12],
  armRaise: {
    // Wrist elevation relative to shoulder, normalized by shoulder width.
    // Positive = wrist above shoulder; negative = wrist below shoulder.
    loweredRatio: -0.58,
    raisingRatio: -0.40,
    raisedRatio: -0.10,
    releaseRatio: -0.18,
    maxArmDiffRatio: 0.28,
    maxShoulderTiltDeg: 12,
    minRaisedFrames: 2,
    minLoweredFrames: 2,
    maxTorsoLeanDeg: 18,
    maxStabilitySpread: 0.14,
    smoothingFrames: 4
  },
  heelRaise: {
    // Baseline-relative ankle/heel vertical lift normalized by hip-to-ankle span.
    minLiftRatio: 0.036,
    raisedHoldRatio: 0.024,
    loweredRatio: 0.014,
    minKneeAngleDeg: 155,
    maxShoulderTiltDeg: 12,
    minRaisedFrames: 2,
    minLoweredFrames: 2,
    maxTorsoLeanDeg: 16,
    maxStabilitySpread: 0.022,
    baselineFrames: 10,
    smoothingFrames: 4
  }
};

const SENIOR_TRAINER_I18N = {
  en: {
    startChairBtn: "Start Seated Arm Raise",
    startStandingBtn: "Start Supported Heel Raise",
    exSelectLabel: "Choose Exercise",
    exOptArm: "Chair-Based: Seated Arm Raise",
    exOptHeel: "Supported Standing: Supported Heel Raise",
    startSessionBtn: "Start Session",
    pauseBtn: "Pause Session",
    resumeBtn: "Resume Session",
    switchExBtn: "Switch Exercise",
    stopBtn: "Stop Session",
    timerLabel: "Session Time",
    camPlaceholderTitle: "Preparing gentle guidance camera",
    camPlaceholderSub: "Camera permission is requested only after you start.",
    camLoadingModel: "Loading gentle pose detection model…",
    camRequesting: "Requesting webcam permission…",
    camActive: "Camera active. Move slowly and comfortably.",
    camPaused: "Session paused. Take your time and resume when ready.",
    camStopped: "Session stopped. Camera turned off safely.",
    camDisconnected: "Camera disconnected. Check your webcam and try again.",
    camPermDenied: "Camera permission was denied. Please allow camera access in your browser settings to start.",
    camNotFound: "No camera was found on this device. Connect a webcam and try again.",
    camBusy: "Your camera appears to be in use by another app. Close it and try again.",
    camGenericError: (msg) => `Unable to start camera: ${msg}`,
    voiceNote: "Voice encouragement uses your selected language with gentle cooldowns.",
    confidenceNote: "Undetected or low-confidence landmarks are never marked as errors.",
    instructionsTitle: "How to do this exercise gently",
    miniSafetyTitle: "Safety Reminder",
    miniSafetyText: "This is not medical supervision. Stop immediately if you feel pain, dizziness, or breathlessness. Use a sturdy, non-rolling chair or solid nearby support. The camera cannot verify whether you are holding the chair, detect falls, or monitor vital signs.",
    statusGreen: "Correct",
    statusAmber: "Tracking Uncertain",
    statusRed: "Incorrect Posture",
    movementsLabel: (n, target) => `Reps: ${n} / ${target}`,
    targetRepsLabel: "Target Repetitions",
    progressLabel: "Exercise Progress",
    progressValue: (done, target, pct) => `${done} / ${target} (${pct}%)`,
    targetReachedMsg: (target) => `Wonderful! You reached your target of ${target} repetitions. Pause, rest, or stop anytime — you are always in control.`,
    qualityLabels: {
      tracking: "Tracking",
      direction: "Direction",
      completion: "Cycle",
      stability: "Stability"
    },
    qualityValues: {
      good: "Good",
      low: "Low",
      steady: "Steady",
      adjusting: "Adjusting",
      raising: "Raising",
      holding: "Holding",
      lowering: "Lowering",
      resting: "Resting",
      ready: "Ready",
      inProgress: "In progress",
      partial: "Partial",
      complete: "Complete",
      unknown: "—"
    },
    cues: {
      excellent: "Great movement! Your posture looks good.",
      raiseArms: "Raise your arms a little higher.",
      armsUnbalanced: "Keep both arms balanced.",
      lowerArmsSlowly: "Slowly lower your arms.",
      sitUpright: "Sit upright while performing the exercise.",
      unevenShoulders: "Keep your shoulders relaxed and level.",
      takeYourTime: "Take your time.",
      pauseMoment: "Let's pause for a moment.",
      wonderful: "Wonderful effort!",
      completedMove: "Excellent! One repetition completed.",
      partialMove: "Raise your arms a little higher to complete the repetition.",
      partialHeelMove: "Try lifting your heels higher to complete the repetition.",
      targetReached: (target) => `Wonderful effort! You completed your target of ${target} repetitions. Rest whenever you like.`,
      lowConfidence: "I can't clearly see your posture. Please adjust your camera.",
      leanAdjust: "Keep your upper body upright.",
      unstableStanding: "Maintain a stable standing position.",
      calibrateHeels: "Stand comfortably with both feet flat to calibrate your starting position.",
      raiseHeels: "Try lifting your heels higher.",
      lowerHeels: "Lower your heels slowly.",
      paused: "Let's pause for a moment. Resume whenever you feel ready.",
      sessionStarted: (title) => `Starting ${title}. Take your time and move comfortably.`,
      sessionStopped: "Session stopped. Wonderful effort today!"
    },
    phases: {
      waiting: "Waiting for landmarks…",
      checking: "Tracking gently…",
      armsResting: "Arms resting comfortably",
      armsLifting: "Gently raising arms",
      armsRaised: "Arms raised comfortably",
      calibrating: (done, total) => `Calibrating standing baseline (${done}/${total})…`,
      heelsDown: "Heels resting on the floor",
      heelsRaised: "Heels lifted gently",
      paused: "Paused — take a comfortable breath"
    },
    exercises: {
      seated_arm_raise: {
        modeBadge: "CHAIR-BASED YOGA",
        title: "Seated Arm Raise",
        instructions: [
          "Sit comfortably on a sturdy, non-rolling chair with both feet flat on the floor.",
          "Relax your shoulders and keep your upper body comfortably upright.",
          "Slowly raise one or both arms only as high as feels easy for you.",
          "Lower your arms gently back down at your own pace.",
          "Stop immediately if you feel any pain, dizziness, or breathlessness."
        ]
      },
      supported_heel_raise: {
        modeBadge: "SUPPORTED STANDING YOGA",
        title: "Supported Heel Raise",
        instructions: [
          "Stand comfortably beside a sturdy chair, counter, or wall for balance support.",
          "Rest a hand lightly on your support — note the camera cannot verify whether you are holding it.",
          "Slowly lift your heels slightly off the floor while keeping your knees softly straight.",
          "Gently lower your heels back to the floor with control.",
          "Stop immediately if you feel unsteady, dizzy, breathless, or in pain."
        ]
      }
    }
  },
  ta: {
    startChairBtn: "நாற்காலி கை உயர்த்தலைத் தொடங்கு",
    startStandingBtn: "ஆதரவுடன் குதிகால் உயர்த்தலைத் தொடங்கு",
    exSelectLabel: "பயிற்சியைத் தேர்ந்தெடுங்கள்",
    exOptArm: "நாற்காலி: அமர்ந்த கை உயர்த்தல்",
    exOptHeel: "ஆதரவுடன் நிற்கும்: குதிகால் உயர்த்தல்",
    startSessionBtn: "பயிற்சியைத் தொடங்கு",
    pauseBtn: "இடைநிறுத்து",
    resumeBtn: "மீண்டும் தொடங்கு",
    switchExBtn: "பயிற்சியை மாற்று",
    stopBtn: "பயிற்சியை நிறுத்து",
    timerLabel: "பயிற்சி நேரம்",
    camPlaceholderTitle: "மென்மையான வழிகாட்டல் கேமரா தயாராகிறது",
    camPlaceholderSub: "நீங்கள் தொடங்கிய பிறகே கேமரா அனுமதி கேட்கப்படும்.",
    camLoadingModel: "உடல் கண்காணிப்பு மாதிரி ஏற்றப்படுகிறது…",
    camRequesting: "கேமரா அனுமதி கோரப்படுகிறது…",
    camActive: "கேமரா இயங்குகிறது. மெதுவாகவும் வசதியாகவும் செய்யுங்கள்.",
    camPaused: "பயிற்சி இடைநிறுத்தப்பட்டது. தயாராக இருக்கும்போது மீண்டும் தொடங்குங்கள்.",
    camStopped: "பயிற்சி நிறுத்தப்பட்டது. கேமரா பாதுகாப்பாக அணைக்கப்பட்டது.",
    camDisconnected: "கேமரா துண்டிக்கப்பட்டது. கேமராவைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
    camPermDenied: "கேமரா அனுமதி மறுக்கப்பட்டது. தொடங்க உலாவி அமைப்புகளில் கேமரா அனுமதியை அளிக்கவும்.",
    camNotFound: "இந்தச் சாதனத்தில் கேமரா கிடைக்கவில்லை.",
    camBusy: "மற்றொரு செயலி கேமராவைப் பயன்படுத்துகிறது. அதை மூடி மீண்டும் முயற்சிக்கவும்.",
    camGenericError: (msg) => `கேமராவைத் தொடங்க முடியவில்லை: ${msg}`,
    voiceNote: "உங்கள் மொழியில் மென்மையான இடைவெளியுடன் குரல் ஊக்குவிப்பு வழங்கப்படும்.",
    confidenceNote: "தெரியாத அல்லது தெளிவற்ற புள்ளிகள் தவறாகக் கணக்கிடப்படாது.",
    instructionsTitle: "இந்தப் பயிற்சியை மென்மையாகச் செய்வது எப்படி",
    miniSafetyTitle: "பாதுகாப்பு நினைவூட்டல்",
    miniSafetyText: "இது மருத்துவக் கண்காணிப்பு அல்ல. வலி, தலைசுற்றல் அல்லது மூச்சுத்திணறல் ஏற்பட்டால் உடனே நிறுத்துங்கள். உறுதியான, சக்கரங்கள் இல்லாத நாற்காலி அல்லது திடமான ஆதரவைப் பயன்படுத்துங்கள். நீங்கள் நாற்காலியைப் பிடித்திருக்கிறீர்களா என்றோ, விழுவதையோ, உடல்நல அளவீடுகளையோ கேமரா கண்காணிக்க முடியாது.",
    statusGreen: "சரியானது",
    statusAmber: "கண்காணிப்பு தெளிவாக இல்லை",
    statusRed: "தவறான நிலை",
    movementsLabel: (n, target) => `எண்ணிக்கை: ${n} / ${target}`,
    targetRepsLabel: "இலக்கு எண்ணிக்கை",
    progressLabel: "பயிற்சி முன்னேற்றம்",
    progressValue: (done, target, pct) => `${done} / ${target} (${pct}%)`,
    targetReachedMsg: (target) => `அற்புதம்! நீங்கள் ${target} முறை இலக்கை அடைந்துவிட்டீர்கள். விரும்பியபோது ஓய்வெடுக்கலாம் அல்லது நிறுத்தலாம்.`,
    qualityLabels: {
      tracking: "கண்காணிப்பு",
      direction: "திசை",
      completion: "சுழற்சி",
      stability: "நிலைத்தன்மை"
    },
    qualityValues: {
      good: "நன்று",
      low: "குறைவு",
      steady: "நிலையானது",
      adjusting: "சரிசெய்கிறது",
      raising: "உயர்கிறது",
      holding: "நிறுத்தம்",
      lowering: "இறங்குகிறது",
      resting: "ஓய்வு",
      ready: "தயார்",
      inProgress: "நடைபெறுகிறது",
      partial: "பகுதி",
      complete: "முழுமை",
      unknown: "—"
    },
    cues: {
      excellent: "அருமையான அசைவு! உங்கள் நிலை சரியாக உள்ளது.",
      raiseArms: "உங்கள் கைகளைச் சிறிது உயரமாக உயர்த்துங்கள்.",
      armsUnbalanced: "இரண்டு கைகளையும் சமநிலையில் வைத்திருங்கள்.",
      lowerArmsSlowly: "உங்கள் கைகளை மெதுவாகக் கீழே இறக்குங்கள்.",
      sitUpright: "பயிற்சி செய்யும்போது நேராக அமருங்கள்.",
      unevenShoulders: "உங்கள் தோள்பட்டைகளைச் சமநிலையில் வைத்திருங்கள்.",
      takeYourTime: "அவசரப்படாமல் நிதானமாகச் செய்யுங்கள்.",
      pauseMoment: "ஒரு கணம் ஓய்வெடுக்கலாம்.",
      wonderful: "மிக அற்புதமான முயற்சி!",
      completedMove: "அருமை! ஒரு முறை வெற்றிகரமாக முடிந்தது.",
      partialMove: "இந்த முறையை முடிக்க உங்கள் கைகளைச் சிறிது உயரமாக உயர்த்துங்கள்.",
      partialHeelMove: "இந்த முறையை முடிக்க உங்கள் குதிகால்களைச் சிறிது உயரமாக உயர்த்துங்கள்.",
      targetReached: (target) => `அற்புதமான முயற்சி! ${target} முறை இலக்கை முடித்துவிட்டீர்கள். விரும்பியபோது ஓய்வெடுங்கள்.`,
      lowConfidence: "உங்கள் நிலையைத் தெளிவாகப் பார்க்க முடியவில்லை. கேமராவைச் சரிசெய்யவும்.",
      leanAdjust: "உங்கள் மேல் உடலை நேராக வைத்திருங்கள்.",
      unstableStanding: "நிலையான நிற்கும் நிலையைப் பேணுங்கள்.",
      calibrateHeels: "இரண்டு கால்களையும் தரையில் சமமாக வைத்துத் தொடக்க நிலையை அளவிடவும்.",
      raiseHeels: "உங்கள் குதிகால்களைச் சிறிது உயரமாக உயர்த்த முயற்சிக்கவும்.",
      lowerHeels: "உங்கள் குதிகால்களை மெதுவாகக் கீழே இறக்குங்கள்.",
      paused: "ஒரு கணம் ஓய்வெடுக்கலாம். தயாராகும்போது மீண்டும் தொடங்குங்கள்.",
      sessionStarted: (title) => `${title} தொடங்குகிறது. நிதானமாகவும் வசதியாகவும் செய்யுங்கள்.`,
      sessionStopped: "பயிற்சி நிறுத்தப்பட்டது. இன்றைய முயற்சி அருமை!"
    },
    phases: {
      waiting: "உடல் புள்ளிகளுக்காகக் காத்திருக்கிறது…",
      checking: "மென்மையாகக் கண்காணிக்கிறது…",
      armsResting: "கைகள் ஓய்வாக உள்ளன",
      armsLifting: "கைகள் மெதுவாக உயர்கின்றன",
      armsRaised: "கைகள் வசதியாக உயர்த்தப்பட்டுள்ளன",
      calibrating: (done, total) => `தொடக்க நிலையை அளவிடுகிறது (${done}/${total})…`,
      heelsDown: "குதிகால்கள் தரையில் உள்ளன",
      heelsRaised: "குதிகால்கள் மெதுவாக உயர்த்தப்பட்டுள்ளன",
      paused: "இடைநிறுத்தப்பட்டது — அமைதியாக மூச்சிழுக்கவும்"
    },
    exercises: {
      seated_arm_raise: {
        modeBadge: "நாற்காலி யோகா",
        title: "அமர்ந்த கை உயர்த்தல்",
        instructions: [
          "சக்கரங்கள் இல்லாத உறுதியான நாற்காலியில் இரு கால்களும் தரையில் படும்படி அமருங்கள்.",
          "தோள்பட்டைகளைத் தளர்த்தி, உடலை வசதியாக நேராக வைத்திருங்கள்.",
          "உங்களுக்கு எளிதாகத் தோன்றும் உயரத்திற்கு மட்டும் ஒன்று அல்லது இரண்டு கைகளையும் மெதுவாக உயர்த்துங்கள்.",
          "உங்கள் வேகத்தில் கைகளை மெதுவாகக் கீழே இறக்குங்கள்.",
          "வலி, தலைசுற்றல் அல்லது மூச்சுத்திணறல் ஏற்பட்டால் உடனே நிறுத்துங்கள்."
        ]
      },
      supported_heel_raise: {
        modeBadge: "ஆதரவுடன் நிற்கும் யோகா",
        title: "ஆதரவுடன் குதிகால் உயர்த்தல்",
        instructions: [
          "சமநிலைக்காக உறுதியான நாற்காலி, மேசை அல்லது சுவருக்கு அருகில் வசதியாக நில்லுங்கள்.",
          "ஒரு கையை ஆதரவின் மீது மென்மையாக வையுங்கள் — நீங்கள் பிடித்திருக்கிறீர்களா என்பதைக் கேமரா உறுதிப்படுத்த முடியாது.",
          "முழங்கால்களை மென்மையாக நேராக வைத்தபடி குதிகால்களைத் தரையிலிருந்து சிறிது உயர்த்துங்கள்.",
          "கட்டுப்பாட்டுடன் மெதுவாகக் குதிகால்களை மீண்டும் தரையில் வையுங்கள்.",
          "சமநிலை தடுமாற்றம், தலைசுற்றல், மூச்சுத்திணறல் அல்லது வலி ஏற்பட்டால் உடனே நிறுத்துங்கள்."
        ]
      }
    }
  }
};

function stText() {
  return SENIOR_TRAINER_I18N[currentLanguage] || SENIOR_TRAINER_I18N.en;
}

// Register Telugu (te), Hindi (hi), Malayalam (ml), and Kannada (kn) packs
// without altering existing English (en) and Tamil (ta) baseline objects.
const __extraLangPacks = buildExtraLanguagePacks({
  demoSetDurationSeconds: DEMO_SET_DURATION_SECONDS,
  demoTotalPerAsanaSeconds: DEMO_TOTAL_PER_ASANA_SECONDS,
  formatDuration: formatDurationLabel,
  poseCount: PRACTICE_CONFIG.asanas.length,
  defaultTotalSets: PRACTICE_CONFIG.defaultTotalSets || 3
});
for (const __code of EXTRA_LANGUAGES) {
  if (__extraLangPacks.I18N[__code]) I18N[__code] = __extraLangPacks.I18N[__code];
  if (__extraLangPacks.DASHBOARD_I18N[__code]) DASHBOARD_I18N[__code] = __extraLangPacks.DASHBOARD_I18N[__code];
  if (__extraLangPacks.SENIOR_I18N[__code]) SENIOR_I18N[__code] = __extraLangPacks.SENIOR_I18N[__code];
  if (__extraLangPacks.SENIOR_TRAINER_I18N[__code]) SENIOR_TRAINER_I18N[__code] = __extraLangPacks.SENIOR_TRAINER_I18N[__code];
}

const seniorSessionState = {
  active: false,
  paused: false,
  starting: false,
  trainerModeOpen: false,
  exerciseId: "seated_arm_raise",
  stream: null,
  rafId: null,
  timerId: null,
  elapsedMs: 0,
  lastTickMs: null,
  lastVideoTime: -1,
  reps: 0,
  correctHoldMs: 0,
  lastFrameAtMs: null,
  lastAssessmentState: "uncertain",
  targetReps: SENIOR_EXERCISE_CONFIG.defaultTargetReps,
  targetReachedAnnounced: false,
  lastQuality: null,
  voiceLastKey: null,
  voiceLastSpokenAt: 0,
  armRuntime: {
    samples: [],
    stage: "lowered",
    raiseHoldCount: 0,
    lowerHoldCount: 0,
    prevValue: null
  },
  heelRuntime: {
    baselineSamples: [],
    baselineAvgRatio: null,
    samples: [],
    stage: "lowered",
    raiseHoldCount: 0,
    lowerHoldCount: 0,
    prevValue: null
  }
};

function computeBufferSpread(samples) {
  if (!Array.isArray(samples) || samples.length < 2) return 0;
  let min = Infinity;
  let max = -Infinity;
  for (const v of samples) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  return max - min;
}

function loadSeniorTargetReps() {
  try {
    const raw = Number(window.localStorage.getItem(SENIOR_TARGET_REPS_STORAGE_KEY));
    if (SENIOR_EXERCISE_CONFIG.allowedTargetReps.includes(raw)) {
      seniorSessionState.targetReps = raw;
    }
  } catch (_) {}
}

function saveSeniorTargetReps(val) {
  try {
    window.localStorage.setItem(SENIOR_TARGET_REPS_STORAGE_KEY, String(val));
  } catch (_) {}
}

function isSeniorLmVisible(lm, minVis = SENIOR_EXERCISE_CONFIG.minLandmarkVisibility) {
  return Boolean(lm && typeof lm.visibility === "number" && lm.visibility >= minVis && lm.x >= -0.05 && lm.x <= 1.05 && lm.y >= -0.05 && lm.y <= 1.05);
}

function computeSeniorShoulderTiltDeg(lSh, rSh, aspectRatio = 4 / 3) {
  const dx = Math.abs(rSh.x - lSh.x) * aspectRatio;
  const dy = Math.abs(rSh.y - lSh.y);
  if (dx < 0.02) return 0;
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

function computeSeniorJointAngleDeg(a, b, c, aspectRatio = 4 / 3) {
  const v1x = (a.x - b.x) * aspectRatio;
  const v1y = a.y - b.y;
  const v2x = (c.x - b.x) * aspectRatio;
  const v2y = c.y - b.y;
  const m1 = Math.hypot(v1x, v1y);
  const m2 = Math.hypot(v2x, v2y);
  if (m1 < 1e-5 || m2 < 1e-5) return 180;
  const cos = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (m1 * m2)));
  return (Math.acos(cos) * 180) / Math.PI;
}

/**
 * Separate elderly-yoga evaluator: Seated Arm Raise.
 * Returns one of three strict assessment states:
 *   - "correct"   (status: "green") : all required posture conditions pass.
 *   - "incorrect" (status: "red")   : landmarks visible, >= 1 condition failed.
 *   - "uncertain" (status: "amber") : essential landmarks missing / low confidence.
 */
function evaluateSeatedArmRaise(landmarks, aspectRatio = 4 / 3, runtime = null) {
  const cfg = SENIOR_EXERCISE_CONFIG.armRaise;
  const minVis = SENIOR_EXERCISE_CONFIG.minLandmarkVisibility;
  const uncertainQuality = { tracking: "low", direction: "unknown", completion: "ready", stability: "unknown" };
  if (!Array.isArray(landmarks) || landmarks.length < 17) {
    return {
      assessmentState: "uncertain",
      status: "amber",
      reason: "low_confidence",
      failedCondition: null,
      phase: "checking",
      cueKey: "lowConfidence",
      completedRep: false,
      partialRep: false,
      quality: uncertainQuality
    };
  }

  const lSh = landmarks[11];
  const rSh = landmarks[12];
  const lEl = landmarks[13];
  const rEl = landmarks[14];
  const lWr = landmarks[15];
  const rWr = landmarks[16];

  const hasShoulders = isSeniorLmVisible(lSh, minVis) && isSeniorLmVisible(rSh, minVis);
  const leftArmVisible = isSeniorLmVisible(lEl, minVis) && isSeniorLmVisible(lWr, minVis);
  const rightArmVisible = isSeniorLmVisible(rEl, minVis) && isSeniorLmVisible(rWr, minVis);

  // Require shoulders AND both arms clearly visible before grading balanced posture.
  if (!hasShoulders || !leftArmVisible || !rightArmVisible) {
    return {
      assessmentState: "uncertain",
      status: "amber",
      reason: "low_confidence",
      failedCondition: null,
      phase: "checking",
      cueKey: "lowConfidence",
      completedRep: false,
      partialRep: false,
      quality: uncertainQuality
    };
  }

  // 1. Check upright seated posture when hips are visible.
  const lHip = landmarks[23];
  const rHip = landmarks[24];
  if (isSeniorLmVisible(lHip, minVis) && isSeniorLmVisible(rHip, minVis)) {
    const shMidX = (lSh.x + rSh.x) / 2;
    const shMidY = (lSh.y + rSh.y) / 2;
    const hipMidX = (lHip.x + rHip.x) / 2;
    const hipMidY = (lHip.y + rHip.y) / 2;
    const dx = (shMidX - hipMidX) * aspectRatio;
    const dy = hipMidY - shMidY;
    if (dy > 0.05) {
      const leanDeg = Math.abs((Math.atan2(dx, dy) * 180) / Math.PI);
      if (leanDeg > cfg.maxTorsoLeanDeg) {
        return {
          assessmentState: "incorrect",
          status: "red",
          reason: "torso_lean",
          failedCondition: "sit_upright",
          phase: "checking",
          cueKey: "sitUpright",
          leanDeg,
          completedRep: false,
          partialRep: false,
          quality: { tracking: "good", direction: "unknown", completion: "inProgress", stability: "adjusting" }
        };
      }
    }
  }

  // 2. Check shoulders level.
  const shoulderTiltDeg = computeSeniorShoulderTiltDeg(lSh, rSh, aspectRatio);
  if (shoulderTiltDeg > cfg.maxShoulderTiltDeg) {
    return {
      assessmentState: "incorrect",
      status: "red",
      reason: "uneven_shoulders",
      failedCondition: "uneven_shoulders",
      phase: "checking",
      cueKey: "unevenShoulders",
      shoulderTiltDeg,
      completedRep: false,
      partialRep: false,
      quality: { tracking: "good", direction: "unknown", completion: "inProgress", stability: "adjusting" }
    };
  }

  // 3. Measure BOTH arms independently relative to their own shoulders.
  const shoulderWidth = Math.max(
    0.08,
    Math.hypot((lSh.x - rSh.x) * aspectRatio, lSh.y - rSh.y)
  );
  const leftRatio = (lSh.y - lWr.y) / shoulderWidth;
  const rightRatio = (rSh.y - rWr.y) / shoulderWidth;
  const armDiffRatio = Math.abs(leftRatio - rightRatio);

  if (armDiffRatio > cfg.maxArmDiffRatio) {
    return {
      assessmentState: "incorrect",
      status: "red",
      reason: "arms_unbalanced",
      failedCondition: "arms_unbalanced",
      phase: "checking",
      cueKey: "armsUnbalanced",
      armDiffRatio,
      completedRep: false,
      partialRep: false,
      quality: { tracking: "good", direction: "unknown", completion: "inProgress", stability: "adjusting" }
    };
  }

  // Use the lower of both arms (strictly requires BOTH arms raised sufficiently).
  let smoothedRatio = Math.min(leftRatio, rightRatio);
  let stability = "steady";
  let direction = "resting";
  if (runtime) {
    runtime.samples.push(smoothedRatio);
    if (runtime.samples.length > cfg.smoothingFrames) runtime.samples.shift();
    smoothedRatio = runtime.samples.reduce((a, b) => a + b, 0) / runtime.samples.length;
    const spread = computeBufferSpread(runtime.samples);
    stability = spread > cfg.maxStabilitySpread ? "adjusting" : "steady";
    if (runtime.prevValue !== null) {
      const delta = smoothedRatio - runtime.prevValue;
      direction = delta > 0.015 ? "raising" : delta < -0.015 ? "lowering" : runtime.stage === "raised" ? "holding" : "resting";
    }
    runtime.prevValue = smoothedRatio;
  }

  // Strict hysteresis state machine: lowered -> raising -> raised -> lowering -> lowered (1 rep)
  let stage = runtime ? runtime.stage : "lowered";
  let completedRep = false;
  let partialRep = false;

  if (runtime) {
    if (stage === "lowered" || stage === "raising") {
      if (smoothedRatio >= cfg.raisedRatio) {
        runtime.raiseHoldCount += 1;
        runtime.lowerHoldCount = 0;
        if (runtime.raiseHoldCount >= cfg.minRaisedFrames) {
          runtime.stage = "raised";
          stage = "raised";
        } else {
          runtime.stage = "raising";
          stage = "raising";
        }
      } else if (smoothedRatio >= cfg.raisingRatio) {
        runtime.raiseHoldCount = 0;
        runtime.lowerHoldCount = 0;
        runtime.stage = "raising";
        stage = "raising";
      } else if (smoothedRatio <= cfg.loweredRatio) {
        runtime.raiseHoldCount = 0;
        if (stage === "raising") partialRep = true;
        runtime.stage = "lowered";
        stage = "lowered";
      }
    } else if (stage === "raised" || stage === "lowering") {
      if (smoothedRatio <= cfg.loweredRatio) {
        runtime.lowerHoldCount += 1;
        runtime.raiseHoldCount = 0;
        if (runtime.lowerHoldCount >= cfg.minLoweredFrames) {
          runtime.stage = "lowered";
          runtime.lowerHoldCount = 0;
          stage = "lowered";
          completedRep = true;
        } else {
          runtime.stage = "lowering";
          stage = "lowering";
        }
      } else if (smoothedRatio < cfg.releaseRatio) {
        runtime.lowerHoldCount = 0;
        runtime.stage = "lowering";
        stage = "lowering";
      } else {
        runtime.lowerHoldCount = 0;
        runtime.stage = "raised";
        stage = "raised";
      }
    }
  } else if (smoothedRatio >= cfg.raisedRatio) {
    stage = "raised";
  } else if (smoothedRatio >= cfg.raisingRatio) {
    stage = "raising";
  }

  // Only genuinely completed reps or properly raised steady posture are CORRECT (green).
  if (completedRep) {
    return {
      assessmentState: "correct",
      status: "green",
      reason: "rep_done",
      failedCondition: null,
      phase: "armsResting",
      cueKey: "completedMove",
      heightRatio: smoothedRatio,
      stage,
      completedRep: true,
      partialRep: false,
      quality: { tracking: "good", direction: "lowering", completion: "complete", stability }
    };
  }
  if (stage === "raised") {
    return {
      assessmentState: "correct",
      status: "green",
      reason: "raised",
      failedCondition: null,
      phase: "armsRaised",
      cueKey: "excellent",
      heightRatio: smoothedRatio,
      stage,
      completedRep: false,
      partialRep: false,
      quality: { tracking: "good", direction: direction === "lowering" ? "lowering" : "holding", completion: "inProgress", stability }
    };
  }
  if (stage === "lowering") {
    return {
      assessmentState: "incorrect",
      status: "red",
      reason: "lowering_incomplete",
      failedCondition: "lower_slowly",
      phase: "armsLifting",
      cueKey: "lowerArmsSlowly",
      heightRatio: smoothedRatio,
      stage,
      completedRep: false,
      partialRep: false,
      quality: { tracking: "good", direction: "lowering", completion: "inProgress", stability }
    };
  }
  if (stage === "raising" || partialRep) {
    return {
      assessmentState: "incorrect",
      status: "red",
      reason: partialRep ? "partial" : "raise_higher",
      failedCondition: "raise_higher",
      phase: partialRep ? "armsResting" : "armsLifting",
      cueKey: partialRep ? "partialMove" : "raiseArms",
      heightRatio: smoothedRatio,
      stage,
      completedRep: false,
      partialRep,
      quality: { tracking: "good", direction: partialRep ? "resting" : "raising", completion: partialRep ? "partial" : "inProgress", stability }
    };
  }
  return {
    assessmentState: "incorrect",
    status: "red",
    reason: "arms_not_raised",
    failedCondition: "raise_higher",
    phase: "armsResting",
    cueKey: "raiseArms",
    heightRatio: smoothedRatio,
    stage,
    completedRep: false,
    partialRep: false,
    quality: { tracking: "good", direction, completion: "ready", stability }
  };
}

/**
 * Separate elderly-yoga evaluator: Supported Heel Raise.
 * Returns one of three strict assessment states:
 *   - "correct"   (status: "green") : all required posture conditions pass.
 *   - "incorrect" (status: "red")   : landmarks visible, >= 1 condition failed.
 *   - "uncertain" (status: "amber") : essential landmarks missing / low confidence / calibrating.
 * Explicitly NEVER claims to detect whether the user is holding a chair.
 */
function evaluateSupportedHeelRaise(landmarks, aspectRatio = 4 / 3, runtime = null) {
  const cfg = SENIOR_EXERCISE_CONFIG.heelRaise;
  const minVis = SENIOR_EXERCISE_CONFIG.minLandmarkVisibility;
  const uncertainQuality = { tracking: "low", direction: "unknown", completion: "ready", stability: "unknown" };
  if (!Array.isArray(landmarks) || landmarks.length < 29) {
    return {
      assessmentState: "uncertain",
      status: "amber",
      reason: "low_confidence",
      failedCondition: null,
      phase: "checking",
      cueKey: "lowConfidence",
      completedRep: false,
      partialRep: false,
      quality: uncertainQuality
    };
  }

  const lSh = landmarks[11];
  const rSh = landmarks[12];
  const lHip = landmarks[23];
  const rHip = landmarks[24];
  const lKnee = landmarks[25];
  const rKnee = landmarks[26];
  const lAnk = landmarks[27];
  const rAnk = landmarks[28];

  const hasUpper = isSeniorLmVisible(lSh, minVis) && isSeniorLmVisible(rSh, minVis) &&
    isSeniorLmVisible(lHip, minVis) && isSeniorLmVisible(rHip, minVis);
  const hasLower = isSeniorLmVisible(lKnee, minVis) && isSeniorLmVisible(rKnee, minVis) &&
    isSeniorLmVisible(lAnk, minVis) && isSeniorLmVisible(rAnk, minVis);

  if (!hasUpper || !hasLower) {
    return {
      assessmentState: "uncertain",
      status: "amber",
      reason: "low_confidence",
      failedCondition: null,
      phase: "checking",
      cueKey: "lowConfidence",
      completedRep: false,
      partialRep: false,
      quality: uncertainQuality
    };
  }

  // 1. Check upper body upright lean.
  const shMidX = (lSh.x + rSh.x) / 2;
  const shMidY = (lSh.y + rSh.y) / 2;
  const hipMidX = (lHip.x + rHip.x) / 2;
  const hipMidY = (lHip.y + rHip.y) / 2;
  const dx = (shMidX - hipMidX) * aspectRatio;
  const dy = hipMidY - shMidY;
  if (dy > 0.05) {
    const leanDeg = Math.abs((Math.atan2(dx, dy) * 180) / Math.PI);
    if (leanDeg > cfg.maxTorsoLeanDeg) {
      return {
        assessmentState: "incorrect",
        status: "red",
        reason: "torso_lean",
        failedCondition: "stand_upright",
        phase: "checking",
        cueKey: "leanAdjust",
        leanDeg,
        completedRep: false,
        partialRep: false,
        quality: { tracking: "good", direction: "unknown", completion: "inProgress", stability: "adjusting" }
      };
    }
  }

  // 2. Check shoulders level.
  const shoulderTiltDeg = computeSeniorShoulderTiltDeg(lSh, rSh, aspectRatio);
  if (shoulderTiltDeg > cfg.maxShoulderTiltDeg) {
    return {
      assessmentState: "incorrect",
      status: "red",
      reason: "uneven_shoulders",
      failedCondition: "stand_upright",
      phase: "checking",
      cueKey: "leanAdjust",
      shoulderTiltDeg,
      completedRep: false,
      partialRep: false,
      quality: { tracking: "good", direction: "unknown", completion: "inProgress", stability: "adjusting" }
    };
  }

  // 3. Check stable standing legs (knees softly straight).
  const lKneeAngle = computeSeniorJointAngleDeg(lHip, lKnee, lAnk, aspectRatio);
  const rKneeAngle = computeSeniorJointAngleDeg(rHip, rKnee, rAnk, aspectRatio);
  if (Math.min(lKneeAngle, rKneeAngle) < cfg.minKneeAngleDeg) {
    return {
      assessmentState: "incorrect",
      status: "red",
      reason: "knees_bent",
      failedCondition: "unstable_standing",
      phase: "checking",
      cueKey: "unstableStanding",
      completedRep: false,
      partialRep: false,
      quality: { tracking: "good", direction: "unknown", completion: "inProgress", stability: "adjusting" }
    };
  }

  // 4. Measure heel/ankle lift against calibrated flat-foot baseline.
  const ankMidY = (lAnk.y + rAnk.y) / 2;
  const lHeel = landmarks[29];
  const rHeel = landmarks[30];
  const heelsVisible = isSeniorLmVisible(lHeel, minVis) && isSeniorLmVisible(rHeel, minVis);
  const footY = heelsVisible ? (lHeel.y + rHeel.y) / 2 : ankMidY;
  const bodySpan = Math.max(0.15, ankMidY - hipMidY);
  const normFootPos = footY;

  if (runtime && runtime.baselineAvgRatio === null) {
    runtime.baselineSamples.push(normFootPos);
    if (runtime.baselineSamples.length >= cfg.baselineFrames) {
      runtime.baselineAvgRatio =
        runtime.baselineSamples.reduce((a, b) => a + b, 0) / runtime.baselineSamples.length;
    }
    return {
      assessmentState: "uncertain",
      status: "amber",
      reason: "calibrating",
      failedCondition: null,
      phase: "calibrating",
      calDone: runtime.baselineSamples.length,
      calTotal: cfg.baselineFrames,
      cueKey: "calibrateHeels",
      completedRep: false,
      partialRep: false,
      quality: { tracking: "good", direction: "resting", completion: "ready", stability: "steady" }
    };
  }

  let liftRatio = runtime ? (runtime.baselineAvgRatio - normFootPos) / bodySpan : 0;
  let stability = "steady";
  let direction = "resting";
  if (runtime) {
    runtime.samples.push(liftRatio);
    if (runtime.samples.length > cfg.smoothingFrames) runtime.samples.shift();
    liftRatio = runtime.samples.reduce((a, b) => a + b, 0) / runtime.samples.length;
    const spread = computeBufferSpread(runtime.samples);
    stability = spread > cfg.maxStabilitySpread ? "adjusting" : "steady";
    if (runtime.prevValue !== null) {
      const delta = liftRatio - runtime.prevValue;
      direction = delta > 0.004 ? "raising" : delta < -0.004 ? "lowering" : runtime.stage === "raised" ? "holding" : "resting";
    }
    runtime.prevValue = liftRatio;
  }

  let stage = runtime ? runtime.stage : "lowered";
  let completedRep = false;
  let partialRep = false;

  if (runtime) {
    if (stage === "lowered" || stage === "raising") {
      if (liftRatio >= cfg.minLiftRatio) {
        runtime.raiseHoldCount += 1;
        runtime.lowerHoldCount = 0;
        if (runtime.raiseHoldCount >= cfg.minRaisedFrames) {
          runtime.stage = "raised";
          stage = "raised";
        } else {
          runtime.stage = "raising";
          stage = "raising";
        }
      } else if (liftRatio > cfg.loweredRatio) {
        runtime.raiseHoldCount = 0;
        runtime.lowerHoldCount = 0;
        runtime.stage = "raising";
        stage = "raising";
      } else {
        runtime.raiseHoldCount = 0;
        if (stage === "raising") partialRep = true;
        runtime.stage = "lowered";
        stage = "lowered";
      }
    } else if (stage === "raised" || stage === "lowering") {
      if (liftRatio <= cfg.loweredRatio) {
        runtime.lowerHoldCount += 1;
        runtime.raiseHoldCount = 0;
        if (runtime.lowerHoldCount >= cfg.minLoweredFrames) {
          runtime.stage = "lowered";
          runtime.lowerHoldCount = 0;
          stage = "lowered";
          completedRep = true;
        } else {
          runtime.stage = "lowering";
          stage = "lowering";
        }
      } else if (liftRatio < cfg.raisedHoldRatio) {
        runtime.lowerHoldCount = 0;
        runtime.stage = "lowering";
        stage = "lowering";
      } else {
        runtime.lowerHoldCount = 0;
        runtime.stage = "raised";
        stage = "raised";
      }
    }
  } else if (liftRatio >= cfg.minLiftRatio) {
    stage = "raised";
  }

  if (completedRep) {
    return {
      assessmentState: "correct",
      status: "green",
      reason: "rep_done",
      failedCondition: null,
      phase: "heelsDown",
      cueKey: "completedMove",
      liftRatio,
      stage,
      completedRep: true,
      partialRep: false,
      quality: { tracking: "good", direction: "lowering", completion: "complete", stability }
    };
  }
  if (stage === "raised") {
    return {
      assessmentState: "correct",
      status: "green",
      reason: "heels_raised",
      failedCondition: null,
      phase: "heelsRaised",
      cueKey: "excellent",
      liftRatio,
      stage,
      completedRep: false,
      partialRep: false,
      quality: { tracking: "good", direction: direction === "lowering" ? "lowering" : "holding", completion: "inProgress", stability }
    };
  }
  if (stage === "lowering") {
    return {
      assessmentState: "incorrect",
      status: "red",
      reason: "lowering_incomplete",
      failedCondition: "lower_heels",
      phase: "heelsDown",
      cueKey: "lowerHeels",
      liftRatio,
      stage,
      completedRep: false,
      partialRep: false,
      quality: { tracking: "good", direction: "lowering", completion: "inProgress", stability }
    };
  }
  if (stage === "raising" || partialRep) {
    return {
      assessmentState: "incorrect",
      status: "red",
      reason: partialRep ? "partial" : "lift_higher",
      failedCondition: "lift_higher",
      phase: partialRep ? "heelsDown" : "heelsRaised",
      cueKey: partialRep ? "partialHeelMove" : "raiseHeels",
      liftRatio,
      stage,
      completedRep: false,
      partialRep,
      quality: { tracking: "good", direction: partialRep ? "resting" : "raising", completion: partialRep ? "partial" : "inProgress", stability }
    };
  }
  return {
    assessmentState: "incorrect",
    status: "red",
    reason: "heels_not_raised",
    failedCondition: "lift_higher",
    phase: "heelsDown",
    cueKey: "raiseHeels",
    liftRatio,
    stage,
    completedRep: false,
    partialRep: false,
    quality: { tracking: "good", direction, completion: "ready", stability }
  };
}

function speakSeniorCue(cueKey, text, force = false) {
  const now = Date.now();
  const isNewCue = cueKey !== seniorSessionState.voiceLastKey;
  if (!force) {
    if (!isNewCue && now - seniorSessionState.voiceLastSpokenAt < SENIOR_EXERCISE_CONFIG.voiceCooldownMs) {
      return false;
    }
    if (isNewCue && now - seniorSessionState.voiceLastSpokenAt < SENIOR_EXERCISE_CONFIG.voiceTransitionGapMs) {
      return false;
    }
  }
  const spoke = speakFeedback(`senior_${cueKey}`, text, now, { force, isInfo: true });
  if (spoke) {
    seniorSessionState.voiceLastKey = cueKey;
    seniorSessionState.voiceLastSpokenAt = now;
  }
  return spoke;
}

function syncSeniorCameraLayout() {
  if (!seniorWebcam || !seniorOutput || !seniorCameraBox) return;
  if (!seniorWebcam.videoWidth || !seniorWebcam.videoHeight) return;
  seniorOutput.width = seniorWebcam.videoWidth;
  seniorOutput.height = seniorWebcam.videoHeight;
  seniorCameraBox.style.setProperty("--cam-ratio", `${seniorWebcam.videoWidth} / ${seniorWebcam.videoHeight}`);
}

function drawSeniorSkeleton(landmarks, status) {
  if (!seniorOutput) return;
  const sCtx = seniorOutput.getContext("2d");
  if (!sCtx) return;
  sCtx.clearRect(0, 0, seniorOutput.width, seniorOutput.height);
  if (!landmarks) return;

  const strokeColor =
    status === "green" ? "#36e27b" : status === "red" ? "#ef4444" : "#f5b942";
  sCtx.lineWidth = 4;
  sCtx.strokeStyle = strokeColor;
  sCtx.fillStyle = "#ffcf40";

  for (const [start, end] of connections) {
    const a = landmarks[start];
    const b = landmarks[end];
    if (a && b && a.visibility >= SENIOR_EXERCISE_CONFIG.minLandmarkVisibility && b.visibility >= SENIOR_EXERCISE_CONFIG.minLandmarkVisibility) {
      sCtx.beginPath();
      sCtx.moveTo(a.x * seniorOutput.width, a.y * seniorOutput.height);
      sCtx.lineTo(b.x * seniorOutput.width, b.y * seniorOutput.height);
      sCtx.stroke();
    }
  }
  for (const pt of landmarks) {
    if (pt && pt.visibility >= SENIOR_EXERCISE_CONFIG.minLandmarkVisibility) {
      sCtx.beginPath();
      sCtx.arc(pt.x * seniorOutput.width, pt.y * seniorOutput.height, 5, 0, Math.PI * 2);
      sCtx.fill();
    }
  }
}

function renderSeniorProgressUI() {
  const st = stText();
  const target = Math.max(1, seniorSessionState.targetReps || SENIOR_EXERCISE_CONFIG.defaultTargetReps);
  const done = Math.max(0, seniorSessionState.reps || 0);
  const pct = Math.min(100, Math.round((done / target) * 100));

  if (seniorRepBadge) seniorRepBadge.textContent = st.movementsLabel(done, target);
  if (seniorProgressValue) seniorProgressValue.textContent = st.progressValue(done, target, pct);
  if (seniorProgressFill) seniorProgressFill.style.width = `${pct}%`;
  if (seniorProgressTrack) seniorProgressTrack.setAttribute("aria-valuenow", String(pct));
  if (seniorTargetReachedNote) {
    const reached = done >= target;
    seniorTargetReachedNote.hidden = !reached;
    seniorTargetReachedNote.textContent = reached ? st.targetReachedMsg(target) : "";
  }
}

function renderSeniorQualityUI(quality = null) {
  const st = stText();
  const qv = st.qualityValues;
  const setChip = (el, valKey, tone = "") => {
    if (!el) return;
    el.textContent = qv[valKey] || qv.unknown;
    el.className = `sq-val${tone ? ` ${tone}` : ""}`;
  };
  if (!quality) {
    setChip(sqValTracking, "unknown");
    setChip(sqValDirection, "unknown");
    setChip(sqValCompletion, "ready");
    setChip(sqValStability, "unknown");
    return;
  }
  setChip(sqValTracking, quality.tracking, quality.tracking === "good" ? "is-good" : "is-warn");
  setChip(sqValDirection, quality.direction);
  setChip(
    sqValCompletion,
    quality.completion,
    quality.completion === "complete" ? "is-good" : quality.completion === "partial" ? "is-warn" : ""
  );
  setChip(
    sqValStability,
    quality.stability,
    quality.stability === "steady" ? "is-good" : quality.stability === "adjusting" ? "is-alert" : ""
  );
}

function renderSeniorFeedbackUI(status, message, phaseText, quality = undefined) {
  const st = stText();
  const safeStatus = ["green", "amber", "red"].includes(status) ? status : "amber";
  if (seniorFeedbackCard) {
    seniorFeedbackCard.className = `senior-feedback-card state-${safeStatus}`;
  }
  if (seniorCameraBox) {
    seniorCameraBox.classList.remove("state-green", "state-amber", "state-red");
    seniorCameraBox.classList.add(`state-${safeStatus}`);
  }
  if (seniorFeedbackBadge) {
    seniorFeedbackBadge.className = `senior-status-pill state-${safeStatus}`;
    seniorFeedbackBadge.textContent =
      safeStatus === "green" ? st.statusGreen : safeStatus === "red" ? st.statusRed : st.statusAmber;
  }
  if (seniorFeedbackMsg) seniorFeedbackMsg.textContent = message;
  if (seniorMovementPhase) seniorMovementPhase.textContent = phaseText;
  if (quality !== undefined) {
    seniorSessionState.lastQuality = quality;
    renderSeniorQualityUI(quality);
  }
  renderSeniorProgressUI();
}

function renderSeniorSessionTimer() {
  if (seniorSessionTimer) {
    seniorSessionTimer.textContent = formatSessionTime(seniorSessionState.elapsedMs);
  }
}

function startSeniorSessionTimer() {
  stopSeniorSessionTimer();
  seniorSessionState.lastTickMs = Date.now();
  seniorSessionState.timerId = window.setInterval(() => {
    if (!seniorSessionState.active || seniorSessionState.paused) return;
    const now = Date.now();
    seniorSessionState.elapsedMs += Math.max(0, now - (seniorSessionState.lastTickMs || now));
    seniorSessionState.lastTickMs = now;
    renderSeniorSessionTimer();
  }, 250);
}

function stopSeniorSessionTimer() {
  if (seniorSessionState.timerId !== null) {
    window.clearInterval(seniorSessionState.timerId);
    seniorSessionState.timerId = null;
  }
  seniorSessionState.lastTickMs = null;
}

function resetSeniorExerciseRuntimes() {
  seniorSessionState.armRuntime = {
    samples: [],
    stage: "lowered",
    raiseHoldCount: 0,
    lowerHoldCount: 0,
    prevValue: null
  };
  seniorSessionState.heelRuntime = {
    baselineSamples: [],
    baselineAvgRatio: null,
    samples: [],
    stage: "lowered",
    raiseHoldCount: 0,
    lowerHoldCount: 0,
    prevValue: null
  };
  seniorSessionState.reps = 0;
  seniorSessionState.correctHoldMs = 0;
  seniorSessionState.lastFrameAtMs = null;
  seniorSessionState.lastAssessmentState = "uncertain";
  seniorSessionState.targetReachedAnnounced = false;
  seniorSessionState.lastQuality = null;
  seniorSessionState.voiceLastKey = null;
  renderSeniorProgressUI();
  renderSeniorQualityUI(null);
}

function seniorDetectLoop() {
  if (!seniorSessionState.active) return;

  if (!seniorSessionState.paused && seniorWebcam && seniorWebcam.readyState >= 2 && poseLandmarker) {
    if (seniorWebcam.currentTime !== seniorSessionState.lastVideoTime) {
      seniorSessionState.lastVideoTime = seniorWebcam.currentTime;
      if (seniorOutput.width !== seniorWebcam.videoWidth || seniorOutput.height !== seniorWebcam.videoHeight) {
        syncSeniorCameraLayout();
      }
      const result = poseLandmarker.detectForVideo(seniorWebcam, performance.now());
      const st = stText();

      if (result.landmarks && result.landmarks.length > 0) {
        const landmarks = result.landmarks[0];
        const aspect = seniorWebcam.videoHeight > 0 ? seniorWebcam.videoWidth / seniorWebcam.videoHeight : 4 / 3;
        const evalResult =
          seniorSessionState.exerciseId === "supported_heel_raise"
            ? evaluateSupportedHeelRaise(landmarks, aspect, seniorSessionState.heelRuntime)
            : evaluateSeatedArmRaise(landmarks, aspect, seniorSessionState.armRuntime);

        const nowWallMs = Date.now();
        const frameDeltaMs =
          seniorSessionState.lastFrameAtMs !== null
            ? Math.min(250, Math.max(0, nowWallMs - seniorSessionState.lastFrameAtMs))
            : 0;
        seniorSessionState.lastFrameAtMs = nowWallMs;

        const aState = evalResult.assessmentState || (evalResult.status === "green" ? "correct" : evalResult.status === "red" ? "incorrect" : "uncertain");
        seniorSessionState.lastAssessmentState = aState;

        // Only genuinely CORRECT posture advances the correct-posture hold timer and rep count.
        if (aState === "correct") {
          seniorSessionState.correctHoldMs += frameDeltaMs;
        }
        const countedRep = aState === "correct" && evalResult.completedRep;
        if (countedRep) {
          seniorSessionState.reps += 1;
        }
        const reachedNow =
          countedRep &&
          !seniorSessionState.targetReachedAnnounced &&
          seniorSessionState.reps >= seniorSessionState.targetReps;
        if (reachedNow) {
          seniorSessionState.targetReachedAnnounced = true;
        }

        const cueText = reachedNow
          ? st.cues.targetReached(seniorSessionState.targetReps)
          : st.cues[evalResult.cueKey] || st.cues.lowConfidence;
        const phaseText =
          evalResult.phase === "calibrating"
            ? st.phases.calibrating(evalResult.calDone || 0, evalResult.calTotal || SENIOR_EXERCISE_CONFIG.heelRaise.baselineFrames)
            : st.phases[evalResult.phase] || st.phases.checking;

        renderSeniorFeedbackUI(evalResult.status, cueText, phaseText, evalResult.quality || null);
        drawSeniorSkeleton(landmarks, evalResult.status);
        if (reachedNow) {
          speakSeniorCue(`target_reached_${seniorSessionState.targetReps}`, cueText, true);
        } else if (countedRep) {
          speakSeniorCue(`rep_${seniorSessionState.reps}`, cueText, true);
        } else {
          speakSeniorCue(`${aState}_${evalResult.cueKey}`, cueText, false);
        }
      } else {
        seniorSessionState.lastFrameAtMs = Date.now();
        seniorSessionState.lastAssessmentState = "uncertain";
        drawSeniorSkeleton(null, "amber");
        renderSeniorFeedbackUI("amber", st.cues.lowConfidence, st.phases.waiting, {
          tracking: "low",
          direction: "unknown",
          completion: "ready",
          stability: "unknown"
        });
        speakSeniorCue("uncertain_lowConfidence", st.cues.lowConfidence, false);
      }
    }
  }

  seniorSessionState.rafId = window.requestAnimationFrame(seniorDetectLoop);
}

function getCameraErrorMessage(error, st) {
  const name = error && error.name ? error.name : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") return st.camPermDenied;
  if (name === "NotFoundError" || name === "DevicesNotFoundError") return st.camNotFound;
  if (name === "NotReadableError" || name === "TrackStartError") return st.camBusy;
  return st.camGenericError(error && error.message ? error.message : String(error));
}

async function startSeniorSession(exerciseId) {
  if (seniorSessionState.starting) return;
  const targetEx = exerciseId === "supported_heel_raise" ? "supported_heel_raise" : "seated_arm_raise";
  const st = stText();

  // Reuse existing session cleanly if switching exercises while running
  if (seniorSessionState.active && seniorSessionState.exerciseId !== targetEx) {
    seniorSessionState.exerciseId = targetEx;
    seniorSessionState.paused = false;
    resetSeniorExerciseRuntimes();
    if (seniorExerciseSelect) seniorExerciseSelect.value = targetEx;
    applySeniorTrainerLanguage();
    renderSeniorFeedbackUI("amber", st.cues.takeYourTime, st.phases.waiting);
    if (seniorPauseResumeBtn) seniorPauseResumeBtn.textContent = st.pauseBtn;
    speakSeniorCue("started", st.cues.sessionStarted(st.exercises[targetEx].title), true);
    return;
  }
  if (seniorSessionState.active) return;

  seniorSessionState.starting = true;
  seniorSessionState.exerciseId = targetEx;
  seniorSessionState.paused = false;
  seniorSessionState.elapsedMs = 0;
  resetSeniorExerciseRuntimes();

  if (seniorExerciseSelect) seniorExerciseSelect.value = targetEx;
  if (seniorSessionPanel) seniorSessionPanel.hidden = false;
  if (seniorCameraError) {
    seniorCameraError.hidden = true;
    seniorCameraError.textContent = "";
  }
  applySeniorTrainerLanguage();
  renderSeniorSessionTimer();
  renderSeniorFeedbackUI("amber", st.cues.takeYourTime, st.phases.waiting);
  if (seniorSessionCamStatus) seniorSessionCamStatus.textContent = st.camLoadingModel;
  if (seniorSessionPanel && typeof seniorSessionPanel.scrollIntoView === "function") {
    seniorSessionPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  try {
    await ensurePoseLandmarker();
    if (seniorSessionCamStatus) seniorSessionCamStatus.textContent = st.camRequesting;

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false
    });

    // Handle unexpected camera disconnection gracefully.
    const videoTrack = stream.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.addEventListener("ended", () => {
        if (seniorSessionState.active) {
          stopSeniorSession("disconnected");
        }
      });
    }

    seniorSessionState.stream = stream;
    if (seniorWebcam) {
      seniorWebcam.srcObject = stream;
      await seniorWebcam.play();
    }
    syncSeniorCameraLayout();
    if (seniorCameraBox) seniorCameraBox.classList.add("is-active");

    seniorSessionState.active = true;
    seniorSessionState.starting = false;
    seniorSessionState.lastVideoTime = -1;
    if (seniorSessionCamStatus) seniorSessionCamStatus.textContent = st.camActive;
    if (seniorPauseResumeBtn) seniorPauseResumeBtn.textContent = st.pauseBtn;

    startSeniorSessionTimer();
    speakSeniorCue("started", st.cues.sessionStarted(st.exercises[targetEx].title), true);
    seniorSessionState.rafId = window.requestAnimationFrame(seniorDetectLoop);
  } catch (error) {
    console.error("Senior Yoga camera error:", error);
    seniorSessionState.starting = false;
    seniorSessionState.active = false;
    const msg = getCameraErrorMessage(error, st);
    if (seniorCameraError) {
      seniorCameraError.hidden = false;
      seniorCameraError.textContent = msg;
    }
    if (seniorSessionCamStatus) seniorSessionCamStatus.textContent = msg;
    renderSeniorFeedbackUI("amber", st.cues.takeYourTime, st.phases.waiting);
  }
}

function pauseSeniorSession() {
  if (!seniorSessionState.active || seniorSessionState.paused) return;
  const st = stText();
  seniorSessionState.paused = true;
  if (seniorSessionCamStatus) seniorSessionCamStatus.textContent = st.camPaused;
  if (seniorPauseResumeBtn) seniorPauseResumeBtn.textContent = st.resumeBtn;
  renderSeniorFeedbackUI("amber", st.cues.paused, st.phases.paused);
  speakSeniorCue("paused", st.cues.paused, true);
}

function resumeSeniorSession() {
  if (!seniorSessionState.active || !seniorSessionState.paused) return;
  const st = stText();
  seniorSessionState.paused = false;
  seniorSessionState.lastTickMs = Date.now();
  if (seniorSessionCamStatus) seniorSessionCamStatus.textContent = st.camActive;
  if (seniorPauseResumeBtn) seniorPauseResumeBtn.textContent = st.pauseBtn;
  renderSeniorFeedbackUI("amber", st.cues.takeYourTime, st.phases.checking);
}

function stopSeniorSession(reason = "user") {
  const wasActive = seniorSessionState.active || seniorSessionState.stream !== null;
  if (seniorSessionState.rafId !== null) {
    window.cancelAnimationFrame(seniorSessionState.rafId);
    seniorSessionState.rafId = null;
  }
  stopSeniorSessionTimer();
  stopMediaStream(seniorSessionState.stream);
  seniorSessionState.stream = null;
  seniorSessionState.active = false;
  seniorSessionState.paused = false;
  seniorSessionState.starting = false;
  seniorSessionState.lastVideoTime = -1;

  if (seniorWebcam) seniorWebcam.srcObject = null;
  if (seniorCameraBox) {
    seniorCameraBox.classList.remove("is-active", "state-green", "state-amber", "state-red");
  }
  drawSeniorSkeleton(null, "amber");

  const st = stText();
  if (reason === "disconnected" && seniorCameraError) {
    seniorCameraError.hidden = false;
    seniorCameraError.textContent = st.camDisconnected;
  }
  if (seniorSessionCamStatus) {
    seniorSessionCamStatus.textContent = reason === "disconnected" ? st.camDisconnected : st.camStopped;
  }
  if (seniorPauseResumeBtn) seniorPauseResumeBtn.textContent = st.pauseBtn;
  if (wasActive && reason === "user") {
    renderSeniorFeedbackUI("amber", st.cues.wonderful, st.phases.waiting);
    speakSeniorCue("stopped", st.cues.sessionStopped, true);
  }
  if (seniorSessionPanel && (reason === "left_view" || (reason === "user" && !seniorSessionState.trainerModeOpen))) {
    seniorSessionPanel.hidden = true;
  }
}

function openSeniorTrainerMode() {
  seniorSessionState.trainerModeOpen = true;
  if (seniorPreferredMode !== "chair" && seniorPreferredMode !== "standing") {
    const selectedEx = seniorExerciseSelect ? seniorExerciseSelect.value : "seated_arm_raise";
    seniorSessionState.exerciseId =
      selectedEx === "supported_heel_raise" ? "supported_heel_raise" : "seated_arm_raise";
  } else {
    seniorSessionState.exerciseId =
      seniorPreferredMode === "standing" ? "supported_heel_raise" : "seated_arm_raise";
  }
  if (seniorExerciseSelect) seniorExerciseSelect.value = seniorSessionState.exerciseId;
  if (seniorViewEl) seniorViewEl.classList.add("is-trainer-mode");
  if (seniorTrainerModeHeader) seniorTrainerModeHeader.hidden = false;
  if (seniorSessionPanel) seniorSessionPanel.hidden = false;
  applySeniorTrainerLanguage();
  renderSeniorYogaView();
  if (seniorSessionCamStatus && !seniorSessionState.active) {
    seniorSessionCamStatus.textContent = sText().phaseTag;
  }
  if (typeof window.scrollTo === "function") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function closeSeniorTrainerMode() {
  seniorSessionState.trainerModeOpen = false;
  stopSeniorSession("left_view");
  if (seniorViewEl) seniorViewEl.classList.remove("is-trainer-mode");
  if (seniorTrainerModeHeader) seniorTrainerModeHeader.hidden = true;
  if (seniorSessionPanel) seniorSessionPanel.hidden = true;
  if (typeof window.scrollTo === "function") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function applySeniorTrainerLanguage() {
  const st = stText();
  const ex = st.exercises[seniorSessionState.exerciseId] || st.exercises.seated_arm_raise;
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  setText("startChairSessionBtn", st.startChairBtn);
  setText("startStandingSessionBtn", st.startStandingBtn);
  setText("seniorExerciseSelectLabel", st.exSelectLabel);
  setText("seniorExOptArm", st.exOptArm);
  setText("seniorExOptHeel", st.exOptHeel);
  setText("seniorStartSessionBtnText", st.startSessionBtn);
  setText("seniorTimerLabel", st.timerLabel);
  setText("seniorStopTopBtn", st.stopBtn);
  setText("seniorStopBtn", st.stopBtn);
  setText("seniorSwitchExBtn", st.switchExBtn);
  setText("seniorCamPlaceholderTitle", st.camPlaceholderTitle);
  setText("seniorCamPlaceholderSub", st.camPlaceholderSub);
  setText("seniorVoiceNote", st.voiceNote);
  setText("seniorConfidenceNote", st.confidenceNote);
  setText("seniorInstructionsTitle", st.instructionsTitle);
  setText("seniorMiniSafetyTitle", st.miniSafetyTitle);
  setText("seniorMiniSafetyText", st.miniSafetyText);
  setText("seniorSessionModeBadge", ex.modeBadge);
  setText("seniorSessionTitle", ex.title);
  setText("seniorTargetRepsLabel", st.targetRepsLabel);
  setText("seniorProgressLabel", st.progressLabel);
  setText("sqLabelTracking", st.qualityLabels.tracking);
  setText("sqLabelDirection", st.qualityLabels.direction);
  setText("sqLabelCompletion", st.qualityLabels.completion);
  setText("sqLabelStability", st.qualityLabels.stability);
  if (seniorTargetRepsSelect) {
    seniorTargetRepsSelect.value = String(seniorSessionState.targetReps);
  }
  renderSeniorProgressUI();
  renderSeniorQualityUI(seniorSessionState.lastQuality);

  if (seniorPauseResumeBtn) {
    seniorPauseResumeBtn.textContent = seniorSessionState.paused ? st.resumeBtn : st.pauseBtn;
  }
  if (seniorInstructionsList) {
    seniorInstructionsList.innerHTML = ex.instructions.map((step) => `<li>${step}</li>`).join("");
  }
}

let seniorTrainerEventsBound = false;

function initSeniorTrainerEvents() {
  if (seniorTrainerEventsBound) return;
  seniorTrainerEventsBound = true;
  loadSeniorTargetReps();
  if (seniorStartTrainerModeBtn) {
    seniorStartTrainerModeBtn.addEventListener("click", () => {
      openSeniorTrainerMode();
    });
  }
  if (seniorTrainerBackBtn) {
    seniorTrainerBackBtn.addEventListener("click", () => {
      closeSeniorTrainerMode();
    });
  }
  if (seniorTmChairBtn) {
    seniorTmChairBtn.addEventListener("click", () => {
      setSeniorPracticeMode("chair", true);
      seniorSessionState.exerciseId = "seated_arm_raise";
      applySeniorTrainerLanguage();
      if (seniorSessionState.active) startSeniorSession("seated_arm_raise");
    });
  }
  if (seniorTmStandingBtn) {
    seniorTmStandingBtn.addEventListener("click", () => {
      setSeniorPracticeMode("standing", true);
      seniorSessionState.exerciseId = "supported_heel_raise";
      applySeniorTrainerLanguage();
      if (seniorSessionState.active) startSeniorSession("supported_heel_raise");
    });
  }
  if (seniorTargetRepsSelect) {
    seniorTargetRepsSelect.value = String(seniorSessionState.targetReps);
    seniorTargetRepsSelect.addEventListener("change", (event) => {
      const val = Number(event.target.value);
      if (SENIOR_EXERCISE_CONFIG.allowedTargetReps.includes(val)) {
        seniorSessionState.targetReps = val;
        if (seniorSessionState.reps < val) {
          seniorSessionState.targetReachedAnnounced = false;
        }
        saveSeniorTargetReps(val);
        renderSeniorProgressUI();
      }
    });
  }

  document.querySelectorAll("[data-start-senior-exercise]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      const exId = btn.dataset.startSeniorExercise;
      setSeniorPracticeMode(exId === "supported_heel_raise" ? "standing" : "chair", true);
      startSeniorSession(exId);
    });
  });
  if (seniorExerciseSelect) {
    seniorExerciseSelect.addEventListener("change", (event) => {
      const exId = event.target.value;
      if (exId === "supported_heel_raise" || exId === "seated_arm_raise") {
        seniorSessionState.exerciseId = exId;
      }
    });
  }
  if (seniorStartSessionBtn) {
    seniorStartSessionBtn.addEventListener("click", () => {
      const exId = seniorExerciseSelect ? seniorExerciseSelect.value : "seated_arm_raise";
      setSeniorPracticeMode(exId === "supported_heel_raise" ? "standing" : "chair", true);
      startSeniorSession(exId);
    });
  }
  if (seniorPauseResumeBtn) {
    seniorPauseResumeBtn.addEventListener("click", () => {
      if (seniorSessionState.paused) resumeSeniorSession();
      else pauseSeniorSession();
    });
  }
  if (seniorSwitchExBtn) {
    seniorSwitchExBtn.addEventListener("click", () => {
      const next =
        seniorSessionState.exerciseId === "seated_arm_raise"
          ? "supported_heel_raise"
          : "seated_arm_raise";
      startSeniorSession(next);
    });
  }
  if (seniorStopBtn) {
    seniorStopBtn.addEventListener("click", () => stopSeniorSession("user"));
  }
  if (seniorStopTopBtn) {
    seniorStopTopBtn.addEventListener("click", () => stopSeniorSession("user"));
  }
  if (seniorWebcam) {
    seniorWebcam.addEventListener("loadedmetadata", syncSeniorCameraLayout);
  }
  window.addEventListener("resize", syncSeniorCameraLayout);
}

video.addEventListener("loadedmetadata", syncCameraLayout);
video.addEventListener("resize", syncCameraLayout);
window.addEventListener("resize", syncCameraLayout);
startButton.addEventListener("click", startApp);
if (enterTrainerButton) enterTrainerButton.addEventListener("click", enterTrainerMode);
if (exitTrainerButton) exitTrainerButton.addEventListener("click", () => exitTrainerMode(false));
if (voiceToggleButton) voiceToggleButton.addEventListener("click", toggleVoiceFeedback);
if (resetTimerButton) resetTimerButton.addEventListener("click", resetSessionTimer);

document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement && sessionState.isTrainerMode) {
    exitTrainerMode(true);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && sessionState.isTrainerMode) {
    exitTrainerMode(false);
  }
});

const startTadasanaBtn = document.getElementById("btn-start-tadasana");
const startWarrior1Btn = document.getElementById("btn-start-warrior1");
if (startTadasanaBtn) startTadasanaBtn.addEventListener("click", () => startGuidedAsana("tadasana"));
if (startWarrior1Btn) startWarrior1Btn.addEventListener("click", () => startGuidedAsana("warrior1"));
if (resetPracticeButton) resetPracticeButton.addEventListener("click", resetAllPracticeProgress);
if (startNewPracticeButton) startNewPracticeButton.addEventListener("click", resetAllPracticeProgress);
if (hudPauseResumeButton) {
  hudPauseResumeButton.addEventListener("click", () => {
    if (
      practiceState.phase === "active_set" ||
      practiceState.phase === "rest" ||
      practiceState.phase === "getting_ready"
    ) {
      pauseGuidedSet();
    } else if (practiceState.phase === "paused") {
      resumeGuidedSet();
    }
  });
}
if (hudNextAsanaButton) {
  hudNextAsanaButton.addEventListener("click", () => startGuidedAsana("warrior1"));
}
if (hudExitPracticeButton) hudExitPracticeButton.addEventListener("click", exitGuidedPractice);

if (languageSelect) {
  languageSelect.addEventListener("change", (event) => applyLanguage(event.target.value, true));
}
if (toolbarLanguageSelect) {
  toolbarLanguageSelect.addEventListener("change", (event) => applyLanguage(event.target.value, true));
}
if (settingsLanguageSelect) {
  settingsLanguageSelect.addEventListener("change", (event) => applyLanguage(event.target.value, true));
}
if (settingsVoiceToggle) {
  settingsVoiceToggle.addEventListener("click", toggleVoiceFeedback);
}
if (settingsResetBtn) {
  settingsResetBtn.addEventListener("click", resetAllPracticeProgress);
}

// ---------- Wellness Dashboard Navigation, Real Metrics & UI Wiring ----------
if (typeof initWellnessDashboardEvents === "function") {
  initWellnessDashboardEvents();
}
if (typeof initSeniorYogaEvents === "function") {
  initSeniorYogaEvents();
}

if (voiceSupported && typeof window.speechSynthesis.addEventListener === "function") {
  window.speechSynthesis.addEventListener("voiceschanged", updateVoiceUI);
}

window.addEventListener("beforeunload", () => {
  clearAllPracticeTimers();
  if (typeof stopSeniorSession === "function") stopSeniorSession("unload");
});

loadSavedLanguage();
if (typeof loadSeniorPreference === "function") loadSeniorPreference();
initSetupInstructions();
renderSessionTimer();
loadPracticeProgress();
applyLanguage(currentLanguage, false);
if (typeof switchView === "function") switchView(practiceState.currentView || "dashboard");
