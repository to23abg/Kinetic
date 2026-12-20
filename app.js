import { FilesetResolver, PoseLandmarker } from "./vendor/vision_bundle.mjs";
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
    const vision = await FilesetResolver.forVisionTasks("./vendor/wasm");
    landmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: "./vendor/pose_landmarker_lite.task",
        delegate: "CPU"
      },
      runningMode: "VIDEO"
    });
    status.innerText = "✅ MediaPipe Pose + One-Euro Smoother ready. Choose a dance video.";
    btnRun.disabled = false;
  } catch (err) {
    console.error("MediaPipe init failed:", err);
    status.innerText = "❌ Error: " + err.message;
  }
}

document.getElementById("uploadVideo").onchange = (e) => {
  if (e.target.files[0]) {
    videoEl.src = URL.createObjectURL(e.target.files[0]);
    status.innerText = "Video loaded. Click 'Extract Body Landmarks' to run.";
  }
};

btnRun.onclick = () => {
  if (!videoEl.src) {
    status.innerText = "Please choose a video file first.";
    return;
  }

  const smoother = new SkeletonSmoother(30);
  const smoothedFrames = [];
  let lastVideoTime = -1;

  videoEl.currentTime = 0;
  videoEl.play();

  const processFrame = () => {
    if (videoEl.paused || videoEl.ended) {
      status.innerText = `✅ Complete! Extracted & smoothed 33 landmarks across ${smoothedFrames.length} frames.`;
      console.log("Smoothed Frame 0:", smoothedFrames[0]);
      return;
    }

    const t = videoEl.currentTime;
    if (t > lastVideoTime) {
      lastVideoTime = t;
      const res = landmarker.detectForVideo(videoEl, performance.now());
      ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);

      if (res.landmarks && res.landmarks.length > 0) {
        const cleanPose = smoother.smoothFrame(res.landmarks[0], t);
        smoothedFrames.push(cleanPose);

        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 3;
        CONNECTIONS.forEach(([a, b]) => {
          ctx.beginPath();
          ctx.moveTo(cleanPose[a].x * canvasEl.width, cleanPose[a].y * canvasEl.height);
          ctx.lineTo(cleanPose[b].x * canvasEl.width, cleanPose[b].y * canvasEl.height);
          ctx.stroke();
        });

        cleanPose.forEach((pt) => {
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(pt.x * canvasEl.width, pt.y * canvasEl.height, 4, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }

    videoEl.requestVideoFrameCallback(processFrame);
  };

  videoEl.requestVideoFrameCallback(processFrame);
};

init();
