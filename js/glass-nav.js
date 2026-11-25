const glassNav = document.querySelector(".glass-nav");
const glassLens = glassNav.querySelector(".glass-nav-lens");
const glassLinks = Array.from(glassNav.querySelectorAll(".glass-nav-link"));
const glassSections = glassLinks.map(function (link) {
  return document.getElementById(link.hash.slice(1));
});
const glassMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const lensPosition = { value: 0, velocity: 0, target: 0 };
const lensTop = { value: 0, velocity: 0, target: 0 };
const lensWidth = { value: 0, velocity: 0, target: 0 };
let glassActive = -1;
let lensFrame;
let glassObserver;
let glassScrollTimer;

function springStep(spring, step, tolerance = 0.1) {
  const force = (spring.target - spring.value) * 300 - spring.velocity * 26;
  spring.velocity += force * step;
  spring.value += spring.velocity * step;
  if (Math.abs(spring.target - spring.value) >= tolerance || Math.abs(spring.velocity) >= tolerance)
    return false;
  spring.value = spring.target;
  spring.velocity = 0;
  return true;
}

function drawLens() {
  const stretch = Math.min(2, Math.abs(lensPosition.velocity) * 0.006);
  const width = lensWidth.value + stretch;
  glassLens.style.width = width + "px";
  glassLens.style.transform = "translate(" + (lensPosition.value - width / 2) + "px, " + lensTop.value + "px)";
}

function moveLens(immediate) {
  const link = glassLinks[glassActive];
  if (!link.offsetWidth) return;
  lensPosition.target = link.offsetLeft + link.offsetWidth / 2;
  const inset = parseFloat(getComputedStyle(glassNav).getPropertyValue("--size-1px"));
  lensTop.target = link.offsetTop + inset;
  lensWidth.target = link.offsetWidth - 2 * inset;
  glassLens.style.height = link.offsetHeight - 2 * inset + "px";
  cancelAnimationFrame(lensFrame);

  if (immediate || glassMotion.matches) {
    lensPosition.value = lensPosition.target;
    lensTop.value = lensTop.target;
    lensWidth.value = lensWidth.target;
    lensPosition.velocity = lensTop.velocity = lensWidth.velocity = 0;
    drawLens();
    return;
  }

  let previous = performance.now();
  function animateLens(time) {
    const step = Math.min((time - previous) / 1000, 1 / 60);
    previous = time;
    const positionSettled = springStep(lensPosition, step);
    const topSettled = springStep(lensTop, step);
    const widthSettled = springStep(lensWidth, step);
    drawLens();
    if (!positionSettled || !topSettled || !widthSettled) lensFrame = requestAnimationFrame(animateLens);
  }
  lensFrame = requestAnimationFrame(animateLens);
}

function selectGlassLink(index) {
  if (index === glassActive) return;
  const first = glassActive === -1;
  glassActive = index;
  glassLinks.forEach(function (link, linkIndex) {
    if (linkIndex === index) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  moveLens(first);
}

function followGlassSections() {
  if (glassScrollTimer !== undefined) return;
  const middle = innerHeight / 2;
  let closest = 0;
  let distance = Infinity;
  glassSections.forEach(function (section, index) {
    const bounds = section.getBoundingClientRect();
    const gap = Math.max(bounds.top - middle, middle - bounds.bottom, 0);
    if (gap < distance) {
      distance = gap;
      closest = index;
    }
  });
  selectGlassLink(closest);
}

function waitForGlassScroll() {
  clearTimeout(glassScrollTimer);
  glassScrollTimer = setTimeout(function () {
    glassScrollTimer = undefined;
    followGlassSections();
  }, 150);
}

function observeGlassSections() {
  if (glassObserver) glassObserver.disconnect();
  if ("IntersectionObserver" in window) {
    const inset = Math.max(0, Math.floor(innerHeight / 2) - 1);
    glassObserver = new IntersectionObserver(followGlassSections, {
      rootMargin: "-" + inset + "px 0px -" + inset + "px 0px",
    });
    glassSections.forEach(function (section) {
      glassObserver.observe(section);
    });
  }
  followGlassSections();
  moveLens(true);
}

glassLinks.forEach(function (link, index) {
  const icon = link.querySelector(".glass-nav-icon");
  function updateBadge() {
    if (link.dataset.badge) icon.dataset.badge = link.dataset.badge;
    else delete icon.dataset.badge;
  }
  new MutationObserver(updateBadge).observe(link, { attributes: true, attributeFilter: ["data-badge"] });
  updateBadge();

  let pressed = false;
  let pressFrame;

  link.addEventListener("click", function (event) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    if (link === portfolioGlassLink && mobileGlassNav.matches && glassNav.classList.contains("is-open")) {
      event.preventDefault();
      setPortfolioMenu(portfolioGlassMenu.hidden);
      moveLens(true);
      return;
    }
    selectGlassLink(index);
    waitForGlassScroll();
    closeGlassMenu();
  });

  link.addEventListener("pointerdown", function (event) {
    if (glassMotion.matches || event.button !== 0) return;
    cancelAnimationFrame(pressFrame);
    pressed = true;
    const pressTime = getComputedStyle(glassNav).getPropertyValue("--glass-nav-press-time");
    link.style.transitionProperty = "color, scale";
    link.style.transitionDuration = "var(--glass-nav-color-time), " + pressTime;
    link.style.transitionTimingFunction = "ease, ease-out";
    link.style.scale = "0.9";
  });

  function releaseGlassLink() {
    if (!pressed) return;
    pressed = false;
    const scale = { value: parseFloat(getComputedStyle(link).scale) || 1, velocity: 0, target: 1 };
    link.style.transitionProperty = "";
    link.style.transitionDuration = "";
    link.style.transitionTimingFunction = "";
    if (glassMotion.matches) {
      link.style.scale = "";
      return;
    }
    let previous = performance.now();
    function animateRelease(time) {
      const step = Math.min((time - previous) / 1000, 1 / 60);
      previous = time;
      const settled = springStep(scale, step, 0.001);
      link.style.scale = scale.value;
      if (!settled) pressFrame = requestAnimationFrame(animateRelease);
      else link.style.scale = "";
    }
    pressFrame = requestAnimationFrame(animateRelease);
  }

  link.addEventListener("pointerup", releaseGlassLink);
  link.addEventListener("pointerleave", releaseGlassLink);
  link.addEventListener("pointercancel", releaseGlassLink);
  glassMotion.addEventListener("change", function () {
    cancelAnimationFrame(pressFrame);
    releaseGlassLink();
    link.style.scale = "";
  });
});

window.addEventListener("scroll", function () {
  if (glassScrollTimer !== undefined) waitForGlassScroll();
  else if (!glassObserver) followGlassSections();
}, { passive: true });
window.addEventListener("resize", function (event) {
  if (event.isTrusted) observeGlassSections();
});
window.addEventListener("load", observeGlassSections);
if (document.fonts) document.fonts.ready.then(function () {
  moveLens(true);
});
glassMotion.addEventListener("change", function () {
  moveLens(true);
});

const glassMenu = document.querySelector(".navbar-menu");
const mobileGlassNav = matchMedia("(max-width: 600px)");
const portfolioGlassLink = glassNav.querySelector('a[href="#portfolio"]');
const portfolioGlassMenu = document.getElementById("navbar-portfolio-menu");
const projectsGlassMenu = document.getElementById("navbar-projects-menu");
const projectsGlassToggle = document.querySelector(".navbar-projects-toggle");

function setProjectsMenu(open) {
  projectsGlassMenu.hidden = !open;
  projectsGlassToggle.setAttribute("aria-expanded", String(open));
}

function setPortfolioMenu(open) {
  if (!open) setProjectsMenu(false);
  portfolioGlassMenu.hidden = !open;
  portfolioGlassLink.setAttribute("aria-expanded", String(open));
}

function syncPortfolioMenu() {
  setPortfolioMenu(false);
  if (mobileGlassNav.matches) {
    portfolioGlassLink.setAttribute("aria-controls", portfolioGlassMenu.id);
  } else {
    portfolioGlassLink.removeAttribute("aria-expanded");
    portfolioGlassLink.removeAttribute("aria-controls");
  }
}

syncPortfolioMenu();
mobileGlassNav.addEventListener("change", function () {
  closeGlassMenu();
  syncPortfolioMenu();
});

function closeGlassMenu() {
  glassNav.classList.remove("is-open");
  glassMenu.setAttribute("aria-expanded", "false");
  if (mobileGlassNav.matches) setPortfolioMenu(false);
}

glassMenu.addEventListener("click", function () {
  if (glassNav.classList.contains("is-open")) {
    closeGlassMenu();
    return;
  }
  glassNav.classList.add("is-open");
  glassMenu.setAttribute("aria-expanded", "true");
  moveLens(true);
});
glassNav.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && glassNav.classList.contains("is-open")) {
    closeGlassMenu();
    glassMenu.focus();
  }
});
projectsGlassToggle.addEventListener("click", function () {
  setProjectsMenu(projectsGlassMenu.hidden);
  moveLens(true);
});
portfolioGlassMenu.addEventListener("click", function (event) {
  if (!event.target.closest("a") || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  selectGlassLink(glassLinks.indexOf(portfolioGlassLink));
  waitForGlassScroll();
  closeGlassMenu();
});
document.querySelector(".navbar-talk").addEventListener("click", closeGlassMenu);
glassNav.querySelector(".navbar-download").addEventListener("click", closeGlassMenu);

document.querySelector(".navbar").classList.add("navbar-ready");
observeGlassSections();
