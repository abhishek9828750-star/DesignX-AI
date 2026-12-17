let selectedMode = "photo";
let selectedFile = null;
let brightness = 100;
let contrast = 100;
let saturation = 100;
let rotation = 0;

const media = document.getElementById("media");
const preview = document.getElementById("preview");
const results = document.getElementById("results");

function openStudio(mode) {
  selectedMode = mode;
  document.getElementById("editor").scrollIntoView({
    behavior: "smooth"
  });

  media.accept = mode === "photo"
    ? "image/*"
    : "image/*,video/*";
}

media.addEventListener("change", function () {
  preview.innerHTML = "";
  results.innerHTML = "";

  Array.from(media.files).forEach(file => {
    const url = URL.createObjectURL(file);

    const element = document.createElement(
      file.type.startsWith("video") ? "video" : "img"
    );

    element.src = url;

    if (element.tagName === "VIDEO") {
      element.controls = true;
    }

    preview.appendChild(element);

    if (file.type.startsWith("image/")) {
      selectedFile = file;
      showPhotoEditor(url);
    }
  });
});

function showPhotoEditor(url) {
  results.innerHTML = `
    <h2>Photo Editor</h2>

    <canvas id="photoCanvas"
      style="max-width:100%;margin:15px 0;border-radius:12px;">
    </canvas>

    <label>Brightness</label>
    <input type="range" min="0" max="200" value="100"
      oninput="brightness=+this.value;drawPhoto()">

    <label>Contrast</label>
    <input type="range" min="0" max="200" value="100"
      oninput="contrast=+this.value;drawPhoto()">

    <label>Saturation</label>
    <input type="range" min="0" max="200" value="100"
      oninput="saturation=+this.value;drawPhoto()">

    <button onclick="rotatePhoto()">Rotate ↻</button>
    <button onclick="resetPhoto()">Reset</button>
    <button onclick="downloadPhoto()">Download Photo</button>
  `;

  const img = new Image();

  img.onload = function() {
    window.photoImage = img;
    drawPhoto();
  };

  img.src = url;
}

function drawPhoto() {
  const canvas = document.getElementById("photoCanvas");
  if (!canvas || !window.photoImage) return;

  const img = window.photoImage;
  const sideways = Math.abs(rotation) % 180 === 90;

  canvas.width = sideways ? img.height : img.width;
  canvas.height = sideways ? img.width : img.height;

  const ctx = canvas.getContext("2d");

  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(rotation * Math.PI / 180);

  ctx.filter = `brightness(${brightness}%)
    contrast(${contrast}%)
    saturate(${saturation}%)`;

  ctx.drawImage(img, -img.width / 2, -img.height / 2);
  ctx.restore();
}

function rotatePhoto() {
  rotation = (rotation + 90) % 360;
  drawPhoto();
}

function resetPhoto() {
  brightness = 100;
  contrast = 100;
  saturation = 100;
  rotation = 0;
  showPhotoEditor(window.photoImage.src);
}

function downloadPhoto() {
  const canvas = document.getElementById("photoCanvas");
  if (!canvas) return;

  const link = document.createElement("a");
  link.download = "DesignX-AI-Photo.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function generate() {
  if (!media.files.length) {
    alert("Please upload a photo or video!");
    return;
  }

  alert("Your media is ready. More AI editing features are coming soon!");
}
