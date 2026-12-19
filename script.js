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

let poseLandmarker;
let lastVideoTime = -1;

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

function syncCameraLayout() {
  if (video.videoWidth > 0 && video.videoHeight > 0) {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ratio = video.videoWidth / video.videoHeight;
    cameraBox.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
    cameraBox.style.setProperty("--cam-ratio", ratio.toFixed(4));
  }
}

function isLandmarkVisibleAndInFrame(point) {
  return Boolean(
    point &&
    (point.visibility ?? 0) > VISIBILITY_THRESHOLD &&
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

function updateBodyUI(state, badgeText, messageText, regionMap = null) {
  bodyStatus.className = `body-badge state-${state}`;
  bodyStatus.textContent = badgeText;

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

async function startApp() {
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

    statusText.textContent = "Camera active. Stand where your full body is visible.";
    updateBodyUI(
      "none",
      "Checking body...",
      "Step back until your head, shoulders, hips, knees, ankles, and feet fit in the frame."
    );
    startButton.textContent = "Tracking Active";

    requestAnimationFrame(detectPose);

  } catch (error) {
    console.error(error);
    statusText.textContent = "Error: " + error.message;
    updateBodyUI(
      "idle",
      "Camera unavailable",
      "Allow camera permission and click Start to try again."
    );
    startButton.disabled = false;
  }
}

function detectPose() {
  if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
    lastVideoTime = video.currentTime;

    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      syncCameraLayout();
    }

    const result = poseLandmarker.detectForVideo(
      video,
      performance.now()
    );

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (result.landmarks && result.landmarks.length > 0) {
      const landmarks = result.landmarks[0];
      drawSkeleton(landmarks);

      const visibility = evaluateBodyVisibility(landmarks);

      if (visibility.isFullBody) {
        statusText.textContent = "Body detected! Pose tracking is working.";
        updateBodyUI(
          "full",
          "Full body detected",
          "Great! Your entire body is clearly visible from head to feet.",
          visibility.regions
        );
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
      }
    } else {
      statusText.textContent = "No body detected. Move into the camera frame.";
      updateBodyUI(
        "none",
        "No body detected",
        "Move into the camera frame and stand far enough back so your entire body is visible."
      );
    }
  }

  requestAnimationFrame(detectPose);
}

function drawSkeleton(landmarks) {
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#36e27b";
  ctx.fillStyle = "#ffcf40";

  for (const [start, end] of connections) {
    const a = landmarks[start];
    const b = landmarks[end];

    if (a.visibility > 0.5 && b.visibility > 0.5) {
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
startButton.addEventListener("click", startApp);