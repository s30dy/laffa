/* ============================================================
   discover.js  —  بحث وفلتر في صفحة Discover
   لازم يتحمّل بعد js/data.js
   ============================================================ */
(function () {
  var data = window.LEFA_DATA;
  var container = document.querySelector(".gallery-container");
  var grid = document.querySelector(".gallery-grid");
  if (!data || !container || !grid) return;

  var css = [
    ".lefa-tools{max-width:1100px;margin:34px auto 6px;padding:0 20px;text-align:center;font-family:Montserrat,Arial,sans-serif}",
    ".lefa-search{position:relative;max-width:560px;margin:0 auto 18px}",
    ".lefa-search input{width:100%;box-sizing:border-box;padding:15px 50px 15px 22px;border:2px solid #e3e8ef;border-radius:999px;font-size:16px;font-family:inherit;outline:none;background:#fff;transition:border-color .25s,box-shadow .25s}",
    ".lefa-search input:focus{border-color:#FEA116;box-shadow:0 0 0 4px rgba(254,161,22,.18)}",
    ".lefa-search span{position:absolute;right:20px;top:50%;transform:translateY(-50%);font-size:18px;pointer-events:none}",
    ".lefa-chips{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}",
    ".lefa-chips button{padding:10px 20px;border-radius:999px;border:2px solid #e3e8ef;background:#fff;font:600 14px Montserrat,Arial,sans-serif;color:#0F172B;cursor:pointer;transition:all .25s}",
    ".lefa-chips button:hover{border-color:#FEA116;color:#b86f00}",
    ".lefa-chips button.on{background:#FEA116;border-color:#FEA116;color:#fff;box-shadow:0 8px 18px rgba(254,161,22,.35)}",
    ".lefa-count{margin:16px 0 0;font-size:14px;color:#5b6577}",
    ".lefa-empty{display:none;text-align:center;padding:50px 20px;color:#5b6577;font:16px Montserrat,Arial,sans-serif}",
    ".lefa-match{margin:6px 0 0;font:600 13px Montserrat,Arial,sans-serif;color:#b86f00}"
  ].join("\n");
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var FILTERS = [["all", "All"], ["coastal", "🏖️ Coastal"], ["historic", "🏛️ Historic"], ["nature", "🏜️ Desert & Nature"]];
  var tools = document.createElement("div");
  tools.className = "lefa-tools";
  tools.innerHTML =
    "<div class=\"lefa-search\"><input type=\"search\" id=\"lefa-q\" placeholder=\"Search a city or a place… (e.g. Siwa, Blue Hole)\" autocomplete=\"off\"><span>🔍</span></div>" +
    "<div class=\"lefa-chips\">" + FILTERS.map(function (f, i) {
      return "<button type=\"button\" data-f=\"" + f[0] + "\" class=\"" + (i ? "" : "on") + "\">" + f[1] + "</button>";
    }).join("") + "</div><p class=\"lefa-count\" id=\"lefa-count\"></p>";
  container.parentNode.insertBefore(tools, container);

  var empty = document.createElement("div");
  empty.className = "lefa-empty";
  empty.textContent = "No destinations match your search. Try another name or choose “All”.";
  container.appendChild(empty);

  // نربط كل كارت ببياناته من اسم الصفحة اللي بيفتحها
  var cards = [].slice.call(grid.querySelectorAll(".gallery-item")).map(function (el) {
    var a = el.querySelector("a");
    var file = a ? (a.getAttribute("href") || "").split("/").pop().replace(/\.html$/i, "").toLowerCase() : "";
    var d = data[file] || null;
    var cap = (el.querySelector(".image-caption") || {}).textContent || "";
    return { el: el, d: d, cap: cap.toLowerCase(), matchEl: null };
  });

  var active = "all", q = "";
  function norm(s) { return (s || "").toLowerCase().replace(/[^a-z0-9\u0600-\u06ff ]+/g, " ").replace(/\s+/g, " ").trim(); }

  function apply() {
    var shown = 0, nq = norm(q);
    cards.forEach(function (c) {
      var ok = true, matchPlace = "";
      if (active !== "all") ok = !!(c.d && c.d.tags.indexOf(active) >= 0);
      if (ok && nq) {
        var hay = norm(c.cap + " " + (c.d ? c.d.name : ""));
        var inName = hay.indexOf(nq) >= 0;
        if (!inName && c.d) {
          for (var i = 0; i < c.d.places.length; i++) {
            if (norm(c.d.places[i].n).indexOf(nq) >= 0) { matchPlace = c.d.places[i].n; break; }
          }
        }
        ok = inName || !!matchPlace;
      }
      c.el.style.display = ok ? "" : "none";
      if (c.matchEl) { c.matchEl.remove(); c.matchEl = null; }
      if (ok && matchPlace) {
        c.matchEl = document.createElement("div");
        c.matchEl.className = "lefa-match";
        c.matchEl.textContent = "📍 " + matchPlace;
        var cap = c.el.querySelector(".image-caption");
        if (cap) cap.parentNode.insertBefore(c.matchEl, cap.nextSibling);
      }
      if (ok) shown++;
    });
    document.getElementById("lefa-count").textContent = shown + (shown === 1 ? " destination" : " destinations");
    empty.style.display = shown ? "none" : "block";
  }

  document.getElementById("lefa-q").addEventListener("input", function (e) { q = e.target.value; apply(); });
  tools.querySelectorAll(".lefa-chips button").forEach(function (b) {
    b.addEventListener("click", function () {
      active = b.getAttribute("data-f");
      tools.querySelectorAll(".lefa-chips button").forEach(function (x) { x.classList.toggle("on", x === b); });
      apply();
    });
  });
  var preset = new URLSearchParams(location.search).get("q");
  if (preset) { q = preset; document.getElementById("lefa-q").value = preset; }
  apply();
})();
