function startFaceitLogin(e) {
  e.preventDefault();
  window.location.href = "/api/auth/faceit";
}

function bindFaceitLogin(el) {
  if (!el || el.dataset.faceitAuthBound === "true") return;
  el.addEventListener("click", startFaceitLogin);
  el.dataset.faceitAuthBound = "true";
}

function attachFaceitLogin() {
  bindFaceitLogin(document.getElementById("faceitLogin"));
  bindFaceitLogin(document.getElementById("faceit-sso"));
}

attachFaceitLogin();
document.addEventListener("DOMContentLoaded", attachFaceitLogin);
