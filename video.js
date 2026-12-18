"use strict";

const videoInput = document.getElementById("videoInput");
const musicInput = document.getElementById("musicInput");
const video = document.getElementById("videoPreview");
const placeholder = document.getElementById("videoPlaceholder");
const speedControl = document.getElementById("speedControl");
const speedValue = document.getElementById("speedValue");
const filterSelect = document.getElementById("videoFilter");
const startInput = document.getElementById("startTime");
const endInput = document.getElementById("endTime");
const startValue = document.getElementById("startValue");
const endValue = document.getElementById("endValue");
const exportBtn = document.getElementById("exportBtn");

let videoURL = null;
let musicURL = null;
let exporting = false;

videoInput.addEventListener("change", () => {
  const file = videoInput.files[0];
  if (!file || !file.type.startsWith("video/")) {
    alert("Please select a video.");
    return;
  }

  if (videoURL) URL.revokeObjectURL(videoURL);
  videoURL = URL.createObjectURL(file);
  video.src = videoURL;
  video.hidden = false;
  placeholder.style.display = "none";
  video.load();
});

video.addEventListener("loadedmetadata", () => {
  startInput.max = video.duration;
  endInput.max = video.duration;
  startInput.value = 0;
  endInput.value = video.duration;
  startValue.textContent = "0 sec";
  endValue.textContent = video.duration.toFixed(1) + " sec";
  exportBtn.disabled = false;
});

musicInput.addEventListener("change", () => {
  const file = musicInput.files[0];
  if (!file || !file.type.startsWith("audio/")) {
    alert("Please select an audio file.");
    return;
  }

  if (musicURL) URL.revokeObjectURL(musicURL);
  musicURL = URL.createObjectURL(file);
  alert("Music selected successfully!");
});

function setSpeed(speed) {
  speedControl.value = speed;
  video.playbackRate = speed;
  speedValue.textContent = speed + "x";
}

speedControl.addEventListener("input", () => {
  setSpeed(Number(speedControl.value));
});

filterSelect.addEventListener("change", () => {
  video.style.filter = filterSelect.value;
});

startInput.addEventListener("input", () => {
  let start = Number(startInput.value);
  let end = Number(endInput.value);

  if (start >= end) {
    start = Math.max(0, end - 0.1);
    startInput.value = start;
  }

  startValue.textContent = start.toFixed(1) + " sec";
  video.currentTime = start;
});

endInput.addEventListener("input", () => {
  let end = Number(endInput.value);
  let start = Number(startInput.value);

  if (end <= start) {
    end = Math.min(video.duration, start + 0.1);
    endInput.value = end;
  }

  endValue.textContent = end.toFixed(1) + " sec";
});

video.addEventListener("timeupdate", () => {
  if (!exporting && video.currentTime >= Number(endInput.value)) {
    video.pause();
  }
});

function resetVideo() {
  if (!video.src) {
    alert("Upload a video first.");
    return;
  }

  video.pause();
  video.currentTime = 0;
  setSpeed(1);
  filterSelect.value = "none";
  video.style.filter = "none";
  startInput.value = 0;
  endInput.value = video.duration;
  startValue.textContent = "0 sec";
  endValue.textContent = video.duration.toFixed(1) + " sec";
}

function getMimeType() {
  const types = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm"
  ];

  return types.find(type => MediaRecorder.isTypeSupported(type)) || "";
}

async function exportVideo() {
  if (!video.src) {
    alert("Upload a video first.");
    return;
  }

  if (!window.MediaRecorder || !video.captureStream) {
    alert("Video export is not supported in this browser. Try Chrome.");
    return;
  }

  if (exporting) return;

  exporting = true;
  exportBtn.disabled = true;
  exportBtn.textContent = "Processing...";

  const start = Number(startInput.value);
  const end = Number(endInput.value);
  const oldTime = video.currentTime;
  const oldSpeed = video.playbackRate;
  const wasMuted = video.muted;

  let stream = null;
  let recorder = null;
  let chunks = [];

  try {
    video.pause();
    video.currentTime = start;

    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Video seek timeout")), 10000);
      video.addEventListener("seeked", () => {
        clearTimeout(timer);
        resolve();
      }, { once: true });
    });

    const type = getMimeType();
    stream = video.captureStream();

    recorder = type
      ? new MediaRecorder(stream, { mimeType: type })
      : new MediaRecorder(stream);

    recorder.ondataavailable = event => {
      if (event.data.size > 0) chunks.push(event.data);
    };

    const finished = new Promise((resolve, reject) => {
      recorder.onstop = resolve;
      recorder.onerror = () => reject(new Error("Recording failed"));
    });

    recorder.start(500);

    video.muted = false;
    await video.play();

    await new Promise((resolve, reject) => {
      const check = () => {
        if (video.currentTime >= end || video.ended) {
          video.pause();
          resolve();
        } else if (video.error) {
          reject(new Error("Video playback failed"));
        } else {
          requestAnimationFrame(check);
        }
      };
      check();
    });

    if (recorder.state !== "inactive") recorder.stop();
    await finished;

    const blob = new Blob(chunks, {
      type: recorder.mimeType || "video/webm"
    });

    if (!blob.size) throw new Error("No video data created");

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "DesignX-AI-Edited-Video.webm";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 60000);

    alert("Video exported! Check your Downloads folder.");
  } catch (error) {
    if (recorder && recorder.state !== "inactive") recorder.stop();
    alert("Export failed: " + error.message);
  } finally {
    video.pause();
    video.playbackRate = oldSpeed;
    video.muted = wasMuted;
    video.currentTime = Math.min(oldTime, video.duration || 0);

    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    exporting = false;
    exportBtn.disabled = false;
    exportBtn.textContent = "⬇ Export Video";
  }
}
