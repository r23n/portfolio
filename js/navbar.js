const navbarMenu = document.querySelector(".navbar-menu");
const navbarLinks = document.querySelector(".navbar-links");
const navbarPortfolioMenu = navbarLinks.querySelector("#navbar-portfolio-menu");
const navbarPortfolioLink = navbarLinks.querySelector('a[data-section="portfolio"]');
const navbarProjectsMenu = navbarLinks.querySelector("#navbar-projects-menu");
const navbarProjectsToggle = navbarLinks.querySelector(".navbar-projects-toggle");
if (navbarPortfolioLink && navbarPortfolioMenu) {
  navbarPortfolioLink.setAttribute("aria-controls", navbarPortfolioMenu.id);
  navbarPortfolioLink.setAttribute("aria-expanded", "false");
}
const navbarIndicator = document.createElement("span");
navbarIndicator.className = "navbar-indicator";
navbarIndicator.setAttribute("aria-hidden", "true");
navbarIndicator.hidden = true;
navbarLinks.prepend(navbarIndicator);

function updateNavbarIndicator() {
  const active = navbarLinks.querySelector("a.is-active");
  if (!active || !navbarLinks.getClientRects().length) {
    navbarIndicator.hidden = true;
    return;
  }
  navbarIndicator.hidden = false;
  navbarIndicator.style.width = active.offsetWidth + "px";
  navbarIndicator.style.height = active.offsetHeight + "px";
  navbarIndicator.style.transform =
    "translate(" + active.offsetLeft + "px," + active.offsetTop + "px)";
}

function setNavbarProjectsMenu(open) {
  navbarProjectsMenu.hidden = !open;
  navbarProjectsToggle.setAttribute("aria-expanded", String(open));
}

function setNavbarPortfolioMenu(open) {
  navbarPortfolioMenu.hidden = !open;
  navbarPortfolioLink.setAttribute("aria-expanded", String(open));
  if (!open) setNavbarProjectsMenu(false);
}

function closeNavbarMenu() {
  navbarLinks.classList.remove("is-open");
  navbarMenu.setAttribute("aria-expanded", "false");
  if (navbarPortfolioMenu) setNavbarPortfolioMenu(false);
}

navbarMenu.addEventListener("click", function () {
  if (navbarLinks.classList.contains("is-open") && navbarPortfolioMenu) {
    closeNavbarMenu();
  } else {
    const open = navbarLinks.classList.toggle("is-open");
    navbarMenu.setAttribute("aria-expanded", String(open));
    if (open && navbarProjectsMenu?.querySelector('[aria-current="page"]')) {
      setNavbarPortfolioMenu(true);
      setNavbarProjectsMenu(true);
    }
  }
  updateNavbarIndicator();
});
document.querySelectorAll(".navbar-links a, .navbar-actions .navbar-talk").forEach(function (link) {
  link.addEventListener("click", function (event) {
    if (link === navbarPortfolioLink && navbarPortfolioMenu && navbarLinks.classList.contains("is-open")) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      setNavbarPortfolioMenu(navbarPortfolioMenu.hidden);
      updateNavbarIndicator();
    } else {
      closeNavbarMenu();
    }
  });
});
if (navbarProjectsToggle) {
  navbarProjectsToggle.addEventListener("click", function () {
    setNavbarProjectsMenu(navbarProjectsMenu.hidden);
    updateNavbarIndicator();
  });
}
navbarLinks.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeNavbarMenu();
    navbarMenu.focus();
  }
});
document.addEventListener("navbar-active-change", updateNavbarIndicator);
window.addEventListener("resize", updateNavbarIndicator);
window.addEventListener("load", updateNavbarIndicator);
if (document.fonts) document.fonts.ready.then(updateNavbarIndicator);
document.querySelector(".navbar").classList.add("navbar-ready");
updateNavbarIndicator();
