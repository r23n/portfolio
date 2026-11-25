const projectsTrack = document.querySelector(".projects-track");
const projectCards = projectsTrack.querySelectorAll(".projects-collection");
const projectsPrevious = document.querySelector(".projects-previous");
const projectsNext = document.querySelector(".projects-next");
const projectsCurrent = document.querySelector(".projects-current");
const projectsTotal = document.querySelector(".projects-total");
const projectsMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const projectsPageSize = 3;
let projectsVisible = 3;
let projectsLast = 0;
let projectsStep = 0;

function currentProject() {
  if (!projectsStep) return 0;
  return Math.min(projectsLast, Math.round(projectsTrack.scrollLeft / projectsStep));
}

function updateProjectControls() {
  const page = Math.floor(currentProject() / projectsPageSize) + 1;
  projectsCurrent.textContent = String(page).padStart(2, "0");
  projectsPrevious.disabled = projectsTrack.scrollLeft <= 1;
  projectsNext.disabled =
    projectsTrack.scrollWidth - projectsTrack.clientWidth - projectsTrack.scrollLeft <= 1;
}

function sizeProjects() {
  if (!projectsTrack.clientWidth) return;
  projectsVisible = Number(getComputedStyle(projectsTrack).getPropertyValue("--projects-visible"));
  const lastPageCount = projectCards.length % projectsPageSize || projectsPageSize;
  const tail = projectCards.length > projectsPageSize ? Math.max(0, projectsVisible - lastPageCount) : 0;
  projectsTrack.classList.toggle("has-tail", tail > 0);
  projectsTrack.style.setProperty("--projects-tail", tail);
  projectsLast = Math.max(0, projectCards.length + tail - projectsVisible);
  projectsStep = projectCards.length > 1 ? projectCards[1].offsetLeft - projectCards[0].offsetLeft : 0;
  updateProjectControls();
}

function scrollProjects(direction) {
  const current = currentProject();
  const pageStart = Math.floor(current / projectsPageSize) * projectsPageSize;
  const boundary = direction > 0 ? pageStart + projectsPageSize : current === pageStart ? pageStart - projectsPageSize : pageStart;
  const step = current + direction * projectsVisible;
  const target = direction > 0 ? Math.min(step, boundary, projectsLast) : Math.max(step, boundary, 0);
  projectsTrack.scrollTo({
    left: projectCards[target].offsetLeft - projectCards[0].offsetLeft,
    behavior: projectsMotion.matches ? "instant" : "smooth",
  });
}

if (projectCards.length) {
  projectsTotal.textContent = " / " + String(Math.ceil(projectCards.length / projectsPageSize)).padStart(2, "0");
  projectsPrevious.addEventListener("click", function () {
    scrollProjects(-1);
  });
  projectsNext.addEventListener("click", function () {
    scrollProjects(1);
  });
  projectsTrack.addEventListener("scroll", updateProjectControls, { passive: true });
  projectsTrack.addEventListener("keydown", function (event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    scrollProjects(event.key === "ArrowRight" ? 1 : -1);
  });
  window.addEventListener("resize", sizeProjects);
  if ("ResizeObserver" in window) new ResizeObserver(sizeProjects).observe(projectsTrack);
  sizeProjects();
  document.getElementById("projects").classList.add("projects-ready");
}
