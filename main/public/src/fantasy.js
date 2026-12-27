(function () {
    var container = document.getElementById("fantasy-data");
    if (!container) return;

    function el(tag, cls) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        return e;
    }

    function text(e, s) {
        e.textContent = s;
        return e;
    }

    function isHttps(url) {
        return typeof url === "string" && url.startsWith("https://");
    }

    function fixLang(url) {
        return typeof url === "string" ? url.replace(/{lang}/g, "en") : url;
    }

    function imageEl(src, alt, cls) {
        var img = el("img", cls);
        img.alt = alt || "";
        if (isHttps(src)) {
            img.src = src;
        } else {
            img.src = "images/DEFAULT.jpg";
        }
        return img;
    }

    function avatarEl(src) {
        var img = el("img", "fantasy-avatar");
        img.alt = "avatar";
        var fellback = false;
        function set(src) {
            img.src = isHttps(src) ? src : "images/DEFAULT.jpg";
        }
        set(src);
        img.addEventListener("error", function () {
            if (!fellback && img.src !== "images/DEFAULT.jpg") {
                fellback = true;
                img.src = "images/DEFAULT.jpg";
            }
        });
        return img;
    }

    function linkEl(label, url) {
        url = fixLang(url);
        if (!isHttps(url)) return null;
        var a = el("a");
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        text(a, label);
        return a;
    }

    function clearNode(node) {
        while (node.firstChild) node.removeChild(node.firstChild);
    }

    function showError(msg) {
        clearNode(container);
        var p = el("p", "fantasy-error");
        text(p, msg);
        container.appendChild(p);
    }

    function statValueHtml(v) {
        if (v === null || v === undefined) return "";
        if (Array.isArray(v)) return v.join(", ");
        return String(v);
    }

    function statKeyLabel(key) {
        return key
            .replace(/([A-Z])/g, " $1")
            .replace(/^ /, "")
            .replace(/_/g, " ");
    }

    function tile(label, value) {
        var t = el("div", "fantasy-tile");
        var v = el("div", "fantasy-tile-value");
        text(v, value);
        var l = el("div", "fantasy-tile-label");
        text(l, label);
        t.appendChild(v);
        t.appendChild(l);
        return t;
    }

    function kvList(obj, cls) {
        var list = el("div", cls || "fantasy-kv");
        if (!obj || typeof obj !== "object") {
            text(list, "—");
            return list;
        }
        var keys = Object.keys(obj);
        if (keys.length === 0) {
            text(list, "—");
            return list;
        }
        keys.forEach(function (key) {
            var row = el("div", "fantasy-kv-row");
            var k = el("span", "fantasy-kv-key");
            text(k, statKeyLabel(key));
            var v = el("span", "fantasy-kv-value");
            text(v, statValueHtml(obj[key]));
            row.appendChild(k);
            row.appendChild(v);
            list.appendChild(row);
        });
        return list;
    }

    function detailsBlock(title, contentEl) {
        var d = el("details");
        var s = el("summary");
        text(s, title);
        d.appendChild(s);
        d.appendChild(contentEl);
        return d;
    }

    function render(data) {
        clearNode(container);
        var divisions = data && data.divisions;
        if (!Array.isArray(divisions) || divisions.length === 0) {
            var p = el("p");
            text(p, "No team data has been collected yet.");
            container.appendChild(p);
            return;
        }

        divisions.forEach(function (division) {
            var section = el("section", "fantasy-division");
            var h2 = el("h2");
            text(h2, division.name + " (" + division.teams.length + " team" + (division.teams.length !== 1 ? "s" : "") + ")");
            section.appendChild(h2);

            var grid = el("div", "fantasy-team-grid");
            division.teams.forEach(function (team) {
                grid.appendChild(buildTeamCard(team));
            });
            section.appendChild(grid);
            container.appendChild(section);
        });
    }

    function buildTeamCard(team) {
        var card = el("div", "fantasy-team-card");
        var info = team.info || {};
        var teamdata = info;

        var cover = el("div", "fantasy-card-cover");
        if (isHttps(teamdata.cover_image)) {
            cover.appendChild(imageEl(teamdata.cover_image, "team cover"));
        }
        card.appendChild(cover);

        var body = el("div", "fantasy-card-body");
        card.appendChild(body);

        var header = el("div", "fantasy-card-header");
        body.appendChild(header);

        header.appendChild(avatarEl(teamdata.avatar || teamdata.avatar));

        var infoWrap = el("div", "fantasy-card-info");
        header.appendChild(infoWrap);

        var nameWrap = el("div", "fantasy-name-wrap");
        infoWrap.appendChild(nameWrap);
        var name = el("span", "fantasy-name");
        text(name, teamdata.name || "Unnamed team");
        nameWrap.appendChild(name);
        if (teamdata.nickname) {
            var tag = el("span", "fantasy-tag");
            text(tag, teamdata.nickname);
            nameWrap.appendChild(tag);
        }
        if (teamdata.verified === true) {
            var badge = el("span", "fantasy-verified");
            text(badge, "VERIFIED");
            nameWrap.appendChild(badge);
        }

        if (teamdata.description) {
            var desc = el("p", "fantasy-desc");
            text(desc, teamdata.description);
            infoWrap.appendChild(desc);
        }

        var meta = el("div", "fantasy-meta");
        if (teamdata.team_type) { var mt = el("span"); text(mt, "Type: " + teamdata.team_type); meta.appendChild(mt); }
        if (teamdata.game) { var gt = el("span"); text(gt, "Game: " + teamdata.game); meta.appendChild(gt); }
        infoWrap.appendChild(meta);

        var links = el("div", "fantasy-links");
        var faceit = linkEl("FACEIT", teamdata.faceit_url);
        if (faceit) links.appendChild(faceit);
        ["website", "facebook", "twitter", "youtube"].forEach(function (k) {
            var a = linkEl(k.charAt(0).toUpperCase() + k.slice(1), teamdata[k]);
            if (a) { a.className = "fantasy-social"; links.appendChild(a); }
        });
        infoWrap.appendChild(links);

        // Lifetime tiles
        var lifetime = el("div", "fantasy-lifetime");
        var h3 = el("h3");
        text(h3, "Lifetime");
        lifetime.appendChild(h3);
        var tiles = el("div", "fantasy-tiles");
        var lifetimeData = team.lifetime || {};
        Object.keys(lifetimeData).forEach(function (key) {
            tiles.appendChild(tile(statKeyLabel(key), statValueHtml(lifetimeData[key])));
        });
        if (Object.keys(lifetimeData).length === 0) {
            text(tiles, "No lifetime stats.");
        }
        lifetime.appendChild(tiles);
        body.appendChild(lifetime);

        body.appendChild(detailsBlock("All team stats", kvList(lifetimeData, "fantasy-team-stats")));

        // Map stats
        var mapList = el("div", "fantasy-map-stats");
        var segments = team.maps || [];
        if (segments.length === 0) text(mapList, "No map stats.");
        segments.forEach(function (seg) {
            var m = el("div", "fantasy-map-row");
            var label = el("div", "fantasy-map-label");
            text(label, statValueHtml(seg.label || seg.map || "Map"));
            m.appendChild(label);
            if (isHttps(seg.image)) {
                m.appendChild(imageEl(seg.image, seg.label || "map", "fantasy-map-img"));
            }
            m.appendChild(kvList(seg, "fantasy-map-kv"));
            mapList.appendChild(m);
        });
        body.appendChild(detailsBlock("Map stats", mapList));

        // Season history
        var seasonList = el("div", "fantasy-season-list");
        var seasons = team.seasons || [];
        if (seasons.length === 0) text(seasonList, "No season history.");
        seasons.forEach(function (s) {
            var se = el("div", "fantasy-season");
            var st = el("div", "fantasy-season-title");
            text(st, "Season " + (s.season != null ? s.season : "?"));
            se.appendChild(st);
            (s.standings || []).forEach(function (standing) {
                se.appendChild(kvList(standing, "fantasy-standing"));
            });
            seasonList.appendChild(se);
        });
        body.appendChild(detailsBlock("Season history", seasonList));

        // More details
        var shown = new Set(["name", "nickname", "avatar", "cover_image", "description", "website", "facebook", "twitter", "youtube", "faceit_url", "team_type", "game", "leader", "members"]);
        var more = el("div", "fantasy-more");
        var hasMore = false;
        for (var k in info) {
            if (shown.has(k)) continue;
            var v = info[k];
            if (v === null || v === undefined || typeof v === "object") continue;
            hasMore = true;
            var row = el("div", "fantasy-kv-row");
            var kk = el("span", "fantasy-kv-key");
            text(kk, statKeyLabel(k));
            var vv = el("span", "fantasy-kv-value");
            text(vv, statValueHtml(v));
            row.appendChild(kk);
            row.appendChild(vv);
            more.appendChild(row);
        }
        if (!hasMore) text(more, "—");
        body.appendChild(detailsBlock("More details", more));

        // Players
        var players = el("div", "fantasy-players");
        var ph3 = el("h3");
        text(ph3, "Players");
        players.appendChild(ph3);
        var pgrid = el("div", "fantasy-player-grid");
        var teamPlayers = team.players || [];
        if (teamPlayers.length === 0) {
            text(pgrid, "No saved matches for this team yet.");
        }
        teamPlayers.forEach(function (pl) {
            pgrid.appendChild(buildPlayerCard(pl));
        });
        players.appendChild(pgrid);
        body.appendChild(players);

        return card;
    }

    function buildPlayerCard(pl) {
        var card = el("div", "fantasy-player-card");
        card.appendChild(avatarEl(pl.avatar));

        var info = el("div", "fantasy-player-info");
        card.appendChild(info);

        var nameWrap = el("div", "fantasy-player-name-wrap");
        info.appendChild(nameWrap);
        var nick = el("span", "fantasy-player-nickname");
        text(nick, pl.nickname || "Unnamed");
        nameWrap.appendChild(nick);
        if (pl.captain === true) {
            var cap = el("span", "fantasy-captain");
            text(cap, "CAPTAIN");
            nameWrap.appendChild(cap);
        }

        var meta = el("div", "fantasy-player-meta");
        if (pl.country) { var c = el("span"); text(c, "Country: " + pl.country); meta.appendChild(c); }
        if (pl.skill_level != null) { var l = el("span"); text(l, "Level: " + pl.skill_level); meta.appendChild(l); }
        if (pl.membership_type) { var m = el("span"); text(m, "Membership: " + pl.membership_type); meta.appendChild(m); }
        info.appendChild(meta);

        var faceit = linkEl("FACEIT profile", pl.faceit_url);
        if (faceit) info.appendChild(faceit);

        var tiles = el("div", "fantasy-player-tiles");
        var stats = pl.stats || {};
        var averages = stats.averages || {};
        var totals = stats.totals || {};
        var maps = pl.maps || 0;

        var killsAvg = averages.Kills || 0;
        var deathsAvg = averages.Deaths || 0;
        var kd = deathsAvg ? (killsAvg / deathsAvg).toFixed(2) : "—";
        var adr = "—";
        for (var k in averages) { if (/adr/i.test(k)) { adr = averages[k].toFixed ? averages[k].toFixed(2) : averages[k]; break; } }
        var hs = "—";
        for (var k in averages) { if (/headshot|hs%/i.test(k)) { hs = averages[k].toFixed ? averages[k].toFixed(2) + "%" : averages[k]; break; } }

        tiles.appendChild(tile("Maps played", maps));
        tiles.appendChild(tile("K/D", kd));
        tiles.appendChild(tile("ADR", adr));
        tiles.appendChild(tile("HS %", hs));
        tiles.appendChild(tile("Kills / map", killsAvg.toFixed ? killsAvg.toFixed(2) : killsAvg));
        card.appendChild(tiles);

        if (maps === 0 && Object.keys(averages).length === 0) {
            var empty = el("p", "fantasy-no-stats");
            text(empty, "No match stats saved yet");
            card.appendChild(empty);
        } else {
            card.appendChild(detailsBlock("All stats", kvList({ averages: averages, totals: totals }, "fantasy-player-stats")));
        }

        return card;
    }

    fetch("/api/data/fantasy")
        .then(function (resp) {
            if (!resp.ok) throw new Error("fetch failed");
            return resp.json();
        })
        .then(render)
        .catch(function () {
            showError("Could not load team data.");
        });
})();
