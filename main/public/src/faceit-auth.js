function startFaceitLogin(e) {
  e.preventDefault();
  const href = e.currentTarget && e.currentTarget.getAttribute && e.currentTarget.getAttribute("href");
  const remember = document.getElementById("remember-me");
  const flag = remember && remember.checked ? "1" : "0";
  window.location.href = (href || "/api/auth/faceit") + "?remember=" + flag;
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

function countryCodeToFlag(code) {
  if (!code || typeof code !== "string") return "";
  const c = code.toUpperCase();
  if (c.length !== 2) return "";
  const offset = 127397;
  return String.fromCodePoint(c.charCodeAt(0) + offset, c.charCodeAt(1) + offset);
}

function el(tag, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}

function levelBadge(level) {
  const n = Number(level);
  if (!Number.isInteger(n) || n < 1 || n > 10) return null;
  const color = n === 1 ? "#eeeeee" : n <= 3 ? "#1ce400" : n <= 7 ? "#ffc800" : n <= 9 ? "#ff6309" : "#fe1f00";
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
    '<circle cx="16" cy="16" r="16" fill="#1f1f22"/>' +
    '<g fill="none" stroke-width="3" transform="rotate(135 16 16)">' +
    '<circle cx="16" cy="16" r="12" stroke="#4b4e4e" stroke-dasharray="56.55 75.4"/>' +
    '<circle cx="16" cy="16" r="12" stroke="' + color + '" stroke-dasharray="' + (56.55 * n / 10).toFixed(2) + ' 75.4"/>' +
    '</g>' +
    '<text x="16" y="20" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="' + color + '">' + n + '</text>' +
    '</svg>';
  const img = el("img", "sso-level");
  img.src = "data:image/svg+xml," + encodeURIComponent(svg);
  img.alt = "Level " + n;
  img.title = "Level " + n;
  return img;
}

function formatDateKey(d) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + m + "-" + day;
}

function renderMatchCalendar(matches) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = formatDateKey(todayStart);
  const startOfWeek = new Date(todayStart.getFullYear(), todayStart.getMonth(), todayStart.getDate() - todayStart.getDay());

  const days = [];
  for (let i = 0; i < 14; i++) {
    days.push(new Date(startOfWeek.getFullYear(), startOfWeek.getMonth(), startOfWeek.getDate() + i));
  }

  const byDate = {};
  (matches || []).forEach(function (m) {
    let key;
    if (typeof m.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(m.date)) {
      key = m.date;
    } else {
      const parsed = m.date ? new Date(m.date) : null;
      key = parsed && !isNaN(parsed.getTime()) ? formatDateKey(parsed) : null;
    }
    if (key) {
      if (!byDate[key]) byDate[key] = [];
      byDate[key].push(m);
    }
  });

  const calendar = el("div", "sso-calendar");

  const head = el("div", "sso-calendar-head");
  const title = el("div", "sso-calendar-title");
  title.textContent = "Next Match";
  const range = el("div", "sso-calendar-range");
  range.textContent = days[0].toLocaleDateString(undefined, { month: "short", day: "numeric" }) + " – " + days[13].toLocaleDateString(undefined, { month: "short", day: "numeric" });
  head.appendChild(title);
  head.appendChild(range);
  calendar.appendChild(head);

  const weekdays = el("div", "sso-calendar-weekdays");
  ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].forEach(function (label) {
    const wd = el("div");
    wd.textContent = label;
    weekdays.appendChild(wd);
  });
  calendar.appendChild(weekdays);

  const grid = el("div", "sso-calendar-grid");
  days.forEach(function (d) {
    const key = formatDateKey(d);
    const cell = el("div", "sso-calendar-day");
    cell.dataset.date = key;
    if (key === todayKey) cell.classList.add("is-today");
    if (d.getTime() < todayStart.getTime()) cell.classList.add("is-past");

    const num = el("span", "sso-calendar-num");
    num.textContent = d.getDate() === 1 ? d.toLocaleDateString(undefined, { month: "short", day: "numeric" }) : String(d.getDate());
    cell.appendChild(num);

    (byDate[key] || []).forEach(function (m) {
      const oppId = m.opponentId || m.opponent_id || m.team_id;
      const link = oppId ? document.createElement("a") : document.createElement("span");
      link.className = "sso-calendar-match";
      if (oppId) {
        link.href = "/" + encodeURIComponent(oppId);
      }
      link.textContent = "vs " + (m.opponentName || m.opponent_name || m.name || "Opponent");
      cell.appendChild(link);
    });

    grid.appendChild(cell);
  });
  calendar.appendChild(grid);

  if ((matches || []).length === 0) {
    const empty = el("div", "sso-calendar-empty");
    empty.textContent = "No upcoming matches scheduled";
    calendar.appendChild(empty);
  }

  return calendar;
}

let currentFaceitData = null;

function savedTeamsStorageKey() {
  const id = (currentFaceitData && currentFaceitData.player && currentFaceitData.player.player_id) || "guest";
  return "cipher_saved_teams_v1:" + id;
}
function loadSavedTeams() {
  try {
    const arr = JSON.parse(localStorage.getItem(savedTeamsStorageKey()) || "[]");
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (t) { return t && t.team_id; });
  } catch (e) {
    return [];
  }
}
function persistSavedTeams(teams) {
  try {
    localStorage.setItem(savedTeamsStorageKey(), JSON.stringify(teams));
  } catch (e) {}
}
function normalizeSavedTeam(team) {
  return {
    team_id: String(team.team_id || team.teamId || team.id || ""),
    name: team.name || team.team_name || "Unnamed team",
    avatar: team.avatar || ""
  };
}
function isCipherTeamSaved(teamId) {
  const id = String(teamId);
  return loadSavedTeams().some(function (t) { return String(t.team_id) === id; });
}
function promptCipherLogin() {
  if (typeof window.showSSOOverlay === "function") {
    window.showSSOOverlay();
    return;
  }
  const overlay = document.getElementById("sso-overlay");
  if (overlay) {
    overlay.style.display = "flex";
    overlay.classList.add("sso-overlay-active");
    overlay.setAttribute("aria-hidden", "false");
  }
}
function saveCipherTeam(team) {
  if (!currentFaceitData || currentFaceitData.loggedIn !== true) {
    promptCipherLogin();
    return false;
  }
  const n = normalizeSavedTeam(team);
  if (!n.team_id) return false;
  const teams = loadSavedTeams();
  if (teams.some(function (t) { return String(t.team_id) === n.team_id; })) return false;
  teams.push(n);
  persistSavedTeams(teams);
  renderSavedTeamsSection();
  syncSaveButtons();
  return true;
}
function removeCipherTeam(teamId) {
  const id = String(teamId);
  const teams = loadSavedTeams().filter(function (t) { return String(t.team_id) !== id; });
  persistSavedTeams(teams);
  renderSavedTeamsSection();
  syncSaveButtons();
}
function syncSaveButtons() {
  document.querySelectorAll(".addtodatabase").forEach(function (btn) {
    if (typeof btn._syncSaveState === "function") btn._syncSaveState();
  });
}
function renderSavedTeamsSection() {
  const profile = document.getElementById("sso-profile");
  if (!profile) return;
  let section = profile.querySelector(".sso-saved-teams");
  if (!section) {
    section = el("div", "sso-saved-teams");
    const logoutBtn = document.getElementById("sso-logout-btn");
    if (logoutBtn) {
      logoutBtn.parentNode.insertBefore(section, logoutBtn);
    } else {
      profile.appendChild(section);
    }
  }
  section.innerHTML = "";
  const title = el("div", "sso-saved-title");
  title.textContent = "SAVED TEAMS";
  section.appendChild(title);
  const teams = loadSavedTeams();
  if (teams.length === 0) {
    const empty = el("div", "sso-saved-empty");
    empty.textContent = "No saved teams yet. Search for a team and click + to save it.";
    section.appendChild(empty);
    return;
  }
  const list = el("ul", "sso-saved-list");
  teams.forEach(function (team) {
    const row = el("li", "sso-saved-row");
    const avatar = el("img", "sso-saved-avatar");
    avatar.src = team.avatar || "/images/DEFAULT.jpg";
    avatar.alt = team.name;
    const a = el("a", "sso-saved-name");
    a.href = "/" + encodeURIComponent(team.team_id);
    a.title = team.name;
    a.appendChild(avatar);
    const label = el("span", "sso-saved-label");
    label.textContent = team.name;
    a.appendChild(label);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "sso-saved-remove";
    remove.textContent = "×";
    remove.title = "Remove";
    remove.setAttribute("aria-label", "Remove " + team.name);
    remove.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      removeCipherTeam(team.team_id);
    });
    row.appendChild(a);
    row.appendChild(remove);
    list.appendChild(row);
  });
  section.appendChild(list);
}
window.CipherSavedTeams = {
  isSaved: isCipherTeamSaved,
  saveTeam: saveCipherTeam,
  removeTeam: removeCipherTeam,
  isLoggedIn: function () { return !!(currentFaceitData && currentFaceitData.loggedIn === true); }
};

function renderLoggedIn(data) {
  const player = data.player || {};
  const team = data.team || null;
  currentFaceitData = data;

  const card = document.querySelector(".sso-card");
  if (!card) return;

  let profile = document.getElementById("sso-profile");
  if (!profile) {
    profile = document.createElement("div");
    profile.id = "sso-profile";
    profile.className = "sso-profile";
    profile.style.display = "none";
    const close = card.querySelector(".sso-close");
    if (close) {
      close.parentNode.insertBefore(profile, close);
    } else {
      card.appendChild(profile);
    }
  }

  const overlay = document.getElementById("sso-overlay");
  if (overlay) overlay.classList.add("sso-logged-in");

  const title = document.getElementById("sso-title");
  if (title) {
    if (!title.dataset.origText) title.dataset.origText = title.textContent;
    title.style.display = "none";
  }

  const faceitname = document.getElementById("faceitname");
  if (faceitname) faceitname.style.display = "none";

  const loginLink = document.getElementById("faceitLoginLink");
  if (loginLink) loginLink.style.display = "none";

  const desc = document.getElementById("sso-desc");
  if (desc) desc.style.display = "none";
  const remember = document.querySelector(".remember");
  if (remember) remember.style.display = "none";

  const useSteam = document.getElementById("useSteam");
  if (useSteam) useSteam.style.display = "none";

  profile.innerHTML = "";
  profile.style.display = "";

  const head = el("div", "sso-player-head");
  const avatarImg = el("img", "sso-avatar");
  if (player.avatar) {
    avatarImg.src = player.avatar;
    avatarImg.alt = player.nickname || "avatar";
  } else {
    avatarImg.src = "";
    avatarImg.alt = "avatar";
    avatarImg.style.width = "56px";
    avatarImg.style.height = "56px";
    avatarImg.style.borderRadius = "50%";
    avatarImg.style.background = "#444";
  }

  const meta = el("div", "sso-meta");
  const nameWrap = el("div", "sso-name-wrap");
  if (player.nickname) {
    if (player.faceit_url) {
      const a = el("a", "sso-nickname");
      a.href = player.faceit_url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = player.nickname;
      nameWrap.appendChild(a);
    } else {
      const name = el("span", "sso-nickname");
      name.textContent = player.nickname;
      nameWrap.appendChild(name);
    }
  }
  if (player.country) {
    const flag = el("span", "sso-flag");
    flag.textContent = countryCodeToFlag(player.country);
    nameWrap.appendChild(flag);
  }
  if (nameWrap.childNodes.length > 0) {
    meta.appendChild(nameWrap);
  }
  head.appendChild(avatarImg);
  head.appendChild(meta);

  const statRows = el("div", "sso-stats");
  if (player.elo != null) {
    statRows.appendChild(statRow("ELO", player.elo));
  }
  const ownBadge = levelBadge(player.skill_level);
  if (ownBadge) {
    const row = statRow("Skill level", "");
    row.querySelector(".sso-stat-value").appendChild(ownBadge);
    statRows.appendChild(row);
  }

  profile.appendChild(head);
  profile.appendChild(statRows);

  if (team) {
    const teamBlock = el("details", "sso-team");
    const teamHead = el("summary", "sso-team-head");
    const teamAvatar = el("img", "sso-team-avatar");
    if (team.avatar) {
      teamAvatar.src = team.avatar;
      teamAvatar.alt = team.name || "team";
    } else {
      teamAvatar.src = "";
      teamAvatar.style.width = "32px";
      teamAvatar.style.height = "32px";
      teamAvatar.style.borderRadius = "50%";
      teamAvatar.style.background = "#444";
    }
    const teamId = team.team_id || (data.esea && data.esea.teamId);
    let teamName;
    if (teamId) {
      teamName = el("a", "sso-team-name");
      teamName.href = "/" + encodeURIComponent(teamId);
      teamName.addEventListener("click", function (e) {
        e.stopPropagation();
      });
    } else {
      teamName = el("div", "sso-team-name");
    }
    teamName.textContent = team.name || "ESEA Team";
    teamHead.appendChild(teamAvatar);
    teamHead.appendChild(teamName);

    const divisionName = data.esea && data.esea.division;
    if (divisionName) {
      const divisionBox = el("div", "sso-team-division");
      divisionBox.textContent = divisionName;
      divisionBox.title = "ESEA Division";
      teamHead.appendChild(divisionBox);
    }

    const seasonNumber = data.esea && data.esea.season;
    if (seasonNumber != null) {
      const seasonBox = el("div", "sso-team-season");
      const seasonLogo = el("img", "sso-season-logo");
      seasonLogo.src = "/images/S" + seasonNumber + "logo.png";
      seasonLogo.alt = "Season " + seasonNumber + " logo";
      seasonLogo.title = "ESEA Season " + seasonNumber;
      seasonBox.appendChild(seasonLogo);
      teamHead.appendChild(seasonBox);
    }

    const roster = el("div", "sso-roster");
    const rosterTitle = el("div", "sso-roster-title");
    rosterTitle.textContent = "Roster";
    roster.appendChild(rosterTitle);

    const list = el("ul", "sso-roster-list");
    (team.members || []).forEach(function (m) {
      const row = el("li", "sso-roster-row");
      const mAvatar = el("img", "sso-member-avatar");
      if (m.avatar) {
        mAvatar.src = m.avatar;
        mAvatar.alt = m.nickname || "member";
      } else {
        mAvatar.src = "";
        mAvatar.style.width = "28px";
        mAvatar.style.height = "28px";
        mAvatar.style.borderRadius = "50%";
        mAvatar.style.background = "#444";
      }
      const info = el("div", "sso-member-info");
      const mName = el("div", "sso-member-name");
      mName.textContent = m.nickname || "Unknown";
      const mCountry = el("div", "sso-member-country");
      mCountry.textContent = m.country ? countryCodeToFlag(m.country) : "";
      info.appendChild(mName);
      info.appendChild(mCountry);
      if (m.membership) {
        const badge = el("span", "sso-membership");
        badge.textContent = m.membership;
        row.appendChild(badge);
      }
      row.appendChild(mAvatar);
      row.appendChild(info);
      const stats = el("div", "sso-member-stats");
      if (m.elo != null) {
        const elo = el("span", "sso-member-elo");
        elo.textContent = m.elo + " ELO";
        stats.appendChild(elo);
      }
      const badge10 = levelBadge(m.skill_level);
      if (badge10) stats.appendChild(badge10);
      row.appendChild(stats);
      list.appendChild(row);
    });
    roster.appendChild(list);

    teamBlock.appendChild(teamHead);
    teamBlock.appendChild(roster);
    profile.appendChild(teamBlock);
    profile.appendChild(renderMatchCalendar((data.esea && data.esea.upcomingMatches) || []));
  } else {
    const noTeam = el("div", "sso-no-team");
    noTeam.textContent = "No active ESEA League team found";
    profile.appendChild(noTeam);
  }

  renderSavedTeamsSection();

  const logoutBtn = document.getElementById("sso-logout-btn");
  if (!logoutBtn) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "sso-logout-btn";
    btn.className = "sso-logout-btn";
    btn.textContent = "Log out";
    btn.addEventListener("click", logoutFaceit);
    profile.appendChild(btn);
  } else {
    logoutBtn.disabled = false;
  }
  syncSaveButtons();
}

function renderLoggedOut() {
  currentFaceitData = null;
  const overlay = document.getElementById("sso-overlay");
  if (overlay) overlay.classList.remove("sso-logged-in");

  const profile = document.getElementById("sso-profile");
  if (profile) {
    profile.innerHTML = "";
    profile.style.display = "none";
  }

  const title = document.getElementById("sso-title");
  if (title) {
    title.style.display = "";
    if (title.dataset.origText) {
      title.textContent = title.dataset.origText;
      delete title.dataset.origText;
    }
  }

  const faceitname = document.getElementById("faceitname");
  if (faceitname) faceitname.style.display = "";

  const desc = document.getElementById("sso-desc");
  if (desc) desc.style.display = "";

  const loginLink = document.getElementById("faceitLoginLink");
  if (loginLink) loginLink.style.display = "inline-block";

  const remember = document.querySelector(".remember");
  if (remember) remember.style.display = "";

  const useSteam = document.getElementById("useSteam");
  if (useSteam) useSteam.style.display = "";
}

async function logoutFaceit() {
  const btn = document.getElementById("sso-logout-btn");
  if (btn) btn.disabled = true;
  try {
    await fetch("/api/auth/faceit/logout", {
      method: "POST",
      credentials: "same-origin",
    });
  } finally {
    renderLoggedOut();
    if (btn) btn.disabled = false;
  }
}

function statRow(label, value) {
  const row = el("div", "sso-stat-row");
  const lab = el("span", "sso-stat-label");
  lab.textContent = label + ":";
  const val = el("span", "sso-stat-value");
  val.textContent = String(value);
  row.appendChild(lab);
  row.appendChild(val);
  return row;
}

function renderLoading() {
  const profile = document.getElementById("sso-profile");
  if (!profile) return;
  ["sso-title", "faceitname", "sso-desc", "faceitLoginLink", "useSteam"].forEach(function (id) {
    const node = document.getElementById(id);
    if (node) node.style.display = "none";
  });
  const remember = document.querySelector(".remember");
  if (remember) remember.style.display = "none";

  profile.innerHTML = "";
  profile.style.display = "";
  const box = el("div", "sso-loading");
  box.appendChild(el("div", "sso-spinner"));
  const text = el("div");
  text.textContent = "Loading your account...";
  box.appendChild(text);
  profile.appendChild(box);
}

function loadFaceitAccount() {
  renderLoading();
  fetch("/api/auth/faceit/me", { credentials: "same-origin", cache: "no-store" })
    .then(function (res) {
      return res.ok ? res.json() : null;
    })
    .then(function (data) {
      if (data && data.loggedIn === true) {
        renderLoggedIn(data);
      } else {
        renderLoggedOut();
      }
    })
    .catch(renderLoggedOut);
}

attachFaceitLogin();
document.addEventListener("DOMContentLoaded", attachFaceitLogin);
loadFaceitAccount();
