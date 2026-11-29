(function () {
  var SITE = window.SITE || {};
  var MESSAGE = "היי, בקשר למיץ רימונים";

  // ---- Always open at the top, unless the link points at a section (#menu, #story...) ----
  function toTop() {
    if (!location.hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }
  toTop();
  window.addEventListener("pageshow", function (e) { if (e.persisted) toTop(); });

  // ---- Mobile menu (the three lines) ----
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  if (btn && nav) {
    var setOpen = function (open) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      nav.classList.toggle("is-open", open);
    };
    btn.addEventListener("click", function () {
      setOpen(btn.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".site-header")) setOpen(false);
    });
  }

  // ---- WhatsApp links ----
  var number = String(SITE.whatsapp || "").replace(/\D/g, "");
  var waHref = "https://wa.me/" + number + "?text=" + encodeURIComponent(MESSAGE);
  document.querySelectorAll(".js-wa").forEach(function (a) {
    a.href = waHref;
    a.target = "_blank";
    a.rel = "noopener";
  });

  // ---- Waze navigation (defaults to the market until an exact address is set) ----
  var wazeQuery = SITE.waze || "שוק התקווה, תל אביב";
  document.querySelectorAll(".js-waze").forEach(function (a) {
    a.href = "https://waze.com/ul?q=" + encodeURIComponent(wazeQuery) + "&navigate=yes";
    a.target = "_blank";
    a.rel = "noopener";
  });

  // ---- Opening hours (a list of { days, time }; shown only when filled in) ----
  var hoursLists = document.querySelectorAll(".js-hours");
  var hoursData = SITE.hours;
  if (hoursLists.length && hoursData && hoursData.length) {
    var rows = Array.isArray(hoursData) ? hoursData : [{ days: "", time: String(hoursData) }];
    hoursLists.forEach(function (ul) {
      ul.innerHTML = "";
      rows.forEach(function (r) {
        var li = document.createElement("li");
        if (r.days) {
          var d = document.createElement("span");
          d.textContent = r.days;
          li.appendChild(d);
        }
        var tm = document.createElement("span");
        tm.textContent = r.time;
        li.appendChild(tm);
        ul.appendChild(li);
      });
      ul.hidden = false;
    });
  }

  // ---- Owners line and "since" badge (shown only when filled in) ----
  var owners = SITE.owners || {};
  var ownersLine = document.getElementById("owners");
  if (ownersLine && owners.names) {
    ownersLine.textContent = "הבעלים: " + owners.names;
    ownersLine.hidden = false;
  }
  var badge = document.getElementById("badge");
  if (badge && owners.since) {
    badge.innerHTML = "מאז<br>" + String(owners.since).replace(/[<>&]/g, "");
  }

  // ---- Press articles and linked videos: cards that open in a new tab (shown only when provided) ----
  function linkCards(list, grid, section, cta) {
    var items = (list || []).filter(function (a) { return a && a.title && /^https?:\/\//.test(a.url || ""); });
    if (!grid || !items.length) return;
    items.forEach(function (a) {
      var li = document.createElement("li");
      var link = document.createElement("a");
      link.className = "press-card";
      link.href = a.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      [["press-source", a.source], ["press-title", a.title], ["press-date", a.date], ["press-note", a.note]].forEach(function (pt) {
        if (!pt[1]) return;
        var el = document.createElement("span");
        el.className = pt[0];
        el.textContent = pt[1];
        link.appendChild(el);
      });
      var more = document.createElement("span");
      more.className = "press-more";
      more.textContent = cta;
      link.appendChild(more);
      li.appendChild(link);
      grid.appendChild(li);
    });
    if (section) section.hidden = false;
    grid.hidden = false;
  }
  linkCards(SITE.press, document.getElementById("press-grid"), document.getElementById("press"), "לקריאת הכתבה");
  linkCards(SITE.videoLinks, document.getElementById("video-links"), null, "לצפייה בסרטון");

  // ---- Customer quotes: a grid, 10 at first, "show more" reveals 10 at a time ----
  var quotesSection = document.getElementById("quotes");
  var quotesGrid = document.getElementById("quotes-grid");
  var moreBtn = document.getElementById("quotes-more");
  var quotesStatus = document.getElementById("quotes-status");
  var quotes = (SITE.quotes || [])
    .map(function (q) { return typeof q === "string" ? { text: q } : q; })
    .filter(function (q) { return q && q.text; });
  if (quotesSection && quotesGrid && quotes.length) {
    var STEP = 10;
    var shown = 0;
    var cards = quotes.map(function (q) {
      var li = document.createElement("li");
      li.className = "quote";
      li.hidden = true;
      var bq = document.createElement("blockquote");
      bq.textContent = q.text;
      li.appendChild(bq);
      if (q.name) {
        var who = document.createElement("p");
        who.className = "quote-who";
        var av = document.createElement("span");
        av.className = "avatar";
        av.setAttribute("aria-hidden", "true");
        av.textContent = q.name.charAt(0);
        var nm = document.createElement("span");
        nm.textContent = q.name;
        who.appendChild(av);
        who.appendChild(nm);
        if (q.rating) {
          var sc = document.createElement("span");
          sc.className = "quote-score";
          sc.textContent = q.rating + "/5";
          sc.setAttribute("aria-label", "דירוג " + q.rating + " מתוך 5");
          who.appendChild(sc);
        }
        li.appendChild(who);
      }
      quotesGrid.appendChild(li);
      return li;
    });
    var ratingEl = document.getElementById("quotes-rating");
    var scores = quotes.map(function (q) { return Number(q.rating); }).filter(function (n) { return n > 0; });
    if (ratingEl && scores.length) {
      var avg = scores.reduce(function (a, b) { return a + b; }, 0) / scores.length;
      ratingEl.innerHTML = "";
      [["rating-num", avg.toFixed(1)], ["rating-of", "מתוך 5"], ["rating-note", "ממוצע על בסיס " + scores.length + " ביקורות לקוחות"]].forEach(function (p) {
        var s = document.createElement("span");
        s.className = p[0];
        s.textContent = p[1];
        ratingEl.appendChild(s);
      });
      ratingEl.hidden = false;
    }
    var reveal = function () {
      var next = Math.min(shown + STEP, cards.length);
      for (var i = shown; i < next; i++) cards[i].hidden = false;
      shown = next;
      quotesStatus.textContent = "מוצגים " + shown + " מתוך " + cards.length;
      if (shown >= cards.length && moreBtn) moreBtn.hidden = true;
    };
    if (moreBtn) moreBtn.addEventListener("click", reveal);
    reveal();
    quotesSection.hidden = false;
  }

  // ---- YouTube videos (click to load, so the page stays fast) ----
  var grid = document.getElementById("videos");
  if (!grid) return;

  function youtubeId(value) {
    var s = String(value || "").trim();
    if (/^[\w-]{11}$/.test(s)) return s;
    var m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : "";
  }

  var ids = (SITE.videos || []).map(youtubeId).filter(Boolean);
  if (!ids.length) return; // keep the placeholders until real videos are added

  grid.innerHTML = "";
  ids.forEach(function (id) {
    var box = document.createElement("div");
    box.className = "video";
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", "הפעלת סרטון");
    b.innerHTML =
      '<img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg">' +
      '<span class="play" aria-hidden="true"></span>';
    b.addEventListener("click", function () {
      var frame = document.createElement("iframe");
      frame.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
      frame.title = "סרטון מהחנות";
      frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      frame.allowFullscreen = true;
      box.replaceChildren(frame);
    });
    box.appendChild(b);
    grid.appendChild(box);
  });
})();
