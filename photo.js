"use strict";

const photoInput = document.getElementById("photoInput");
const canvas = document.getElementById("photoCanvas");
const ctx = canvas.getContext("2d");
const placeholder = document.getElementById("placeholder");
const downloadBtn = document.getElementById("downloadBtn");

let originalImage = null;
let rotation = 0;
let flipped = false;
let filterEffect = "none";

const controls = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0
};

photoInput.addEventListener("change", function(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please select an image.");
    return;
  }

  const image = new Image();
  const url = URL.createObjectURL(file);

  image.onload = function() {
    originalImage = image;
    rotation = 0;
    flipped = false;
    filterEffect = "none";
    resetControls();
    placeholder.style.display = "none";
    canvas.style.display = "block";
    downloadBtn.disabled = false;
    renderPhoto();
    URL.revokeObjectURL(url);
  };

  image.onerror = function() {
    alert("Image could not be opened.");
    URL.revokeObjectURL(url);
  };

  image.src = url;
});

function renderPhoto() {
  if (!originalImage) return;

  const width = originalImage.naturalWidth;
  const height = originalImage.naturalHeight;

  const sideways = Math.abs(rotation % 180) === 90;

  canvas.width = sideways ? height : width;
  canvas.height = sideways ? width : height;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(rotation * Math.PI / 180);

  if (flipped) ctx.scale(-1, 1);

  ctx.filter =
    `brightness(${controls.brightness}%) ` +
    `contrast(${controls.contrast}%) ` +
    `saturate(${controls.saturation}%) ` +
    `blur(${controls.blur}px) ` +
    filterEffect;

  ctx.drawImage(
    originalImage,
    -width / 2,
    -height / 2,
    width,
    height
  );

  ctx.restore();
  ctx.filter = "none";
}

function updateSlider(id, suffix) {
  const slider = document.getElementById(id);
  const output = document.getElementById(id + "Value");

  slider.addEventListener("input", function() {
    controls[id] = Number(this.value);
    output.textContent = this.value + suffix;
    renderPhoto();
  });
}

updateSlider("brightness", "%");
updateSlider("contrast", "%");
updateSlider("saturation", "%");
updateSlider("blur", "px");

function setFilter(value, button) {
  filterEffect = value;
  document.querySelectorAll(".filter").forEach(item => {
    item.classList.remove("active");
  });

  if (button) button.classList.add("active");
  renderPhoto();
}

function rotatePhoto() {
  if (!originalImage) return alert("Upload a photo first.");
  rotation = (rotation + 90) % 360;
  renderPhoto();
}

function flipPhoto() {
  if (!originalImage) return alert("Upload a photo first.");
  flipped = !flipped;
  renderPhoto();
}

function cropPhoto() {
  if (!originalImage) return alert("Upload a photo first.");

  const size = Math.min(canvas.width, canvas.height);
  const x = (canvas.width - size) / 2;
  const y = (canvas.height - size) / 2;

  const cropCanvas = document.createElement("canvas");
  cropCanvas.width = size;
  cropCanvas.height = size;

  cropCanvas.getContext("2d").drawImage(
    canvas,
    x, y, size, size,
    0, 0, size, size
  );

  originalImage = new Image();
  originalImage.onload = function() {
    rotation = 0;
    flipped = false;
    filterEffect = "none";
    resetControls();
    renderPhoto();
  };

  originalImage.src = cropCanvas.toDataURL("image/png");
}

function resetControls() {
  controls.brightness = 100;
  controls.contrast = 100;
  controls.saturation = 100;
  controls.blur = 0;

  Object.keys(controls).forEach(id => {
    document.getElementById(id).value = controls[id];

    document.getElementById(id + "Value").textContent =
      controls[id] + (id === "blur" ? "px" : "%");
  });

  document.querySelectorAll(".filter").forEach(item => {
    item.classList.remove("active");
  });

  const originalButton = document.querySelector(".filter");
  if (originalButton) originalButton.classList.add("active");
}

function resetPhoto() {
  if (!originalImage) return alert("Upload a photo first.");

  rotation = 0;
  flipped = false;
  filterEffect = "none";
  resetControls();
  renderPhoto();
}

function downloadPhoto() {
  if (!originalImage) return alert("Upload a photo first.");

  const link = document.createElement("a");
  link.download = "DesignX-AI-Edited-Photo.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}
