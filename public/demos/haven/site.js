(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- The film: plays muted on arrival; "with sound" restarts it with the voice.
  const film = $("#film"), pause = $("#film-pause");
  let fullFilm = false;
  const setPaused = (p) => { pause.setAttribute("aria-label", p ? "Play the film" : "Pause the film"); pause.setAttribute("aria-pressed", String(p)); };
  const sound = $("#film-sound");
  const cc = $("#film-cc"), ccLine = $("#cc-line");
  let ccOn = false;
  const secs = (h, m, s) => +h * 3600 + +m * 60 + +s;
  const cues = ($("#film-captions")?.textContent || "").split(/\n\s*\n/).map((b) => {
    const m = b.match(/(\d+):(\d+):([\d.]+)\s*-->\s*(\d+):(\d+):([\d.]+)[^\n]*\n([\s\S]+)/);
    return m && { a: secs(m[1], m[2], m[3]), b: secs(m[4], m[5], m[6]), text: m[7].trim() };
  }).filter(Boolean);
  // The buttons follow the video itself, so its own controls and the end of the film keep them right.
  const hero = $(".hero");
  // With the full film playing, the page's words step aside; they come back when it pauses or ends.
  film.addEventListener("play", () => { setPaused(false); if (fullFilm) { hero.classList.add("watching"); sound.textContent = "Playing"; } });
  film.addEventListener("pause", () => { setPaused(true); hero.classList.remove("watching"); if (fullFilm && !film.ended) sound.textContent = "Resume the film"; });
  const HERO_SOURCES = '<source src="meridian-film-hero.mp4" type="video/mp4"><source src="meridian-film-hero.webm" type="video/webm">';
  // When the full film ends, the page goes back to its short, silent loop, so the film's end card
  // never sits frozen under the page's words.
  film.addEventListener("ended", () => {
    hero.classList.remove("watching"); sound.textContent = "Watch again";
    if (!fullFilm) return;
    fullFilm = false; film.innerHTML = HERO_SOURCES; film.load(); cc.hidden = true; showCue();
    film.muted = true; film.loop = true; film.controls = false;
    if (!reduce) film.play().catch(() => setPaused(true)); else setPaused(true);
  });
  setPaused(true);
  if (!reduce) film.play().catch(() => setPaused(true));
  pause.addEventListener("click", () => { if (film.paused) film.play().catch(() => {}); else { film.pause(); setPaused(true); } });
  // The hero plays a short cut. "With sound" loads the full film and plays it from the start.
  sound.addEventListener("click", () => {
    if (fullFilm && film.paused && !film.ended && film.currentTime > 0) { film.play().catch(() => setPaused(true)); return; }
    if (!fullFilm) {
      fullFilm = true;
      film.innerHTML = '<source src="meridian-film.mp4" type="video/mp4"><source src="meridian-film.webm" type="video/webm">';
      cc.hidden = !cues.length;
      film.load();
    }
    film.muted = false; film.loop = false; film.controls = true; film.currentTime = 0;
    film.play().catch(() => setPaused(true));
  });

  // ---- Captions for the full film. The film carries no words on its picture; the guide's words are in
  // the page (the build fills #film-captions from the film's WebVTT), shown only when the viewer turns
  // them on, in a strip under the film.
  function showCue() {
    const on = ccOn && fullFilm, t = film.currentTime, c = on && cues.find((q) => t >= q.a && t <= q.b);
    ccLine.hidden = !on; ccLine.textContent = c ? c.text : "";
  }
  film.addEventListener("timeupdate", showCue);
  cc.addEventListener("click", () => { ccOn = !ccOn; cc.setAttribute("aria-pressed", String(ccOn)); cc.textContent = ccOn ? "Captions on" : "Captions"; showCue(); });

  // ---- Menu (narrow screens) and the current section in the nav.
  const menu = $("#menu"), links = $("#nav-links");
  menu.addEventListener("click", () => { const open = links.classList.toggle("open"); menu.setAttribute("aria-expanded", String(open)); });
  links.addEventListener("click", (e) => { if (e.target.closest("a")) { links.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); } });
  const navFor = Object.fromEntries([...links.querySelectorAll("a")].map((a) => [a.getAttribute("href").slice(1), a]));
  const sectionIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    Object.values(navFor).forEach((a) => a.removeAttribute("aria-current"));
    if (navFor[e.target.id]) navFor[e.target.id].setAttribute("aria-current", "true");
  }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main > section[id]").forEach((s) => sectionIO.observe(s));

  // ---- The security package, piece by piece (the "Module Orbit" studio). What each piece does in
  // Haven today.
  const PIECES = [
      {
          "id": "panel",
          "label": "Wall panel",
          "with": [
              "bullet-cam",
              "doorbell",
              "lock"
          ],
          "lede": "One screen in the hallway that says the house is ready, or exactly what is open.",
          "does": [
              "Doors, cameras, water and heat in one place",
              "&ldquo;Goodnight&rdquo; locks up and turns the lights off"
          ]
      },
      {
          "id": "bullet-cam",
          "label": "Outdoor camera",
          "with": [
              "indoor-cam",
              "phone"
          ],
          "lede": "The driveway, the yard and the side gate, on any screen.",
          "does": [
              "Live view day and night",
              "Saves a picture at home when something moves"
          ]
      },
      {
          "id": "indoor-cam",
          "label": "Indoor camera",
          "with": [
              "bullet-cam",
              "panel"
          ],
          "lede": "A quiet eye on the rooms that matter, like the nursery.",
          "does": [
              "Live on every screen in the house",
              "Pictures stay on the home server"
          ]
      },
      {
          "id": "doorbell",
          "label": "Video doorbell",
          "with": [
              "phone",
              "lock"
          ],
          "lede": "See who is there before you reach the door, wherever you are.",
          "does": [
              "The picture goes to your phone and watch",
              "Gets through even in quiet hours"
          ]
      },
      {
          "id": "lock",
          "label": "Keypad lock",
          "with": [
              "doorbell",
              "panel"
          ],
          "lede": "Haven locks up for you. Unlocking always waits for you.",
          "does": [
              "Locks every door when everyone leaves",
              "Shows Locked or Unlocked on every screen"
          ]
      },
      {
          "id": "sensors",
          "label": "Sensors",
          "with": [
              "hub",
              "panel"
          ],
          "lede": "They tell Haven what is open, where there is water and who is moving.",
          "does": [
              "A leak shuts off the main water by itself",
              "Motion turns the lights on after dark"
          ]
      },
      {
          "id": "hub",
          "label": "Home server",
          "with": [
              "sensors",
              "panel",
              "phone"
          ],
          "lede": "The brain of the house, kept in the house.",
          "does": [
              "Safety rules run without the internet",
              "Every action shows on the panel"
          ]
      },
      {
          "id": "phone",
          "label": "Phone alerts",
          "with": [
              "doorbell",
              "panel"
          ],
          "lede": "The same house in your pocket, with only the alerts that matter.",
          "does": [
              "Doorbell pictures on your phone and watch",
              "Leak and freeze alerts right away"
          ]
      }
  ];
  const studio = $("#studio");
  if (studio) {
    const info = $("#o-info"), picker = $("#o-picker"), panel = $("#o-panel"), mods = [$("#o-a"), $("#o-b"), $("#o-c")];
    const label = Object.fromEntries(PIECES.map((p) => [p.id, p.label]));
    picker.innerHTML = PIECES.map((p, i) => `<button class="o-chip" type="button" role="tab" id="o-tab-${p.id}" aria-controls="o-panel" data-i="${i}"><img src="img/p-${p.id}.webp" alt="" width="52" height="52" loading="lazy">${p.label}</button>`).join("");
    const chips = [...picker.querySelectorAll(".o-chip")];
    let cur = -1, timer;
    const fill = (i) => {
      const p = PIECES[i];
      $("#o-hero").src = `img/p-${p.id}.webp`;
      mods.forEach((m, k) => { const id = p.with[k]; m.parentElement.hidden = !id; if (id) m.src = `img/p-${id}.webp`; });
      $("#o-name").textContent = p.label;
      $("#o-lede").innerHTML = p.lede;
      $("#o-does").innerHTML = p.does.map((d) => `<li>${d}</li>`).join("");
      studio.setAttribute("aria-label", `${p.label}, with the ${p.with.map((w) => label[w].toLowerCase()).join(", ")} around it.`);
      panel.setAttribute("aria-labelledby", `o-tab-${p.id}`);
    };
    const show = (i, focus) => {
      if (i === cur) return;
      const first = cur < 0; cur = i;
      chips.forEach((c, k) => { const on = k === i; c.setAttribute("aria-selected", String(on)); c.tabIndex = on ? 0 : -1; });
      if (focus) chips[i].focus();
      if (!first) chips[i].scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduce ? "auto" : "smooth" });
      clearTimeout(timer);
      if (first || reduce) { fill(i); return; }
      // Fold the devices into the middle, swap, then fly them back out.
      studio.classList.add("fold"); info.classList.add("out");
      timer = setTimeout(() => { fill(i); requestAnimationFrame(() => requestAnimationFrame(() => { studio.classList.remove("fold"); info.classList.remove("out"); })); }, 420);
    };
    picker.addEventListener("click", (e) => { const c = e.target.closest(".o-chip"); if (c) show(Number(c.dataset.i)); });
    picker.addEventListener("keydown", (e) => {
      const n = PIECES.length, j = { ArrowRight: (cur + 1) % n, ArrowDown: (cur + 1) % n, ArrowLeft: (cur + n - 1) % n, ArrowUp: (cur + n - 1) % n, Home: 0, End: n - 1 }[e.key];
      if (j !== undefined) { e.preventDefault(); show(j, true); }
    });
    show(0);
  }

  // ---- Rooms and the live panel: pick a room, see the screen made for it, start it in place.
  // room, its name, the screen made for it, one line about that screen
  const ROOMS = [
    ["great-room", "Great room", "command", "Everything at once: scenes, weather, heat, lights and cameras."],
    ["kitchen", "Kitchen", "evening", "A friendly greeting, the forecast and a card for every room."],
    ["living", "Living room", "glass", "Quiet black glass. Tap the line at the bottom and talk."],
    ["bedroom", "Bedroom", "aurora", "Soft color that dims at night, with Goodnight one tap away."],
    ["mudroom", "Back door", "console", "For the moment you walk in or out: every door, lock and sensor."],
    ["office", "Office", "wall", "For the person who runs the house: every number and switch."],
    ["hallway", "Hallway", "classic", "A tall screen that reads from top to bottom."],
    ["media", "Media room", "neon", "Glowing lines on black, made for a dark room."],
    ["family", "Family room", "lagoon", "Deep blue, with the house in the middle and every room a button."],
    ["feature", "Feature wall", "wallpaper", "Your own photo behind frosted tiles, in three looks."],
  ];
  const FINISHES = [["grounded", "Grounded"], ["futuristic", "Futuristic"], ["vivid", "Vivid"]]; // only the feature wall has them
  const live = { room: store.get("site.room") || "great-room", finish: store.get("site.finish") || "grounded", loaded: false };
  if (!ROOMS.some((r) => r[0] === live.room)) live.room = "great-room";
  if (!FINISHES.some((f) => f[0] === live.finish)) live.finish = "grounded";
  const roomsEl = $("#rooms");
  roomsEl.innerHTML = ROOMS.map(([id, name]) => `<button role="tab" type="button" id="room-${id}" data-room="${id}" aria-controls="pick">${name}</button>`).join("");
  $("#finishes").innerHTML = FINISHES.map(([k, l]) => `<button type="button" data-finish="${k}">${l}</button>`).join("");
  let frame = null, frameReady = false;
  function renderLive() {
    const [id, , screen, say] = ROOMS.find((r) => r[0] === live.room);
    const wallpaper = screen === "wallpaper", finish = wallpaper ? live.finish : "grounded";
    roomsEl.querySelectorAll("[role=tab]").forEach((b) => { const on = b.dataset.room === id; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
    $("#pick").setAttribute("aria-labelledby", `room-${id}`);
    $("#pick-say").textContent = say;
    $("#finishes").hidden = !wallpaper;
    $("#finishes").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.finish === live.finish)));
    $("#frame").style.setProperty("--poster", `url('shots/${wallpaper ? finish + "-" : ""}${screen}.jpg')`);
    store.set("site.room", id); store.set("site.finish", live.finish);
    if (!live.loaded) return;
    const src = `panel-${finish}.html?look=${finish}#${screen}`;
    if (!frame) {
      frame = document.createElement("iframe");
      frame.title = "The Haven wall panel, running on a simulated house";
      frame.addEventListener("load", () => { frameReady = true; });
      $("#frame").append(frame); $("#frame-start").hidden = true;
    }
    const cur = frame.getAttribute("src") || "";
    // Same panel and already loaded: switch its screen in place. Otherwise load the page.
    if (frameReady && cur.split("#")[0] === src.split("#")[0]) { try { frame.contentWindow.location.hash = screen; return; } catch { /* fall through */ } }
    frameReady = false; frame.setAttribute("src", src);
  }
  const pickRoom = (b) => { live.room = b.dataset.room; renderLive(); b.scrollIntoView({ block: "nearest", inline: "center", behavior: reduce ? "auto" : "smooth" }); };
  roomsEl.addEventListener("click", (e) => { const b = e.target.closest("[data-room]"); if (b) pickRoom(b); });
  roomsEl.addEventListener("keydown", (e) => {
    const tabs = [...roomsEl.querySelectorAll("[role=tab]")], i = tabs.indexOf(document.activeElement);
    const next = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (i < 0 || !next) return;
    e.preventDefault(); const t = tabs[(i + next + tabs.length) % tabs.length]; t.focus(); pickRoom(t);
  });
  $("#finishes").addEventListener("click", (e) => { const b = e.target.closest("[data-finish]"); if (b) { live.finish = b.dataset.finish; renderLive(); } });
  $("#frame-load").addEventListener("click", () => { live.loaded = true; renderLive(); });
  renderLive();

  // ---- The house map: a number, or its name in the list, lights up and says what it does.
  const map = $("#map"), say = $("#map-say");
  const showMark = (k) => {
    map.querySelectorAll("[data-m]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.m === k)));
    const li = $(`#legend [data-m="${k}"]`);
    say.innerHTML = `<b>${li.querySelector("b").textContent}</b> ${li.querySelector("span").textContent}`;
  };
  map.addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (b) showMark(b.dataset.m); });
  showMark("0");

  // ---- Haven's voice: play each sample, and the pick goes with the walkthrough request.
  const player = new Audio();
  let playing = null;
  const playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const pauseIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  const setPlaying = (btn) => {
    document.querySelectorAll(".voice .play").forEach((b) => {
      const on = b === btn;
      b.setAttribute("aria-pressed", String(on));
      b.innerHTML = on ? pauseIcon : playIcon;
      b.setAttribute("aria-label", `${on ? "Pause" : "Play"} ${b.closest(".voice").querySelector("b").textContent}`);
    });
    playing = btn;
  };
  player.addEventListener("ended", () => setPlaying(null));
  player.addEventListener("error", () => { if (playing) $("#voice-note").textContent = "That sample couldn't play. Try again."; setPlaying(null); });
  document.querySelectorAll(".voice .play").forEach((btn) => btn.addEventListener("click", () => {
    if (playing === btn) { player.pause(); setPlaying(null); return; }
    player.src = btn.dataset.src;
    player.play().then(() => setPlaying(btn), () => setPlaying(null));
  }));
  const voiceSelect = $("#f-voice");
  document.querySelectorAll('.voice input[name="voice"]').forEach((r) => r.addEventListener("change", () => {
    voiceSelect.value = r.value;
    $("#voice-note").textContent = `${r.value} it is.`;
  }));
  voiceSelect.addEventListener("change", () => {
    document.querySelectorAll('.voice input[name="voice"]').forEach((r) => { r.checked = r.value === voiceSelect.value; });
  });

  // ---- The walkthrough form is a demonstration: it checks what was typed and sends nothing.
  const form = $("#contact-form"), result = $("#f-result"), nameEl = $("#f-name"), reach = $("#f-reach");
  const show = (kind, text) => { result.className = `result ${kind}`; result.textContent = text; result.hidden = false; };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = nameEl.value.trim(), to = reach.value.trim();
    const okReach = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to) || to.replace(/\D/g, "").length >= 10;
    nameEl.setAttribute("aria-invalid", String(!name)); reach.setAttribute("aria-invalid", String(!okReach));
    if (!name) { show("warn", "Add your name first."); nameEl.focus(); return; }
    if (!okReach) { show("warn", "Add a full email address or phone number."); reach.focus(); return; }
    show("ok", `Thanks, ${name}. This is a demonstration, so nothing was sent. On a real site, this request would reach the owner right away.`);
  });
})();
