
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  console.log("DesignX AI is ready!");

  const cards = document.querySelectorAll(".studio-card");

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      console.log("Opening:", card.innerText);
    });
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js")
        .then(() => console.log("Service Worker registered"))
        .catch((error) => console.log("Service Worker error:", error));
    });
  }
});
