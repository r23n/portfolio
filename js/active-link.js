const activeLinks = document.querySelectorAll(".navbar-links a[data-section]");
const activeSections = document.querySelectorAll("main section[id]");

let activeLinkTimer;

function settleActiveLink() {
  window.clearTimeout(activeLinkTimer);
  activeLinkTimer = window.setTimeout(function () {
    activeLinkTimer = undefined;
    updateActiveLink();
  }, 150);
}

function updateActiveLink() {
  if (activeLinkTimer !== undefined) {
    settleActiveLink();
    return;
  }

  let current = "";
  const navbar = document.querySelector(".navbar");
  const position = navbar.offsetHeight + window.innerHeight * 0.25;
  activeSections.forEach(function (section) {
    if (section.getBoundingClientRect().top <= position) current = section.id;
  });
  if (!activeSections.length && document.querySelector(".reboot-page"))
    current = "portfolio";

  setActiveLink(current);
}

function setActiveLink(current) {
  activeLinks.forEach(function (link) {
    const active = current !== "" && link.hash === "#" + current;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  document.dispatchEvent(new Event("navbar-active-change"));
}

activeLinks.forEach(function (link) {
  link.addEventListener("click", function (event) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const sectionId = link.hash.slice(1);
    if (link.origin !== location.origin || link.pathname !== location.pathname ||
        !document.getElementById(sectionId)) return;

    setActiveLink(sectionId);
    settleActiveLink();
  });
});

window.addEventListener("scroll", updateActiveLink, { passive: true });
window.addEventListener("resize", updateActiveLink);
updateActiveLink();
