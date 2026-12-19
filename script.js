import {
  FilesetResolver,
  PoseLandmarker
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm";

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
const lastSpokenNote = document.getElementById("lastSpokenNote");
const enterTrainerButton = document.getElementById("enterTrainerButton");
const exitTrainerButton = document.getElementById("exitTrainerButton");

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
  const { force = false, isInfo = false } = options;
  if (!voiceSupported || !voiceState.enabled || !text) return false;

  const synth = window.speechSynthesis;
  if (synth.paused) {
    try {
      synth.resume();
    } catch (_) {
      // Ignore resume errors on restricted browsers.
    }
  }

  if (!force) {
    if (synth.speaking) return false;
    if (!isInfo) {
      const decision = shouldSpeakMessage(voiceState, key, text, nowMs, VOICE_CONFIG);
      if (!decision.speak) return false;
    }
  }

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = VOICE_CONFIG.rate;
    utterance.pitch = VOICE_CONFIG.pitch;
    utterance.volume = VOICE_CONFIG.volume;

    utterance.onstart = () => {
      voiceState.isSpeaking = true;
      voiceState.speakingStartedAt = Date.now();
    };
    utterance.onend = () => {
      voiceState.isSpeaking = false;
    };
    utterance.onerror = () => {
      voiceState.isSpeaking = false;
    };

    if (force && synth.speaking) {
      synth.cancel();
    }

    voiceState.isSpeaking = true;
    voiceState.speakingStartedAt = nowMs;
    if (!isInfo) {
      voiceState.lastTransitionSpokenAt = nowMs;
      voiceState.lastAnnouncedStateKey = key;
    }
    voiceState.lastSpokenText = text;
    if (lastSpokenNote) {
      lastSpokenNote.textContent = `Last spoken: "${text}"`;
    }

    synth.speak(utterance);
    return true;
  } catch (err) {
    voiceState.isSpeaking = false;
    console.warn("Speech synthesis failed:", err);
    return false;
  }
}

function updateVoiceUI() {
  if (!voiceToggleButton || !voiceStatusNote) return;

  if (!voiceSupported) {
    voiceToggleButton.disabled = true;
    voiceToggleButton.setAttribute("aria-pressed", "false");
    voiceToggleButton.textContent = "Voice: Unavailable";
    voiceStatusNote.textContent = "Voice feedback is not supported in this browser.";
    return;
  }

  voiceToggleButton.disabled = false;
  voiceToggleButton.setAttribute("aria-pressed", String(voiceState.enabled));
  voiceToggleButton.textContent = voiceState.enabled ? "Voice: On" : "Voice: Off";
  voiceStatusNote.textContent = voiceState.enabled
    ? "Voice coaching is on (speaks once per posture change, stays silent while unchanged)."
    : "Voice coaching is muted. Turn it on to hear posture cues.";
}

function toggleVoiceFeedback() {
  if (!voiceSupported) return;
  voiceState.enabled = !voiceState.enabled;
  if (!voiceState.enabled) {
    window.speechSynthesis.cancel();
    voiceState.isSpeaking = false;
  } else {
    voiceState.lastAnnouncedStateKey = null;
    speakFeedback("voice_enabled", "Voice feedback enabled.", Date.now(), { force: true, isInfo: true });
  }
  updateVoiceUI();
}

function enterTrainerMode() {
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

  requestAnimationFrame(syncCameraLayout);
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

function renderPausedAssessmentUI(message, badgeText = "Checking posture...") {
  assessmentBadge.className = "assessment-badge state-paused";
  assessmentBadge.textContent = badgeText;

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
    if (detail) detail.textContent = "Checking...";
    if (pill) {
      pill.className = "criterion-pill state-paused";
      pill.textContent = "—";
    }
  }
}

function renderActiveAssessmentUI(evaluation, stableFeedback) {
  const badgeLabels = {
    pass: "Correct Posture",
    attention: "Incorrect Posture",
    paused: "Checking posture..."
  };

  assessmentBadge.className = `assessment-badge state-${evaluation.overallStatus}`;
  assessmentBadge.textContent = badgeLabels[evaluation.overallStatus] || "Checking posture...";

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
      secondaryIssuesEl.hidden = false;
      secondaryIssuesEl.textContent = `Also detected: ${evaluation.secondaryLabels.join(", ")}.`;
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
    if (detail) detail.textContent = item.detail;
    if (pill) {
      pill.className = `criterion-pill state-${item.status}`;
      pill.textContent = item.pill;
    }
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

    statusText.textContent = "Camera active. Stand where your full body is visible.";
    updateBodyUI(
      "none",
      "Checking body...",
      "Step back until your head, shoulders, hips, knees, ankles, and feet fit in the frame."
    );
    resetAssessment(POSTURE_MESSAGES.fullBodyMissing);
    startButton.textContent = "Tracking Active";
    speakFeedback(
      "camera_ready",
      "Camera active.",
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

      let activeStates = null;

      if (visibility.isFullBody) {
        statusText.textContent = "Body detected! Pose tracking is working.";
        updateBodyUI(
          "full",
          "Full body detected",
          "Great! Your entire body is clearly visible from head to feet.",
          visibility.regions
        );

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
          renderActiveAssessmentUI(evaluation, stableFeedback);
          if (assessmentState.activeFeedbackKey !== "checking") {
            speakFeedback(assessmentState.activeFeedbackKey, stableFeedback.text, Date.now());
          }
        } else {
          resetAssessment(POSTURE_MESSAGES.checking);
        }
      } else {
        const missingText = formatList(visibility.missingLabels);
        const lowerMissing =
          !visibility.regions.knees ||
          !visibility.regions.ankles ||
          !visibility.regions.feet;
        const tip = !visibility.regions.head && lowerMissing
          ? " Step farther back from the camera."
          : lowerMissing
            ? " Step back or tilt the camera slightly down."
            : !visibility.regions.head
              ? " Step back or tilt the camera slightly up."
              : " Make sure nothing blocks your view.";

        statusText.textContent = "Partial body detected. Adjust your position.";
        updateBodyUI(
          "partial",
          "Full body not visible",
          `Cannot clearly see your ${missingText}.${tip}`,
          visibility.regions
        );
        resetAssessment(POSTURE_MESSAGES.fullBodyMissing);
        speakFeedback("full_body_missing", POSTURE_MESSAGES.fullBodyMissing, Date.now());
      }

      drawSkeleton(landmarks, activeStates);
    } else {
      statusText.textContent = "No body detected. Move into the camera frame.";
      updateBodyUI(
        "none",
        "No body detected",
        POSTURE_MESSAGES.fullBodyMissing
      );
      resetAssessment(POSTURE_MESSAGES.fullBodyMissing);
      speakFeedback("full_body_missing", POSTURE_MESSAGES.fullBodyMissing, Date.now());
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

initSetupInstructions();
updateVoiceUI();
renderSessionTimer();
