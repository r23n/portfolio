const scope = self.registration.scope;
const errorUrl = new URL("error.html", scope).href;
const cachePrefix = "portfolio-errors:" + scope + ":";
const cacheName = cachePrefix + "v2";

async function cacheErrorPage() {
  const response = await fetch(errorUrl, { cache: "reload" });
  if (!response.ok) throw new Error("Unable to cache the error page.");

  const html = await response.clone().text();
  const assets = [
    ...html.matchAll(/<(?:link|img|script)\b[^>]*?\s(?:href|src)="([^"]+)"/gi),
  ].map(function (match) {
    return new URL(match[1], errorUrl).href;
  });
  const localAssets = [...new Set(assets.filter(function (url) {
    return url.startsWith(scope);
  }))];

  const cache = await caches.open(cacheName);
  await cache.addAll(localAssets.map(function (url) {
    return new Request(url, { cache: "reload" });
  }));
  await cache.put(errorUrl, response);
  await self.skipWaiting();
}

self.addEventListener("install", function (event) {
  event.waitUntil(cacheErrorPage());
});

self.addEventListener("activate", function (event) {
  event.waitUntil(activateErrorPages());
});

async function activateErrorPages() {
  const names = await caches.keys();
  for (const name of names) {
    if (name.startsWith(cachePrefix) && name !== cacheName)
      await caches.delete(name);
  }
  await self.clients.claim();
}

function errorHeading(status) {
  if (status === 402) return "Payment required.";
  if (status === 404) return "Page not found.";
  if (status >= 500) return "Site temporarily unavailable.";
  return "Request failed.";
}

async function renderError(status, offline) {
  try {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(errorUrl);
    if (!cached) return null;

    const heading = offline ? "Connection unavailable." : errorHeading(status);
    const label = offline ? "// offline" : "// " + status;
    let html = (await cached.text()).replaceAll("Page not found.", heading);
    html = html.replaceAll("// 404", label);
    html = html.replace(/\b(href|src)="([^"#][^"]*)"/gi, function (attribute, name, value) {
      return name + '="' + new URL(value, errorUrl).href + '"';
    });

    return new Response(html, {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return null;
  }
}

async function loadPage(request) {
  let response;
  try {
    response = await fetch(request, { cache: "no-store" });
  } catch {
    return (await renderError(503, true)) ??
      new Response("Connection unavailable.", { status: 503 });
  }

  if (response.status < 400 || response.status > 599) return response;
  return (await renderError(response.status, false)) ?? response;
}

async function loadErrorAsset(request) {
  try {
    const response = await fetch(request);
    if (response.ok) return response;
    const cache = await caches.open(cacheName);
    return (await cache.match(request)) ?? response;
  } catch {
    const cache = await caches.open(cacheName);
    return (await cache.match(request)) ?? Response.error();
  }
}

self.addEventListener("fetch", function (event) {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(scope)) return;

  if (request.mode === "navigate" && request.destination === "document") {
    event.respondWith(loadPage(request));
  } else if (["style", "font", "image", "script"].includes(request.destination)) {
    event.respondWith(loadErrorAsset(request));
  }
});
