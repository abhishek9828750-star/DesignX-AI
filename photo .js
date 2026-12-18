
const photoInput = document.getElementById("photoInput");
const canvas = document.getElementById("photoCanvas");
const ctx = canvas.getContext("2d");

const brightnessInput = document.getElementById("brightness");
const contrastInput = document.getElementById("contrast");
const saturationInput = document.getElementById("saturation");

const brightnessValue = document.getElementById("brightnessValue");
const contrastValue = document.getElementById("contrastValue");
const saturationValue = document.getElementById("saturationValue");

const emptyMessage = document.getElementById("emptyMessage");

let originalImage = null;
let rotation = 0;

let brightness = 100;
let contrast = 100;
let saturation = 100;

photoInput.addEventListener("change", function () {
  const file = this.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please select a valid image!");
    return;
  }

  const reader = new FileReader();

  reader.onload = function (event) {
    const image = new Image();

    image.onload = function () {
      originalImage = image;
      rotation = 0;

      brightness = 100;
      contrast = 100;
      saturation = 100;

      brightnessInput.value = 100;
      contrastInput.value = 100;
      saturationInput.value = 100;

      updateValues();
      drawPhoto();
    };

    image.src = event.target.result;
  };

  reader.readAsDataURL(file);
});

function updateValues() {
  brightnessValue.textContent = brightness;
  contrastValue.textContent = contrast;
  saturationValue.textContent = saturation;
}

function drawPhoto() {
  if (!originalImage) return;

  const width = originalImage.width;
  const height = originalImage.height;

  const sideways = Math.abs(rotation) % 180 === 90;

  canvas.width = sideways ? height : width;
  canvas.height = sideways ? width : height;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();

  ctx.translate(canvas.width / 2, canvas.height / 2);

  ctx.rotate(rotation * Math.PI / 180);

  ctx.filter =
    `brightness(${brightness}%) ` +
    `contrast(${contrast}%) ` +
    `saturate(${saturation}%)`;

  ctx.drawImage(
    originalImage,
    -width / 2,
    -height / 2,
    width,
    height
  );

  ctx.restore();

  emptyMessage.style.display = "none";
}

brightnessInput.addEventListener("input", function () {
  brightness = Number(this.value);
  updateValues();
  drawPhoto();
});

contrastInput.addEventListener("input", function () {
  contrast = Number(this.value);
  updateValues();
  drawPhoto();
});

saturationInput.addEventListener("input", function () {
  saturation = Number(this.value);
  updateValues();
  drawPhoto();
});

document.getElementById("rotateButton").addEventListener("click", function () {
  if (!originalImage) {
    alert("Please upload a photo first!");
    return;
  }

  rotation = (rotation + 90) % 360;
  drawPhoto();
});

document.getElementById("resetButton").addEventListener("click", function () {
  if (!originalImage) {
    alert("Please upload a photo first!");
    return;
  }

  brightness = 100;
  contrast = 100;
  saturation = 100;
  rotation = 0;

  brightnessInput.value = 100;
  contrastInput.value = 100;
  saturationInput.value = 100;

  updateValues();
  drawPhoto();
});

document.getElementById("downloadButton").addEventListener("click", function () {
  if (!originalImage) {
    alert("Please upload a photo first!");
    return;
  }

  const link = document.createElement("a");

  link.download = "DesignX-AI-Edited-Photo.png";
  link.href = canvas.toDataURL("image/png");

  link.click();
});
