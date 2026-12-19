
import {
  FilesetResolver,
  PoseLandmarker
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm";

const video = document.getElementById("webcam");
const canvas = document.getElementById("output");
const ctx = canvas.getContext("2d");
const statusText = document.getElementById("status");
const startButton = document.getElementById("startButton");

let poseLandmarker;
let lastVideoTime = -1;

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

async function startApp() {
  startButton.disabled = true;
  statusText.textContent = "Loading pose detection model...";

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

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    statusText.textContent = "Camera active. Stand where your full body is visible.";
    startButton.textContent = "Tracking Active";

    requestAnimationFrame(detectPose);

  } catch (error) {
    console.error(error);
    statusText.textContent = "Error: " + error.message;
    startButton.disabled = false;
  }
}

function detectPose() {
  if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
    lastVideoTime = video.currentTime;

    const result = poseLandmarker.detectForVideo(
      video,
      performance.now()
    );

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (result.landmarks && result.landmarks.length > 0) {
      const landmarks = result.landmarks[0];
      drawSkeleton(landmarks);

      statusText.textContent = "Body detected! Pose tracking is working.";
    } else {
      statusText.textContent = "No body detected. Move into the camera frame.";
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

startButton.addEventListener("click", startApp);
