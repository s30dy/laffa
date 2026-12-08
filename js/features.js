/* ============================================================
   features.js  —  مميزات الموقع الإضافية
   1) رابط "My Trips" في القائمة (مع عدد المحفوظات)
   2) المفضلة: قلب جنب كل مكان وفندق
   3) الطقس: ويدجت لكل محافظة
   ============================================================ */
(function () {
  if (window.__lefaFeatures) return;
  window.__lefaFeatures = true;

  var KEY = "lefa_favorites";
  // إحداثيات كل محافظة (للطقس)  [خط العرض, خط الطول, الاسم]
  var COORDS = {
    cairo: [30.04, 31.24, "Cairo"], giza: [29.99, 31.21, "Giza"], alex: [31.20, 29.92, "Alexandria"],
    aswan: [24.09, 32.90, "Aswan"], luxor: [25.69, 32.64, "Luxor"], sharm: [27.91, 34.33, "Sharm El Sheikh"],
    gada: [27.26, 33.81, "Hurghada"], fayoum: [29.31, 30.84, "Fayoum"], ismailia: [30.59, 32.27, "Ismailia"],
    sokhna: [29.60, 32.32, "Ain Sokhna"], matrouh: [31.35, 27.24, "Marsa Matrouh"], alamein: [30.83, 28.95, "El Alamein"],
    marsaalam: [25.07, 34.89, "Marsa Alam"], gouna: [27.39, 33.68, "El Gouna"], siwa: [29.20, 25.52, "Siwa"],
    dahab: [28.50, 34.51, "Dahab"], portsaid: [31.27, 32.30, "Port Said"]
  };
  var page = location.pathname.split("/").pop().replace(/\.html$/i, "").toLowerCase();

  /* ---------- التخزين ---------- */
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
    updateBadge();
  }
  function favId(f) { return f.page + "|" + f.type + "|" + f.name; }
  function isFav(f) { var id = favId(f); return load().some(function (x) { return x.id === id; }); }
  function toggleFav(f) {
    var list = load(), id = favId(f), i = -1;
    list.forEach(function (x, k) { if (x.id === id) i = k; });
    if (i >= 0) { list.splice(i, 1); save(list); return false; }
    f.id = id; list.push(f); save(list); return true;
  }
  window.LefaFavs = { load: load, save: save, toggle: toggleFav, isFav: isFav, id: favId };

  /* ---------- التنسيق ---------- */
  var css = [
    ".lefa-badge{display:inline-block;min-width:20px;height:20px;line-height:20px;margin-left:8px;padding:0 6px;border-radius:10px;background:#FEA116;color:#fff;font-size:12px;font-weight:700;text-align:center}",
    ".nav-content li a.active .lefa-badge{background:#fff;color:#b86f00}",
    ".lefa-fav{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;margin-left:12px;border-radius:50%;border:2px solid rgba(255,255,255,.75);background:rgba(0,0,0,.25);color:#fff;font-size:20px;line-height:1;cursor:pointer;vertical-align:middle;transition:transform .2s ease,background .2s ease,color .2s ease}",
    ".lefa-fav:hover{transform:scale(1.12)}",
    ".lefa-fav.on{background:#fff;color:#e63946;border-color:#fff}",
    ".content .slide-show .hotel{position:relative}",
    ".lefa-fav.lefa-hotel-fav{position:absolute;top:12px;right:12px;margin:0;z-index:5;width:40px;height:40px}",
    ".lefa-toast{position:fixed;left:50%;bottom:28px;transform:translate(-50%,30px);background:#0F172B;color:#fff;padding:12px 22px;border-radius:999px;font:600 14px Montserrat,Arial,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3);opacity:0;pointer-events:none;transition:all .35s ease;z-index:99999}",
    ".lefa-toast.show{opacity:1;transform:translate(-50%,0)}",
    ".lefa-toast a{color:#FEA116;margin-left:8px;display:inline}",
    /* الطقس */
    ".lefa-weather{max-width:1100px;margin:30px auto 10px;padding:26px 30px;border-radius:22px;background:linear-gradient(135deg,#0F172B,#1d3557);color:#fff;box-shadow:0 14px 40px rgba(15,23,43,.25);font-family:Montserrat,Arial,sans-serif}",
    ".lefa-weather h3{margin:0 0 18px;font-size:20px;font-weight:700;color:#fff}",
    ".lefa-w-row{display:flex;flex-wrap:wrap;gap:26px;align-items:center}",
    ".lefa-w-now{display:flex;align-items:center;gap:16px;min-width:250px}",
    ".lefa-w-emoji{font-size:58px;line-height:1}",
    ".lefa-w-temp{font-size:44px;font-weight:800;line-height:1}",
    ".lefa-w-desc{font-size:15px;opacity:.9;margin-top:6px}",
    ".lefa-w-meta{font-size:13px;opacity:.75;margin-top:4px}",
    ".lefa-w-days{display:flex;flex:1;gap:12px;flex-wrap:wrap;justify-content:flex-end}",
    ".lefa-w-day{flex:1 1 90px;min-width:90px;max-width:130px;padding:14px 10px;border-radius:16px;background:rgba(255,255,255,.1);text-align:center}",
    ".lefa-w-day b{display:block;font-size:13px;opacity:.85}",
    ".lefa-w-day span{display:block;font-size:30px;margin:6px 0}",
    ".lefa-w-day small{font-size:13px}",
    ".lefa-w-msg{opacity:.8;font-size:14px}",
    "@media(max-width:700px){.lefa-weather{margin:20px 12px;padding:20px}.lefa-w-days{justify-content:center}}"
  ].join("\n");
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- رسالة صغيرة ---------- */
  var toast, toastTimer;
  function showToast(html) {
    if (!toast) { toast = document.createElement("div"); toast.className = "lefa-toast"; document.body.appendChild(toast); }
    toast.innerHTML = html;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2600);
  }

  /* ---------- رابط My Trips في القائمة ---------- */
  var badge;
  function updateBadge() {
    if (!badge) return;
    var n = load().length;
    badge.textContent = n;
    badge.style.display = n ? "inline-block" : "none";
  }
  /* ترتيب القائمة: Home - Discover - My Trips - Transport - About - Contact - Login */
  function orderMenu(ul) {
    var rank = { "index.html": 0, "travel.html": 1, "trips.html": 2, "trans.html": 3, "about.html": 4, "contact.html": 5, "login.html": 6 };
    var items = [].slice.call(ul.children).filter(function (x) { return x.tagName === "LI" && x.querySelector("a"); });
    items.sort(function (a, b) {
      function r(li) {
        var h = (li.querySelector("a").getAttribute("href") || "").replace(/\\/g, "/").split("/").pop().toLowerCase();
        return h in rank ? rank[h] : 50;
      }
      return r(a) - r(b);
    });
    items.forEach(function (li) { ul.appendChild(li); });
  }
  function addNavLink() {
    var ul = document.querySelector(".nav-content");
    if (!ul || ul.querySelector('a[href$="trips.html"]')) return;
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = "trips.html";
    a.innerHTML = "My Trips ";
    badge = document.createElement("span");
    badge.className = "lefa-badge";
    a.appendChild(badge);
    if (page === "trips") a.classList.add("active");
    li.appendChild(a);
    // بعد لينك Discover لو موجود، وإلا في الآخر
    var disc = ul.querySelector('a[href$="Travel.html"]');
    var host = disc && disc.closest("li");
    if (host && host.parentNode === ul) ul.insertBefore(li, host.nextSibling); else ul.appendChild(li);
    orderMenu(ul);
    updateBadge();
  }

  /* ---------- القلوب (المفضلة) ---------- */
  function heart(f, extraClass) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "lefa-fav" + (extraClass ? " " + extraClass : "");
    function paint() {
      var on = isFav(f);
      b.classList.toggle("on", on);
      b.textContent = on ? "♥" : "♡";
      b.title = on ? "Remove from My Trips" : "Save to My Trips";
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.setAttribute("aria-label", b.title);
    }
    b.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      var on = toggleFav({ type: f.type, gov: f.gov, page: f.page, name: f.name });
      paint();
      showToast(on ? "Saved to My Trips <a href=\"trips.html\">View</a>" : "Removed from My Trips");
    });
    paint();
    return b;
  }
  function addHearts() {
    var govEl = document.querySelector(".gover-name");
    var gov = (COORDS[page] && COORDS[page][2]) || (govEl ? govEl.textContent.trim() : "Egypt");
    var file = page + ".html";
    document.querySelectorAll(".landmark .descriotion > div").forEach(function (box) {
      var n = box.querySelector(".land-name");
      if (!n || n.querySelector(".lefa-fav")) return;
      var name = n.textContent.trim();
      n.appendChild(heart({ type: "place", gov: gov, page: file, name: name }));
    });
    document.querySelectorAll(".hotels .hotel").forEach(function (h) {
      var n = h.querySelector(".hotel-name");
      if (!n || h.querySelector(".lefa-fav")) return;
      h.appendChild(heart({ type: "hotel", gov: gov, page: file, name: n.textContent.trim() }, "lefa-hotel-fav"));
    });
  }

  /* ---------- الطقس ---------- */
  var WMO = {
    0: ["☀️", "Clear sky"], 1: ["🌤️", "Mostly clear"], 2: ["⛅", "Partly cloudy"], 3: ["☁️", "Cloudy"],
    45: ["🌫️", "Fog"], 48: ["🌫️", "Fog"], 51: ["🌦️", "Light drizzle"], 53: ["🌦️", "Drizzle"], 55: ["🌦️", "Heavy drizzle"],
    61: ["🌧️", "Light rain"], 63: ["🌧️", "Rain"], 65: ["🌧️", "Heavy rain"], 71: ["🌨️", "Light snow"], 73: ["🌨️", "Snow"], 75: ["🌨️", "Heavy snow"],
    80: ["🌦️", "Rain showers"], 81: ["🌧️", "Rain showers"], 82: ["🌧️", "Heavy showers"], 95: ["⛈️", "Thunderstorm"], 96: ["⛈️", "Thunderstorm"], 99: ["⛈️", "Thunderstorm"]
  };
  function wmo(code) { return WMO[code] || (code >= 51 && code < 70 ? WMO[63] : code >= 80 && code < 90 ? WMO[81] : ["🌡️", "—"]); }

  function addWeather() {
    var c = COORDS[page];
    var content = document.querySelector(".content");
    if (!c || !content || !document.querySelector(".landmark") || document.getElementById("lefa-weather")) return;
    var box = document.createElement("section");
    box.id = "lefa-weather";
    box.className = "lefa-weather";
    box.innerHTML = "<h3>🌤️ Weather in " + c[2] + "</h3><div class=\"lefa-w-msg\">Loading the forecast…</div>";
    content.insertBefore(box, content.firstChild);

    var url = "https://api.open-meteo.com/v1/forecast?latitude=" + c[0] + "&longitude=" + c[1] +
      "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5";
    fetch(url).then(function (r) { return r.json(); }).then(function (d) {
      var cur = d.current, day = d.daily, w = wmo(cur.weather_code);
      var days = "";
      for (var i = 1; i < day.time.length; i++) {
        var dw = wmo(day.weather_code[i]);
        var name = new Date(day.time[i] + "T12:00:00").toLocaleDateString("en-US", { weekday: "short" });
        days += "<div class=\"lefa-w-day\"><b>" + name + "</b><span>" + dw[0] + "</span><small>" +
          Math.round(day.temperature_2m_max[i]) + "° / " + Math.round(day.temperature_2m_min[i]) + "°</small></div>";
      }
      box.innerHTML = "<h3>🌤️ Weather in " + c[2] + "</h3><div class=\"lefa-w-row\">" +
        "<div class=\"lefa-w-now\"><div class=\"lefa-w-emoji\">" + w[0] + "</div><div><div class=\"lefa-w-temp\">" +
        Math.round(cur.temperature_2m) + "°C</div><div class=\"lefa-w-desc\">" + w[1] + "</div><div class=\"lefa-w-meta\">💧 " +
        Math.round(cur.relative_humidity_2m) + "%  ·  💨 " + Math.round(cur.wind_speed_10m) + " km/h</div></div></div>" +
        "<div class=\"lefa-w-days\">" + days + "</div></div>";
    }).catch(function () {
      box.innerHTML = "<h3>🌤️ Weather in " + c[2] + "</h3><div class=\"lefa-w-msg\">The forecast is not available right now. Please check your internet connection.</div>";
    });
  }

  function init() { addNavLink(); addHearts(); addWeather(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.addEventListener("storage", function (e) { if (e.key === KEY) updateBadge(); });
})();
