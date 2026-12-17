
let selectedMode = "photo";

function openStudio(mode) {
  selectedMode = mode;

  document.querySelector("#editor").scrollIntoView({
    behavior: "smooth"
  });

  document.querySelector("#media").accept =
    mode === "photo" ? "image/*" : "image/*,video/*";
}

const media = document.querySelector("#media");

media.addEventListener("change", function () {
  const preview = document.querySelector("#preview");
  preview.innerHTML = "";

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
  });
});

function generate() {
  if (!media.files.length) {
    alert("Please upload photos or videos first!");
    return;
  }

  alert("Media uploaded! AI editing engine coming soon.");
}
