const journeyScroller = document.querySelector(".journey-scroll");
const journeyWindow = document.querySelector(".journey-window");
const journeySection = document.querySelector("#journey");
const journeyTimeline = document.querySelector(".journey-timeline");
const journeyItems = document.querySelectorAll(".journey-item");
const journeyStartItem = Array.from(journeyItems).find(function (item) {
  const badge = item.querySelector(".journey-badge");
  return badge && badge.textContent.trim() === "in progress";
});
const journeyStartCard = journeyStartItem?.querySelector(".journey-card");
const journeyPrevious = document.querySelector(".journey-previous");
const journeyNext = document.querySelector(".journey-next");
const journeyCurrent = document.querySelector(".journey-current");
const journeyTotal = document.querySelector(".journey-total");
const journeyMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let journeyTarget = 0;
let journeyLast = journeyItems.length - 1;
let journeyMoving = false;
let journeyOpen = false;
let journeyTimer;
let journeyNudgeObserver;

function sizeJourney() {
  if (journeySection.hidden) {
    journeyOpen = false;
    return;
  }

  const width = journeyItems[0].getBoundingClientRect().width;
  if (!width || getComputedStyle(journeyScroller).scrollSnapType === "none") return;

  const viewport = journeyScroller.clientWidth;
  const visible = Math.max(1, Math.floor(viewport / width));
  let start = 0;
  if (journeyStartCard) {
    const card = journeyStartCard.getBoundingClientRect();
    const scroller = journeyScroller.getBoundingClientRect();
    const offset = card.left - scroller.left + journeyScroller.scrollLeft;
    start = Math.max(0, offset + (card.width - viewport) / 2);
  }

  const end = journeyItemLeft(journeyItems.length - 1) + width;
  const space = Math.max(0, viewport - visible * width, start + viewport - end);
  journeyTimeline.style.setProperty("--journey-end-space", space + "px");
  journeyLast = Math.min(journeyItems.length - 1, Math.ceil((journeyMaxScroll() - 1) / width));

  if (!journeyOpen) {
    journeyOpen = true;
    journeyScroller.scrollTo({ left: start, behavior: "instant" });
  }
}

function journeyItemLeft(index) {
  return journeyItems[index].offsetLeft - journeyItems[0].offsetLeft;
}

function journeyMaxScroll() {
  return Math.max(0, journeyScroller.scrollWidth - journeyScroller.clientWidth);
}

function journeyItemSnap(index) {
  return Math.min(journeyItemLeft(index), journeyMaxScroll());
}

function nearestJourneyItem() {
  let nearest = 0;
  let distance = Infinity;
  for (let index = 0; index <= journeyLast; index++) {
    const difference = Math.abs(
      journeyScroller.scrollLeft - journeyItemSnap(index),
    );
    if (difference < distance) {
      distance = difference;
      nearest = index;
    }
  }
  return nearest;
}

function updateJourneyFade(left, remaining) {
  const right = left + journeyScroller.clientWidth;
  let partialLeft = 0;
  let partialRight = 0;

  journeyItems.forEach(function (item, index) {
    const card = item.querySelector(".journey-card");
    const start = journeyItemLeft(index) + card.offsetLeft;
    const end = start + card.offsetWidth;
    if (start < left - 1 && end > left + 1) partialLeft = end - left;
    if (remaining > 1 && start < right - 1 && end > right + 1)
      partialRight = right - start;
  });

  journeyWindow.style.setProperty("--journey-partial-left", partialLeft + "px");
  journeyWindow.style.setProperty("--journey-partial-right", partialRight + "px");
}

function updateJourneyControls() {
  const left = journeyScroller.scrollLeft;
  const remaining = journeyMaxScroll() - left;
  const first = nearestJourneyItem();
  journeyCurrent.textContent = String(first + 1).padStart(2, "0");
  journeyPrevious.disabled = left <= 1;
  journeyNext.disabled = remaining <= 1;
  if (journeyNext.disabled) journeyNext.classList.remove("is-nudging");
  updateJourneyFade(left, remaining);
}

function finishJourneyScroll() {
  journeyMoving = false;
  journeyTarget = nearestJourneyItem();
  updateJourneyControls();
}

function handleJourneyScroll() {
  updateJourneyControls();
  clearTimeout(journeyTimer);
  journeyTimer = setTimeout(finishJourneyScroll, 150);
}

function scrollJourney(direction) {
  const current = journeyMoving ? journeyTarget : nearestJourneyItem();
  journeyTarget = Math.max(0, Math.min(journeyLast, current + direction));
  journeyMoving = !journeyMotion.matches;
  journeyScroller.scrollTo({
    left: journeyItemSnap(journeyTarget),
    behavior: journeyMotion.matches ? "auto" : "smooth",
  });
}

function setupJourneyNudge() {
  if (journeyMotion.matches || !("IntersectionObserver" in window)) return;
  journeyNudgeObserver = new IntersectionObserver(
    function (entries) {
      if (
        !entries.some(function (entry) {
          return entry.isIntersecting;
        })
      )
        return;
      journeyNudgeObserver.disconnect();
      if (!journeyMotion.matches && !journeyNext.disabled)
        journeyNext.classList.add("is-nudging");
    },
    { threshold: 1 },
  );
  journeyNudgeObserver.observe(journeyNext);
  journeyNext.addEventListener("animationend", function () {
    journeyNext.classList.remove("is-nudging");
  });
}

if (journeyScroller && journeyItems.length && journeyPrevious && journeyNext) {
  try {
    if (journeyStartCard) {
      const snap = document.createElement("span");
      snap.className = "journey-start-snap";
      snap.setAttribute("aria-hidden", "true");
      journeyStartCard.append(snap);
    }
    journeyTotal.textContent =
      " / " + String(journeyItems.length).padStart(2, "0");
    journeyPrevious.addEventListener("click", function () {
      scrollJourney(-1);
    });
    journeyNext.addEventListener("click", function () {
      scrollJourney(1);
    });
    journeyScroller.addEventListener("scroll", handleJourneyScroll, {
      passive: true,
    });
    journeyScroller.addEventListener("scrollend", finishJourneyScroll);
    ["pointerdown", "wheel"].forEach(function (event) {
      journeyScroller.addEventListener(event, finishJourneyScroll, {
        passive: true,
      });
    });
    journeyScroller.addEventListener("keydown", function (event) {
      finishJourneyScroll();
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      scrollJourney(event.key === "ArrowRight" ? 1 : -1);
    });
    window.addEventListener("resize", function () {
      sizeJourney();
      finishJourneyScroll();
    });
    window.addEventListener("load", function () {
      sizeJourney();
      updateJourneyControls();
    });
    window.addEventListener("pageshow", function (event) {
      if (!event.persisted) return;
      journeyOpen = false;
      sizeJourney();
      finishJourneyScroll();
    });
    if (document.fonts)
      document.fonts.ready.then(function () {
        sizeJourney();
        updateJourneyControls();
      });
    journeyMotion.addEventListener("change", function () {
      if (!journeyMotion.matches) return;
      if (journeyNudgeObserver) journeyNudgeObserver.disconnect();
      journeyNext.classList.remove("is-nudging");
      journeyScroller.scrollTo({
        left: journeyItemSnap(nearestJourneyItem()),
        behavior: "auto",
      });
      finishJourneyScroll();
    });
    sizeJourney();
    updateJourneyControls();
    setupJourneyNudge();
    journeySection.classList.add("journey-ready");
  } catch {
    journeySection.classList.remove("journey-ready");
  }
}
