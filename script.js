// Zachowanie strony: sekcje, dźwięk, osiągnięcia, ekwipunek, kopiowanie.
(function () {
  "use strict";
  var IDS = ["o-mnie", "projekty", "umiejetnosci", "budowanie", "kontakt"];
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  function $(sel) { return document.querySelector(sel); }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  /* ---------- Dźwięk ---------- */
  var soundBtn = $("#sound");
  var soundOn = true;
  var audio = null;
  try { if (localStorage.getItem("pawel-sound") === "off") soundOn = false; } catch (e) {}

  function paintSound() {
    soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
    soundBtn.textContent = soundOn ? "DŹWIĘK: WŁ" : "DŹWIĘK: WYŁ";
  }
  function blip(freq, dur, delay) {
    if (!soundOn) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var t0 = audio.currentTime + (delay || 0);
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = "square"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.04, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(audio.destination);
      o.start(t0); o.stop(t0 + dur);
    } catch (e) { /* brak dźwięku */ }
  }
  soundBtn.addEventListener("click", function () {
    soundOn = !soundOn;
    try { localStorage.setItem("pawel-sound", soundOn ? "on" : "off"); } catch (e) {}
    paintSound();
    blip(520, 0.08);
  });
  paintSound();

  /* ---------- Motyw dnia i nocy ---------- */
  var themeBtn = $("#theme-toggle");
  var dayTheme = false;
  try { dayTheme = localStorage.getItem("pawel-theme") === "day"; } catch (e) {}

  function paintTheme() {
    root.setAttribute("data-theme", dayTheme ? "day" : "night");
    themeBtn.setAttribute("aria-pressed", dayTheme ? "true" : "false");
    themeBtn.textContent = dayTheme ? "DZIEŃ: WŁ" : "DZIEŃ: WYŁ";
    window.dispatchEvent(new Event("themechange"));
  }
  themeBtn.addEventListener("click", function () {
    dayTheme = !dayTheme;
    try { localStorage.setItem("pawel-theme", dayTheme ? "day" : "night"); } catch (e) {}
    paintTheme();
    blip(dayTheme ? 660 : 360, 0.08);
  });
  paintTheme();

  /* ---------- Powiadomienia ---------- */
  var toastEl = $("#toast"), toastTimer;
  function toast(title, text) {
    toastEl.querySelector(".t-title").textContent = title;
    toastEl.querySelector(".t-text").textContent = text;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 4000);
  }

  /* ---------- Ukryte diamenty ---------- */
  var diamondButtons = all("[data-diamond]");
  var foundDiamonds = {};
  try {
    var savedDiamonds = localStorage.getItem("pawel-diamonds");
    if (savedDiamonds) {
      savedDiamonds.split(",").forEach(function (id) {
        if (/^[1-3]$/.test(id)) foundDiamonds[id] = true;
      });
    }
  } catch (e) {}

  function paintDiamonds() {
    var count = Object.keys(foundDiamonds).length;
    $("#gem-count").textContent = count + "/" + diamondButtons.length;
    diamondButtons.forEach(function (button) {
      var found = !!foundDiamonds[button.getAttribute("data-diamond")];
      button.classList.toggle("found", found);
      button.setAttribute("aria-pressed", found ? "true" : "false");
      button.setAttribute("aria-label", found ? "Diament zebrany" : "Znajdź ukryty diament");
      button.disabled = found;
    });
  }

  paintDiamonds();
  diamondButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var id = button.getAttribute("data-diamond");
      if (foundDiamonds[id]) return;
      foundDiamonds[id] = true;
      paintDiamonds();
      try { localStorage.setItem("pawel-diamonds", Object.keys(foundDiamonds).join(",")); } catch (e) {}
      var count = Object.keys(foundDiamonds).length;
      if (count === diamondButtons.length) {
        toast("Osiągnięcie odblokowane!", "Poszukiwacz skarbów: zebrano wszystkie diamenty!");
        blip(660, 0.1, 0); blip(880, 0.1, 0.1); blip(1320, 0.18, 0.2);
      } else {
        toast("Diament znaleziony!", "Masz " + count + "/" + diamondButtons.length + ". Szukaj dalej!");
        blip(880, 0.1);
      }
    });
  });

  /* ---------- Budowanie świata ---------- */
  var blockNames = { grass: "trawę", dirt: "ziemię", stone: "kamień", diamond: "diament" };
  var paletteBlocks = all(".palette-block");
  var buildCells = all(".build-cell");
  var worldBlocks = buildCells.map(function (cell) { return cell.getAttribute("data-block"); });
  var selectedBlock = "grass";
  try {
    var savedWorld = localStorage.getItem("pawel-world");
    if (savedWorld) {
      var savedBlocks = savedWorld.split(",");
      var validWorld = savedBlocks.length === buildCells.length && savedBlocks.every(function (block) {
        return block === "empty" || Object.prototype.hasOwnProperty.call(blockNames, block);
      });
      if (validWorld) worldBlocks = savedBlocks;
    }
  } catch (e) {}

  function paintWorld() {
    var placed = 0;
    buildCells.forEach(function (cell, i) {
      var type = worldBlocks[i];
      cell.setAttribute("data-block", type);
      cell.setAttribute("aria-label", "Pole " + (i + 1) + ": " + (type === "empty" ? "puste" : blockNames[type]));
      if (type !== "empty") placed += 1;
    });
    $("#world-count").textContent = placed;
  }

  function saveWorld() {
    try { localStorage.setItem("pawel-world", worldBlocks.join(",")); } catch (e) {}
  }

  paletteBlocks.forEach(function (button) {
    button.addEventListener("click", function () {
      selectedBlock = button.getAttribute("data-block");
      paletteBlocks.forEach(function (item) {
        var selected = item === button;
        item.classList.toggle("selected", selected);
        item.setAttribute("aria-pressed", selected ? "true" : "false");
      });
      $("#build-status").textContent = "Wybrano " + blockNames[selectedBlock] + ". Kliknij puste pole, aby postawić blok.";
      blip(420, 0.05);
    });
  });

  buildCells.forEach(function (cell, i) {
    cell.addEventListener("click", function () {
      var currentBlock = worldBlocks[i];
      if (currentBlock === "empty") {
        worldBlocks[i] = selectedBlock;
        $("#build-status").textContent = "Postawiono " + blockNames[selectedBlock] + " na polu " + (i + 1) + ".";
        blip(560, 0.06);
      } else {
        worldBlocks[i] = "empty";
        $("#build-status").textContent = "Wykopano " + blockNames[currentBlock] + " z pola " + (i + 1) + ".";
        blip(190, 0.07);
      }
      paintWorld();
      saveWorld();
      cell.classList.remove("block-pop");
      void cell.offsetWidth;
      cell.classList.add("block-pop");
    });
  });
  paintWorld();

  /* ---------- Sekcje ---------- */
  var tabs = all("[role=tab]");
  var visited = {};
  var awarded = false;

  function show(id) {
    if (IDS.indexOf(id) === -1) id = IDS[0];
    IDS.forEach(function (name) {
      var panel = document.getElementById(name);
      var tab = document.getElementById("tab-" + name);
      var on = name === id;
      if (on && panel.hidden) {
        panel.hidden = false;
        panel.classList.remove("enter");
        void panel.offsetWidth;
        panel.classList.add("enter");
      } else if (!on) {
        panel.hidden = true;
      }
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
    });
    visited[id] = true;
    var count = Object.keys(visited).length;
    $("#found").textContent = count;
    all(".pips i").forEach(function (p, i) { p.classList.toggle("on", i < count); });
    if (count === IDS.length && !awarded) {
      awarded = true;
      toast("Osiągnięcie odblokowane!", "Zwiedzacz: odwiedziłeś wszystkie sekcje.");
      blip(660, 0.1, 0); blip(880, 0.1, 0.1); blip(1320, 0.18, 0.2);
    }
  }
  function current() { return (location.hash || "").replace("#", ""); }
  function go(id) {
    try { location.hash = id; } catch (e) {}
    show(id);
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { blip(300, 0.07); go(tab.getAttribute("data-target")); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") next = tabs[(i + tabs.length - 1) % tabs.length];
      if (next) { e.preventDefault(); next.focus(); next.click(); }
    });
  });
  all("[data-go]").forEach(function (b) {
    b.addEventListener("click", function () {
      blip(300, 0.07);
      go(b.getAttribute("data-go"));
      $("#nav").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  });
  window.addEventListener("hashchange", function () { show(current()); });
  show(current());

  /* ---------- Napis maszynowy ---------- */
  var typed = $("#typed");
  if (typed && !reduce) {
    var full = typed.getAttribute("data-text") || typed.textContent;
    var n = 0;
    typed.textContent = "";
    (function step() {
      n += 1;
      typed.textContent = full.slice(0, n);
      if (n < full.length) setTimeout(step, 42);
    })();
  }

  /* ---------- Kostka ---------- */
  var scene = $("#cube-scene");
  if (scene) {
    scene.addEventListener("click", function () {
      blip(180, 0.12);
      scene.classList.remove("hop");
      void scene.offsetWidth;
      scene.classList.add("hop");
    });
  }

  /* ---------- Projekty ---------- */
  all(".more").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var box = document.getElementById(btn.getAttribute("aria-controls"));
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      btn.textContent = open ? "SZCZEGÓŁY" : "ZWIŃ";
      box.hidden = open;
      blip(open ? 240 : 360, 0.06);
    });
  });

  /* ---------- Ekwipunek ---------- */
  var slots = all(".slot[data-name]");
  function pick(i) {
    var s = slots[i];
    if (!s) return;
    slots.forEach(function (x) { x.classList.toggle("sel", x === s); });
    $("#si-name").textContent = s.getAttribute("data-name");
    $("#si-level").textContent = "poziom " + s.getAttribute("data-level") + "/10";
    $("#si-desc").textContent = s.getAttribute("data-desc");
    blip(420 + i * 40, 0.05);
  }
  slots.forEach(function (s, i) { s.addEventListener("click", function () { pick(i); }); });
  if (slots.length) slots[0].classList.add("sel");
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.getElementById("umiejetnosci").hidden) return;
    if (/^[1-9]$/.test(e.key)) pick(parseInt(e.key, 10) - 1);
  });

  /* ---------- Kopiowanie ---------- */
  function fallbackCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      if (ok) resolve(); else reject();
    });
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { return fallbackCopy(text); });
    }
    return fallbackCopy(text);
  }
  all("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var text = b.getAttribute("data-copy");
      copy(text).then(function () {
        toast("Skopiowano", text);
        blip(700, 0.08);
      }, function () {
        toast("Nie udało się skopiować", "Zaznacz tekst i skopiuj ręcznie.");
      });
    });
  });
})();
