function startFaceitLogin(e) {
  e.preventDefault();
  const href = e.currentTarget && e.currentTarget.getAttribute && e.currentTarget.getAttribute("href");
  window.location.href = href || "/api/auth/faceit";
}

function bindFaceitLogin(el) {
  if (!el || el.dataset.faceitAuthBound === "true") return;
  el.addEventListener("click", startFaceitLogin);
  el.dataset.faceitAuthBound = "true";
}

function attachFaceitLogin() {
  const link = document.getElementById("faceitLoginLink");
  if (link) {
    bindFaceitLogin(link);
    return;
  }
  bindFaceitLogin(document.getElementById("faceitLogin"));
  bindFaceitLogin(document.getElementById("faceit-sso"));
}

attachFaceitLogin();
document.addEventListener("DOMContentLoaded", attachFaceitLogin);
