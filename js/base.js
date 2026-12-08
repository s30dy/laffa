(function () {
  var landmark = document.querySelector(".landmark");
  if (!landmark) return;

  var bg = document.getElementById("bg-image");
  var bgOriginal = bg ? bg.src : "";
  var tiles = [], descs = [], pics = [];

  // نجمع الصور والأوصاف تلقائيًا (image1, image2 ... و des1, des2 ...)
  for (var i = 1; landmark.querySelector(".image" + i); i++) {
    tiles.push(landmark.querySelector(".image" + i));
    pics.push(landmark.querySelector(".image" + i).querySelector("img, video"));
    var d = landmark.querySelector(".des" + i);
    descs.push(d ? d.parentElement : null);
  }

  var current = -1;                 // الصورة المفتوحة حاليًا
  var timer = null;                 // تأخير بسيط عشان ما تتفتحش بالغلط
  var canHover = window.matchMedia && window.matchMedia("(hover: hover)").matches;

  function setBackground(src, show) {
    if (!bg) return;
    bg.classList.add("hidden");
    setTimeout(function () {
      bg.src = src;
      bg.style.display = show ? "block" : "none";
      bg.classList.remove("hidden");
    }, 200);
  }

  function activate(n) {
    if (current === n) return;
    if (current !== -1) deactivate();
    current = n;
    tiles.forEach(function (t, j) {
      if (j === n) { t.classList.add("active"); t.style.pointerEvents = "auto"; }
      else { t.classList.add("goright"); t.style.pointerEvents = "none"; }
    });
    if (descs[n]) descs[n].classList.add("aber");
    var pic = pics[n];
    if (pic && pic.tagName === "VIDEO") { pic.muted = false; var p = pic.play(); if (p && p.catch) p.catch(function () {}); }
    setBackground(pic ? (pic.tagName === "VIDEO" ? pic.poster : pic.src) : bgOriginal, true);
  }

  function deactivate() {
    if (current === -1) return;
    var n = current;
    current = -1;
    tiles.forEach(function (t) {
      t.classList.remove("active");
      t.classList.remove("goright");
      t.style.pointerEvents = "";
    });
    if (descs[n]) descs[n].classList.remove("aber");
    if (pics[n] && pics[n].tagName === "VIDEO") pics[n].muted = true;
    setBackground(bgOriginal, false);
  }

  tiles.forEach(function (tile, n) {
    if (canHover) {
      // الكمبيوتر: أول ما الماوس يجي على الصورة تكبر
      tile.addEventListener("mouseenter", function () {
        clearTimeout(timer);
        timer = setTimeout(function () { activate(n); }, 120);
      });
      tile.addEventListener("mouseleave", function () { clearTimeout(timer); });
    } else {
      // الموبايل: بالضغط
      tile.addEventListener("click", function () {
        if (current === n) deactivate(); else activate(n);
      });
    }
  });

  // أول ما الماوس يخرج من منطقة الأماكن، ترجع الصور لحالتها
  if (canHover) landmark.addEventListener("mouseleave", function () {
    clearTimeout(timer);
    deactivate();
  });

  // خلفية ال landing
  var landBg = document.querySelector(".landing-pg img");
  var goveImg = document.querySelector(".gover-image img");
  if (landBg && goveImg) landBg.src = goveImg.src;
})();

// ربط الأزرار الفاضية (see more / book / details) بلينكات حقيقية
(function () {
  var gov = document.querySelector(".gover-name");
  var city = gov ? gov.textContent.trim() : "Egypt";
  var maps = "https://www.google.com/maps/search/";
  var booking = "https://www.booking.com/searchresults.html?ss=" + encodeURIComponent(city + ", Egypt");

  function isEmpty(a) {
    var h = a.getAttribute("href");
    return h === null || h === "" || h === "#";
  }
  function setLink(a, url) {
    if (!isEmpty(a)) return;
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
  }

  // see more: بحث الخريطة عن اسم المكان
  document.querySelectorAll(".landmark .descriotion > div").forEach(function (box) {
    var name = box.querySelector(".land-name");
    var a = box.querySelector(".btn a");
    if (name && a) setLink(a, maps + encodeURIComponent(name.textContent.trim() + " " + city));
  });

  // الفنادق: Booking.com
  document.querySelectorAll(".hotels .hotel-b a").forEach(function (a) { setLink(a, booking); });

  // المطاعم: بحث الخريطة
  document.querySelectorAll(".restorants .restorant-b a").forEach(function (a) {
    setLink(a, maps + encodeURIComponent("restaurants in " + city + " Egypt"));
  });

  // الضغط في أي مكان على الزرار (مش على الكلمة بس) يفتح اللينك
  document.querySelectorAll(".btn, .hotel-b button, .restorant-b button").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      var a = btn.querySelector("a");
      if (a && a.getAttribute("href") && e.target !== a) a.click();
    });
  });
})();
