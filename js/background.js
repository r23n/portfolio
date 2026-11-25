const siteBackground = document.createElement("div");
siteBackground.className = "site-background";
siteBackground.setAttribute("aria-hidden", "true");
document.body.prepend(siteBackground);
const backgroundPhone = window.matchMedia("(max-width: 600px)");
const backgroundMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function createBackground() {
  siteBackground.replaceChildren();
  const starCount = backgroundPhone.matches ? 32 : 72;
  for (let index = 0; index < starCount; index++) {
    const star = document.createElement("span");
    star.className = "background-star";
    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 100 + "%";
    star.style.setProperty("--background-size", 1 + Math.random() * 2 + "px");
    star.style.setProperty("--background-duration", 6 + Math.random() * 4 + "s");
    star.style.setProperty("--background-delay", -Math.random() * 10 + "s");
    siteBackground.append(star);
  }
  const shootingStar = document.createElement("span");
  shootingStar.className = "background-shooting-star";
  siteBackground.append(shootingStar);
}

function updateBackground() {
  siteBackground.classList.toggle(
    "is-paused",
    document.hidden || backgroundMotion.matches,
  );
}

createBackground();
backgroundPhone.addEventListener("change", createBackground);
backgroundMotion.addEventListener("change", updateBackground);
document.addEventListener("visibilitychange", updateBackground);
updateBackground();
