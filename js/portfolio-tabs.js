const portfolio = document.getElementById("portfolio");
const portfolioTabs = portfolio.querySelectorAll('[role="tab"]');
const portfolioPanels = portfolio.querySelectorAll(".portfolio-panel");
const portfolioTabList = portfolio.querySelector(".portfolio-tabs");
const portfolioLens = portfolio.querySelector(".portfolio-tab-lens");
const portfolioMenuLinks = document.querySelectorAll('#navbar-portfolio-menu a[href^="#"]');

function positionPortfolioLens() {
  const tab = portfolioTabList.querySelector('[aria-selected="true"]');
  const left = portfolioTabList.scrollLeft;
  const right = left + portfolioTabList.clientWidth;
  if (tab.offsetLeft < left)
    portfolioTabList.scrollLeft = tab.offsetLeft;
  else if (tab.offsetLeft + tab.offsetWidth > right)
    portfolioTabList.scrollLeft = tab.offsetLeft + tab.offsetWidth - portfolioTabList.clientWidth;
  portfolioLens.style.width = tab.offsetWidth - 2 + "px";
  portfolioLens.style.height = tab.offsetHeight - 2 + "px";
  portfolioLens.style.transform =
    "translate(" + (tab.offsetLeft + 1) + "px, " + (tab.offsetTop + 1) + "px)";
}

function portfolioHash() {
  const name = window.location.hash.slice(1);
  return Array.from(portfolioPanels).some(function (panel) {
    return panel.id === name;
  }) ? name : "projects";
}

function showPortfolioPanel(name) {
  portfolioTabs.forEach(function (tab) {
    const selected = tab.getAttribute("aria-controls") === name;
    tab.setAttribute("aria-selected", selected);
    tab.tabIndex = selected ? 0 : -1;
  });
  portfolioPanels.forEach(function (panel) {
    panel.hidden = panel.id !== name;
  });
  portfolioMenuLinks.forEach(function (link) {
    if (link.hash === "#" + name) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  positionPortfolioLens();
  window.dispatchEvent(new Event("resize"));
}

function choosePortfolioTab(tab) {
  const name = tab.getAttribute("aria-controls");
  showPortfolioPanel(name);
  history.pushState(null, "", "#" + name);
}

portfolioTabs.forEach(function (tab, index) {
  tab.addEventListener("click", function () {
    choosePortfolioTab(tab);
  });
  tab.addEventListener("keydown", function (event) {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % portfolioTabs.length;
    else if (event.key === "ArrowLeft")
      next = (index + portfolioTabs.length - 1) % portfolioTabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = portfolioTabs.length - 1;
    else return;
    event.preventDefault();
    portfolioTabs[next].focus();
    choosePortfolioTab(portfolioTabs[next]);
  });
});

document.addEventListener("click", function (event) {
  const link = event.target.closest("a[href]");
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
    return;
  const url = new URL(link.href);
  if (url.origin !== location.origin || url.pathname !== location.pathname)
    return;
  const name = url.hash.slice(1);
  if (!Array.from(portfolioPanels).some(function (panel) {
    return panel.id === name;
  })) return;
  event.preventDefault();
  showPortfolioPanel(name);
  history.pushState(null, "", "#" + name);
  if (link.closest(".navbar-portfolio-menu")) {
    portfolioTabList.querySelector('[aria-selected="true"]').focus({ preventScroll: true });
  }
  portfolio.scrollIntoView();
});

window.addEventListener("popstate", function () {
  showPortfolioPanel(portfolioHash());
});
window.addEventListener("hashchange", function () {
  showPortfolioPanel(portfolioHash());
});
portfolio.classList.add("portfolio-ready");
portfolioTabList.hidden = false;
window.addEventListener("resize", function (event) {
  if (event.isTrusted) positionPortfolioLens();
});
if (document.fonts) document.fonts.ready.then(positionPortfolioLens);
showPortfolioPanel(portfolioHash());
