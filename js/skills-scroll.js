const skillsTrack = document.querySelector(".skills-track");
const skillsGrid = skillsTrack.querySelector(".skills-grid");
const skillCards = Array.from(skillsGrid.children);
const skillsPrevious = document.querySelector(".skills-previous");
const skillsNext = document.querySelector(".skills-next");
const skillsCurrent = document.querySelector(".skills-current");
const skillsTotal = document.querySelector(".skills-total");
const skillsMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let skillsPerPage = 0;
let skillsPages = [skillsGrid];

function sizeSkillsPages() {
  const style = getComputedStyle(skillsTrack);
  const columns = Number(style.getPropertyValue("--skills-columns"));
  const rows = Number(style.getPropertyValue("--skills-rows"));
  const pageSize = columns * rows;
  if (!pageSize) return;

  if (pageSize !== skillsPerPage) {
    const firstSkill = currentSkillsPage() * skillsPerPage;
    skillsPerPage = pageSize;
    if (skillsPages.length === 1 && skillCards.length <= pageSize) {
      updateSkillsControls();
      document.getElementById("skills").classList.add("skills-ready");
      return;
    }

    skillsPages = [skillsGrid];
    skillsGrid.replaceChildren(...skillCards.slice(0, skillsPerPage));

    for (let start = skillsPerPage; start < skillCards.length; start += skillsPerPage) {
      const page = skillsGrid.cloneNode(false);
      page.append(...skillCards.slice(start, start + skillsPerPage));
      skillsPages.push(page);
    }

    skillsTrack.replaceChildren(...skillsPages);
    skillsTotal.textContent = " / " + String(skillsPages.length).padStart(2, "0");
    skillsTrack.scrollTo({
      left: skillsPageLeft(Math.floor(firstSkill / skillsPerPage)),
      behavior: "instant",
    });
  }

  updateSkillsControls();
  document.getElementById("skills").classList.add("skills-ready");
}

function skillsPageLeft(index) {
  return skillsPages[index].offsetLeft - skillsPages[0].offsetLeft;
}

function currentSkillsPage() {
  const lastSkillsPage = skillsPages.length - 1;
  const step = lastSkillsPage ? skillsPageLeft(1) : 0;
  return step ? Math.min(lastSkillsPage, Math.round(skillsTrack.scrollLeft / step)) : 0;
}

function updateSkillsControls() {
  skillsCurrent.textContent = String(currentSkillsPage() + 1).padStart(2, "0");
  skillsPrevious.disabled = skillsTrack.scrollLeft <= 1;
  skillsNext.disabled = skillsPages.length === 1 ||
    skillsTrack.scrollWidth - skillsTrack.clientWidth - skillsTrack.scrollLeft <= 1;
}

function scrollSkills(direction) {
  const target = Math.min(skillsPages.length - 1, Math.max(0, currentSkillsPage() + direction));
  skillsTrack.scrollTo({
    left: skillsPageLeft(target),
    behavior: skillsMotion.matches ? "instant" : "smooth",
  });
}

skillsPrevious.addEventListener("click", function () {
  scrollSkills(-1);
});
skillsNext.addEventListener("click", function () {
  scrollSkills(1);
});
skillsTrack.addEventListener("scroll", updateSkillsControls, { passive: true });
skillsTrack.addEventListener("keydown", function (event) {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  scrollSkills(event.key === "ArrowRight" ? 1 : -1);
});
window.addEventListener("resize", sizeSkillsPages);
window.addEventListener("load", sizeSkillsPages);
if ("ResizeObserver" in window)
  new ResizeObserver(updateSkillsControls).observe(skillsTrack);
sizeSkillsPages();
