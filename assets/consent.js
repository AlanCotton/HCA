/* HCA - cookie consent
   Happier Leads loads only after a visitor accepts. The choice is kept in
   localStorage; the footer's "Cookie settings" link reopens the banner. */
(function () {
  "use strict";

  var KEY = "hca-consent";
  var VERSION = 1;
  var TRACKER = "https://rest.happierleads.com/v3/script?clientId=xaVxVy7GL3W9v3qLdpNLGP";

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY));
      return v && v.v === VERSION ? v.choice : null;
    } catch (e) { return null; }
  }

  function save(choice) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: VERSION, choice: choice, at: new Date().toISOString() }));
    } catch (e) { /* private mode: the choice lasts for this page only */ }
  }

  var loaded = false;
  function loadTracker() {
    if (loaded) return;
    loaded = true;
    var s = document.createElement("script");
    s.src = TRACKER;
    s.defer = true;
    s.setAttribute("fetchpriority", "low");
    s.setAttribute("data-cfasync", "false");
    document.head.appendChild(s);
  }

  var banner;
  function hide() {
    if (banner) banner.hidden = true;
  }

  function show() {
    if (!banner) {
      banner = document.createElement("div");
      banner.className = "consent";
      banner.setAttribute("role", "region");
      banner.setAttribute("aria-label", "Cookie consent");
      banner.innerHTML =
        '<p class="consent-text">With your permission, we use Happier Leads to see which organisations visit this site. ' +
        'It may store an identifier in your browser. Nothing loads unless you accept. ' +
        '<a href="/privacy">Privacy policy</a></p>' +
        '<div class="consent-actions">' +
        '<button type="button" class="btn btn--ghost" data-consent="rejected">Reject</button>' +
        '<button type="button" class="btn btn--ghost" data-consent="accepted">Accept</button>' +
        '</div>';
      banner.addEventListener("click", function (e) {
        var choice = e.target.getAttribute && e.target.getAttribute("data-consent");
        if (!choice) return;
        var wasAccepted = read() === "accepted";
        save(choice);
        hide();
        if (choice === "accepted") loadTracker();
        // A script that has already run cannot be unloaded, so reload to stop it.
        else if (wasAccepted || loaded) location.reload();
      });
      document.body.appendChild(banner);
    }
    banner.hidden = false;
  }

  function init() {
    var choice = read();
    if (choice === "accepted") loadTracker();
    else if (choice !== "rejected") show();

    document.addEventListener("click", function (e) {
      var link = e.target.closest && e.target.closest("[data-cookie-settings]");
      if (!link) return;
      e.preventDefault();
      show();
      var first = banner.querySelector("button");
      if (first) first.focus();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
