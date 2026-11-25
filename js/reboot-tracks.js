const rebootTrackBar = document.querySelector(".reboot-track-tabs");
const rebootTrackTabs = Array.from(rebootTrackBar.querySelectorAll('[role="tab"]'));
const rebootTrackLens = rebootTrackBar.querySelector(".portfolio-tab-lens");
const rebootTrackPanels = document.querySelectorAll(".tracker-panel[data-track]");
const rebootProjectLists = document.querySelectorAll(".reboot-list[data-track]");
let rebootTrackTab;

function positionRebootTrackLens() {
  rebootTrackLens.style.width = rebootTrackTab.offsetWidth - 2 + "px";
  rebootTrackLens.style.height = rebootTrackTab.offsetHeight - 2 + "px";
  rebootTrackLens.style.transform =
    "translate(" + (rebootTrackTab.offsetLeft + 1) + "px, " +
    (rebootTrackTab.offsetTop + 1) + "px)";
}

function showRebootTrack(tab) {
  if (rebootTrackTab === tab) return;
  rebootTrackTab = tab;
  const track = tab.dataset.track;

  rebootTrackTabs.forEach(function (button) {
    const selected = button === tab;
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
  });
  rebootTrackPanels.forEach(function (panel) {
    panel.hidden = panel.dataset.track !== track;
  });
  rebootProjectLists.forEach(function (list) {
    list.hidden = list.dataset.track !== track;
  });
  positionRebootTrackLens();
}

function trackFromProjectLink() {
  const target = document.getElementById(location.hash.slice(1));
  const list = target?.closest(".reboot-list[data-track]");
  return rebootTrackTabs.find(function (tab) {
    return tab.dataset.track === list?.dataset.track;
  });
}

rebootTrackTabs.forEach(function (tab, index) {
  tab.addEventListener("click", function () {
    showRebootTrack(tab);
  });
  tab.addEventListener("keydown", function (event) {
    let next = index;
    const last = rebootTrackTabs.length - 1;
    if (event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;

    event.preventDefault();
    rebootTrackTabs[next].focus();
    showRebootTrack(rebootTrackTabs[next]);
  });
});

rebootTrackPanels.forEach(function (panel) {
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", "reboot-tab-" + panel.dataset.track);
  panel.tabIndex = 0;
});

rebootTrackBar.closest(".progress-tracker").classList.add("tracker-filtered");
rebootTrackBar.hidden = false;
showRebootTrack(trackFromProjectLink() || rebootTrackTabs[0]);
window.addEventListener("resize", positionRebootTrackLens);
if (document.fonts) document.fonts.ready.then(positionRebootTrackLens);
window.addEventListener("hashchange", function () {
  const tab = trackFromProjectLink();
  if (!tab || tab === rebootTrackTab) return;
  showRebootTrack(tab);
  document.getElementById(location.hash.slice(1)).scrollIntoView();
});
