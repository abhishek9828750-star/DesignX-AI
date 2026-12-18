
const videoFiles = document.getElementById("videoFiles");
const videoPreview = document.getElementById("videoPreview");
const videoResult = document.getElementById("videoResult");
const generateButton = document.getElementById("generateVideo");

let selectedImages = [];
let generatedVideoURL = null;

const styles = {
  cinematic: { duration: 3000, filter: "contrast(1.2) saturate(1.2)" },
  reels: { duration: 2000, filter: "saturate(1.5) contrast(1.1)" },
  professional: { duration: 3000, filter: "contrast(1.1) brightness(1.05)" },
  slow: { duration: 4000, filter: "saturate(1.1)" },
  creative: { duration: 2500, filter: "hue-rotate(10deg) saturate(1.5)" }
};

videoFiles.addEventListener("change", function () {
  selectedImages = [];
  videoPreview.innerHTML = "";
  videoResult.innerHTML = "<h3>Your Video Results</h3><p>Select images and create a video.</p>";

  if (generatedVideoURL) {
    URL.revokeObjectURL(generatedVideoURL);
    generatedVideoURL = null;
  }

  Array.from(this.files).forEach(file => {
    if (!file.type.startsWith("image/")) {
      return;
    }

    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = function () {
      selectedImages.push(image);

      const previewImage = document.createElement("img");
      previewImage.src = url;
      previewImage.alt = file.name;

      videoPreview.appendChild(previewImage);
    };

    image.onerror = function () {
      URL.revokeObjectURL(url);
    };

    image.src = url;
  });

  if (!this.files.length) {
    alert("Please select photos first!");
  }
});

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function createVideo() {
  if (selectedImages.length === 0) {
    alert("Please upload at least one photo!");
    return;
  }

  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
    alert("Video recording is not supported in this browser. Please try Chrome.");
    return;
  }

  const styleName = document.getElementById("videoStyle").value;
  const quality = document.getElementById("videoQuality").value;
  const style = styles[styleName];

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = quality === "1080" ? 1920 : 1280;
  canvas.height = quality === "1080" ? 1080 : 720;

  const stream = canvas.captureStream(30);

  let mimeType = "video/webm";

  if (MediaRecorder.isTypeSupported("video/webm;codecs=vp9")) {
    mimeType = "video/webm;codecs=vp9";
  } else if (MediaRecorder.isTypeSupported("video/webm;codecs=vp8")) {
    mimeType = "video/webm;codecs=vp8";
  }

  const recorder = new MediaRecorder(stream, {
    mimeType: mimeType
  });

  const chunks = [];

  recorder.ondataavailable = function (event) {
    if (event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  recorder.onstop = function () {
    const blob = new Blob(chunks, { type: mimeType });

    if (generatedVideoURL) {
      URL.revokeObjectURL(generatedVideoURL);
    }

    generatedVideoURL = URL.createObjectURL(blob);

    stream.getTracks().forEach(track => track.stop());

    showVideoResult(generatedVideoURL);
  };

  recorder.start();

  generateButton.disabled = true;
  generateButton.textContent = "Creating Video... Please Wait";

  let currentImage = 0;

  async function renderImages() {
    for (const image of selectedImages) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.filter = style.filter;

      const scale = Math.min(
        canvas.width / image.width,
        canvas.height / image.height
      );

      const width = image.width * scale;
      const height = image.height * scale;

      ctx.drawImage(
        image,
        (canvas.width - width) / 2,
        (canvas.height - height) / 2,
        width,
        height
      );

      ctx.filter = "none";

      await wait(style.duration);

      currentImage++;
    }

    recorder.stop();

    generateButton.disabled = false;
    generateButton.textContent = "✨ Create My Video";
  }

  renderImages().catch(function (error) {
    console.error(error);

    if (recorder.state !== "inactive") {
      recorder.stop();
    }

    generateButton.disabled = false;
    generateButton.textContent = "✨ Create My Video";

    alert("Video creation failed. Please try again.");
  });
}

function showVideoResult(url) {
  videoResult.innerHTML = "";

  const heading = document.createElement("h3");
  heading.textContent = "Your Video Is Ready!";

  const video = document.createElement("video");
  video.src = url;
  video.controls = true;
  video.playsInline = true;

  const download = document.createElement("a");
  download.href = url;
  download.download = "DesignX-AI-Video.webm";
  download.className = "download-link";
  download.textContent = "⬇ Download Video";

  videoResult.appendChild(heading);
  videoResult.appendChild(video);
  videoResult.appendChild(download);
}

generateButton.addEventListener("click", createVideo);
