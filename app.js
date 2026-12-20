import { SkeletonSmoother } from "./js/smoothing.js";

let landmarker = null;
const videoEl = document.getElementById("videoEl");
const canvasEl = document.getElementById("canvasEl");
const ctx = canvasEl.getContext("2d");
const status = document.getElementById("status");
const btnRun = document.getElementById("btnRun");

const CONNECTIONS = [, [11, 13], [13, 15], [12, 14], [14, 16],
, [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]
];

async function init() {
  try {
    const cdnBase = "https://jsdelivr.net" + "/npm/@mediapipe/tasks-vision@0.10.14";
    const { FilesetResolver, PoseLandmarker } = await import(cdnBase + "/vision_bundle.mjs");

    const vision = await FilesetResolver.forVisionTasks(cdnBase + "/wasm");
    landmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: "https://googleapis.com" + "/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
        delegate: "GPU"
      },
      runningMode: "VIDEO"
    });

    status.innerText = "MediaPipe Pose + One-Euro Smoother ready. Choose a dance video.";
    btnRun.disabled = false;
  } catch (err) {
    console.error("MediaPipe init failed:", err);
    status.innerText = "Error loading MediaPipe model. Check browser console (F12).";
  }
}
