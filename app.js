(function () {
  "use strict";
  const CFG = window.DEMO_CONFIG;
  const STORAGE_KEY = "catawba_cove_demo_v1";

  // Safe per-browser storage with in-memory fallback
  let memStore = null;
  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {
      if (memStore) return memStore;
    }
    return defaultState();
  }
  function saveState(st) {
    memStore = st;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (_) {
      /* private browsing fallback */
    }
  }
  function defaultState() {
    return {
      inquiries: [],
      cadenceDay: 3,
      estimates: CFG.quietEstimates.map(function (e) {
        return { id: e.id, status: "quiet", sentDay: null, replied: false };
      }),
      season: "spring",
      seasonalPreview: false,
      seasonalSent: {},
      seasonalBooked: {}
    };
  }

  let state = loadState();
  const $ = function (id) { return document.getElementById(id); };

  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmtMoney(n) {
    return "$" + Math.round(n).toLocaleString("en-US");
  }
  let toastTimer = null;
  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.add("hidden"); }, 2600);
  }
  function bump(el) {
    el.classList.remove("bump");
    void el.offsetWidth;
    el.classList.add("bump");
  }

  function fillTemplate(tpl, vars) {
    return tpl.replace(/\{(\w+)\}/g, function (_, k) {
      return vars[k] !== undefined ? vars[k] : "";
    });
  }

  /* ---- Scoreboard ---- */
  function renderScoreboard() {
    const quotesCount = state.inquiries.length;
    const estFollowed = state.estimates.filter(function (e) { return e.status !== "quiet"; }).length;
    let seasonalBookedCount = 0;
    let seasonalRev = 0;
    Object.keys(state.seasonalBooked).forEach(function (seasonId) {
      const ids = state.seasonalBooked[seasonId] || [];
      seasonalBookedCount += ids.length;
      const camp = CFG.seasonalCampaigns[seasonId];
      if (camp) seasonalRev += ids.length * camp.avgTicket;
    });

    let estRev = 0;
    state.estimates.forEach(function (es) {
      if (es.replied) {
        const meta = CFG.quietEstimates.find(function (x) { return x.id === es.id; });
        if (meta) estRev += meta.value;
      }
    });

    let quotePipeline = 0;
    state.inquiries.forEach(function (q) {
      quotePipeline += CFG.projectValues[q.project] || 25000;
    });

    // Conservative recovered revenue: replied estimates + booked seasonal + 15% expected close on new answered quotes
    const recovered = estRev + seasonalRev + (quotesCount > 0 ? Math.round(quotePipeline * 0.15) : 0);

    $("s-quotes").textContent = String(quotesCount);
    $("s-estimates").textContent = String(estFollowed);
    $("s-seasonal").textContent = String(seasonalBookedCount);
    $("s-rev").textContent = fmtMoney(recovered);

    const pilot = CFG.company.pilotCost;
    const pct = Math.min(100, Math.round((recovered / pilot) * 100));
    $("be-bar").style.width = pct + "%";
    if (recovered === 0) {
      $("be-status").textContent = "Ready to test";
      $("be-label").textContent = "One recovered lighting job ($8,500) or dock/pool build ($45k–$95k) pays for the $1,500 pilot many times over.";
    } else if (recovered < pilot) {
      $("be-status").textContent = pct + "% of pilot covered";
      $("be-label").textContent = fmtMoney(pilot - recovered) + " away from covering the $1,500 30-day pilot.";
    } else {
      const mult = (recovered / pilot).toFixed(1).replace(/\.0$/, "");
      $("be-status").textContent = mult + "× pilot covered";
      $("be-label").textContent = "Recovered pipeline & seasonal bookings exceed the $1,500 30-day pilot fee.";
    }
  }

  /* ---- Workflow 01: Instant Quote Reply ---- */
  function renderPresets() {
    const wrap = $("presets");
    wrap.innerHTML = "";
    CFG.presets.forEach(function (p) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.innerHTML = "<strong>" + esc(p.label) + "</strong><small>" + esc(p.notes) + "</small>";
      btn.addEventListener("click", function () {
        $("f-name").value = p.name;
        $("f-contact").value = p.contact;
        $("f-project").value = p.project;
        $("f-town").value = p.town;
        $("f-notes").value = p.notes;
        $("f-notes").focus();
      });
      wrap.appendChild(btn);
    });
  }

  function buildInstantReplies(q) {
    const first = q.name.trim().split(/\s+/)[0] || "there";
    const sms =
      "Hi " + first + "! " + CFG.company.ownerName + " with " + CFG.company.shortName + " here. " +
      "Got your " + q.project.toLowerCase() + " request in " + q.town + " — thanks for reaching out. " +
      "We'd love to walk the property and give you a clear written estimate. Grab a convenient time here: " +
      CFG.company.bookingUrl + " (or just reply with a day that works).";

    const emailSubj = "Your " + q.project + " inquiry in " + q.town + " · " + CFG.company.name;
    const emailBody =
      "Hi " + q.name + ",\n\n" +
      "Thank you for reaching out to " + CFG.company.name + " about your " + q.project.toLowerCase() + " project in " + q.town + ".\n\n" +
      "What happens next:\n" +
      "1. Pick a 30-minute on-site walk-through time: " + CFG.company.bookingUrl + "\n" +
      "2. We review grade, access, setbacks/Duke shoreline rules (if waterfront), and material options.\n" +
      "3. You receive a clear, itemized written estimate — no pressure.\n\n" +
      "Reply to this email anytime with photos or a rough survey if you have one.\n\n" +
      "Best,\n" + CFG.company.ownerName + "\n" + CFG.company.name;

    return { sms: sms, emailSubj: emailSubj, emailBody: emailBody };
  }

  function renderLog() {
    if (!state.inquiries.length) {
      $("log-wrap").classList.add("hidden");
      return;
    }
    $("log-wrap").classList.remove("hidden");
    $("log").innerHTML = state.inquiries.slice(0, 6).map(function (q) {
      return '<div class="logrow"><div><strong>' + esc(q.name) + '</strong> &middot; ' + esc(q.project) + ' (' + esc(q.town) + ')</div><span>' + esc(q.sec) + ' sec</span></div>';
    }).join("");
  }

  $("quote-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    const name = $("f-name").value.trim() || "Rachel & Matt";
    const contact = $("f-contact").value.trim() || "(704) 555-0142";
    const project = $("f-project").value;
    const town = $("f-town").value;
    const notes = $("f-notes").value.trim() || "Looking for an on-site estimate this month.";
    const sec = (1.1 + Math.random() * 0.7).toFixed(1);

    const q = { name: name, contact: contact, project: project, town: town, notes: notes, sec: sec };
    state.inquiries.unshift(q);
    saveState(state);

    const replies = buildInstantReplies(q);
    $("reply-wrap").classList.remove("hidden");
    $("rt").textContent = sec + " sec";
    $("typ").textContent = CFG.company.typicalReplyLabel;
    $("q-bubble").innerHTML = "<strong>" + esc(name) + "</strong> (" + esc(town) + " &middot; " + esc(project) + ")<br>" + esc(notes);
    $("sms-reply").innerHTML = esc(replies.sms).replace(
      esc(CFG.company.bookingUrl),
      '<a href="#quote-form" onclick="return false">' + esc(CFG.company.bookingUrl) + "</a>"
    );
    $("email-subj").textContent = replies.emailSubj;
    $("email-body").innerHTML = esc(replies.emailBody).replace(
      esc(CFG.company.bookingUrl),
      '<a href="#quote-form" onclick="return false">' + esc(CFG.company.bookingUrl) + "</a>"
    );

    renderLog();
    renderScoreboard();
    bump($("s-quotes"));
    bump($("s-rev"));
    toast("Instant SMS + email sent in " + sec + " sec (simulated)");
  });

  /* ---- Workflow 02: Quiet Estimate Follow-Up ---- */
  function renderCadenceTabs() {
    document.querySelectorAll("#cadence-tabs .tab").forEach(function (btn) {
      const d = Number(btn.getAttribute("data-day"));
      btn.classList.toggle("active", d === state.cadenceDay);
    });
  }

  $("cadence-tabs").addEventListener("click", function (ev) {
    const btn = ev.target.closest(".tab");
    if (!btn) return;
    state.cadenceDay = Number(btn.getAttribute("data-day"));
    saveState(state);
    renderCadenceTabs();
    renderEstimates();
  });

  function renderEstimates() {
    const wrap = $("estimates-list");
    const tpl = CFG.cadenceTemplates[state.cadenceDay] || CFG.cadenceTemplates[3];
    wrap.innerHTML = "";

    CFG.quietEstimates.forEach(function (meta) {
      const st = state.estimates.find(function (e) { return e.id === meta.id; }) || { status: "quiet", sentDay: null, replied: false };
      const vars = {
        name: meta.homeowner.split(" ")[0],
        owner: CFG.company.ownerName,
        short: CFG.company.shortName,
        company: CFG.company.name,
        project: meta.project,
        town: meta.town,
        bookingUrl: CFG.company.bookingUrl
      };
      const smsText = fillTemplate(tpl.sms, vars);
      const emailSubj = fillTemplate(tpl.emailSubject, vars);

      let statusHtml = '<span class="st">Quiet ' + meta.daysQuiet + ' days after estimate</span>';
      if (st.replied) {
        statusHtml = '<span class="st st-paused">Homeowner replied &middot; Auto-follow-up paused</span>';
      } else if (st.status === "sent") {
        statusHtml = '<span class="st st-sent">Day ' + st.sentDay + ' check-in sent (SMS + email)</span>';
      }

      const div = document.createElement("div");
      div.className = "item";
      div.innerHTML =
        '<div class="crow">' +
          '<div>' +
            '<div class="cname">' + esc(meta.homeowner) + '</div>' +
            '<div class="cmeta">' + esc(meta.project) + ' &middot; ' + esc(meta.town) + '</div>' +
            statusHtml +
          '</div>' +
          '<div class="val-tag">' + fmtMoney(meta.value) + '</div>' +
        '</div>' +
        '<div class="msg">' +
          '<div class="msg-h">' + esc(tpl.label) + ' &middot; SMS preview</div>' +
          esc(smsText) +
          '<div class="tiny" style="margin-top:8px"><strong>Email subject:</strong> ' + esc(emailSubj) + '</div>' +
        '</div>' +
        (st.replied
          ? '<div class="msg reply"><div class="msg-h">Homeowner reply (automation stopped automatically)</div>&ldquo;' + esc(meta.sampleReply) + '&rdquo;</div>'
          : '') +
        '<div class="cact">' +
          (!st.replied
            ? '<button class="btn soft" type="button" data-act="send-est" data-id="' + meta.id + '">' + (st.status === "sent" ? "Re-send Day " + state.cadenceDay + " check-in" : "Send Day " + state.cadenceDay + " check-in") + '</button>'
            : '') +
          (!st.replied
            ? '<button class="btn navy" type="button" data-act="reply-est" data-id="' + meta.id + '">Simulate homeowner reply</button>'
            : '') +
        '</div>';
      wrap.appendChild(div);
    });
  }

  $("estimates-list").addEventListener("click", function (ev) {
    const btn = ev.target.closest("button[data-act]");
    if (!btn) return;
    const act = btn.getAttribute("data-act");
    const id = btn.getAttribute("data-id");
    const st = state.estimates.find(function (e) { return e.id === id; });
    if (!st) return;

    if (act === "send-est") {
      st.status = "sent";
      st.sentDay = state.cadenceDay;
      saveState(state);
      renderEstimates();
      renderScoreboard();
      bump($("s-estimates"));
      toast("Day " + state.cadenceDay + " SMS + email check-in sent (simulated)");
    } else if (act === "reply-est") {
      st.status = "replied";
      st.replied = true;
      saveState(state);
      renderEstimates();
      renderScoreboard();
      bump($("s-rev"));
      toast("Homeowner replied — automated follow-up paused automatically");
    }
  });

  $("run-estimates").addEventListener("click", function () {
    let count = 0;
    state.estimates.forEach(function (st) {
      if (!st.replied) {
        st.status = "sent";
        st.sentDay = state.cadenceDay;
        count++;
      }
    });
    saveState(state);
    renderEstimates();
    renderScoreboard();
    bump($("s-estimates"));
    toast("Sent Day " + state.cadenceDay + " check-ins to " + count + " quiet estimates (simulated)");
  });

  /* ---- Workflow 03: Seasonal Service Reminders ---- */
  function renderSeasonTabs() {
    document.querySelectorAll("#season-tabs .tab").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-season") === state.season);
    });
    const camp = CFG.seasonalCampaigns[state.season];
    $("season-summary").textContent = camp.seasonTag + " · " + camp.summary + " (Avg service visit: " + fmtMoney(camp.avgTicket) + ")";
  }

  $("season-tabs").addEventListener("click", function (ev) {
    const btn = ev.target.closest(".tab");
    if (!btn) return;
    state.season = btn.getAttribute("data-season");
    saveState(state);
    renderSeasonTabs();
    renderSeasonalList();
  });

  function renderSeasonalList() {
    const wrap = $("seasonal-list");
    const camp = CFG.seasonalCampaigns[state.season];
    const sentIds = state.seasonalSent[state.season] || [];
    const bookedIds = state.seasonalBooked[state.season] || [];
    wrap.innerHTML = "";

    CFG.pastClients.forEach(function (c) {
      const isSent = sentIds.indexOf(c.id) !== -1;
      const isBooked = bookedIds.indexOf(c.id) !== -1;
      const msg = fillTemplate(camp.template, {
        firstName: c.firstName,
        owner: CFG.company.ownerName,
        short: CFG.company.shortName,
        lastService: c.lastService,
        town: c.town,
        serviceUrl: CFG.company.serviceUrl
      });

      let stHtml = '<span class="st">Opted in &middot; Built ' + esc(c.builtYear) + '</span>';
      if (isBooked) {
        stHtml = '<span class="st st-booked">Booked ' + esc(camp.label) + ' (' + fmtMoney(camp.avgTicket) + ')</span>';
      } else if (isSent) {
        stHtml = '<span class="st st-sent">Reminder sent</span>';
      }

      const div = document.createElement("div");
      div.className = "item";
      div.innerHTML =
        '<div class="crow">' +
          '<div>' +
            '<div class="cname">' + esc(c.firstName) + '</div>' +
            '<div class="cmeta">' + esc(c.lastService) + ' &middot; ' + esc(c.town) + ' &middot; ' + esc(c.contact) + '</div>' +
            stHtml +
          '</div>' +
        '</div>' +
        (state.seasonalPreview || isSent || isBooked
          ? '<div class="msg"><div class="msg-h">' + esc(camp.label) + ' reminder</div>' + esc(msg) + '</div>'
          : '');
      wrap.appendChild(div);
    });
  }

  $("preview-seasonal").addEventListener("click", function () {
    state.seasonalPreview = !state.seasonalPreview;
    saveState(state);
    renderSeasonalList();
    toast(state.seasonalPreview ? "Showing personalized seasonal reminders" : "Hid reminder previews");
  });

  $("send-seasonal").addEventListener("click", function () {
    state.seasonalPreview = true;
    state.seasonalSent[state.season] = CFG.pastClients.map(function (c) { return c.id; });
    saveState(state);
    renderSeasonalList();
    toast("Sent " + CFG.seasonalCampaigns[state.season].label + " wave to 4 past clients (simulated)");
  });

  $("sim-seasonal").addEventListener("click", function () {
    state.seasonalPreview = true;
    state.seasonalSent[state.season] = CFG.pastClients.map(function (c) { return c.id; });
    // Realistic ~50% booking on small 4-client demo set (2 of 4 book)
    state.seasonalBooked[state.season] = [CFG.pastClients[0].id, CFG.pastClients[2].id];
    saveState(state);
    renderSeasonalList();
    renderScoreboard();
    bump($("s-seasonal"));
    bump($("s-rev"));
    toast("2 past clients booked their seasonal service slot (simulated)");
  });

  /* ---- Reset ---- */
  $("reset").addEventListener("click", function () {
    state = defaultState();
    saveState(state);
    $("reply-wrap").classList.add("hidden");
    $("f-name").value = "";
    $("f-contact").value = "";
    $("f-notes").value = "";
    renderCadenceTabs();
    renderEstimates();
    renderSeasonTabs();
    renderSeasonalList();
    renderLog();
    renderScoreboard();
    toast("Demo reset for this browser");
  });

  /* ---- Initial Render ---- */
  renderPresets();
  renderCadenceTabs();
  renderEstimates();
  renderSeasonTabs();
  renderSeasonalList();
  renderLog();
  renderScoreboard();
})();
