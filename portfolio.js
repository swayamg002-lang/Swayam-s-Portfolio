const films = [
  { id: "spondylolisthesis", title: "Spondylolisthesis", youtubeId: "vpVfKlxq72E", kind: "medical", additional: true, hasPoster: false },
  { id: "tracheal-stenosis", title: "Treatment of Post-Intubation Tracheal Stenosis with CRE Balloon Dilation and Silicone Stent Placement", youtubeId: "THTpqzmi_Bw", kind: "medical", additional: true, hasPoster: true },
  { id: "mps", title: "MPS", youtubeId: "EbJLsi2YSiU", kind: "medical", additional: true, hasPoster: false },
  { id: "ginger", title: "Ginger Cubics Master Film", youtubeId: "-r3Ox6lL1X4", kind: "product", description: "A KnitPro product film built around the geometry and wood grain of the Ginger Cubics range." },
  { id: "vibe", title: "Vybe Master Film", youtubeId: "GVSYhPD_Ls8", kind: "product", description: "A colourful KnitPro product film with bold type and graphic motion." },
  { id: "fetal", youtubeId: "u5-_TgJ32iU", title: "Fetal Positions", kind: "medical", description: "An anatomy explainer that uses a cutaway view to illustrate fetal positioning." },
  {"id": "lm-reel", title: "Lantern Moon CGI Reel", youtubeId: "mDn3mn6r28A", "kind": "product", "additional": true, "hasPoster": false},
  {"id": "symfonie", title: "Symfonie 2 Master Film", youtubeId: "0uTnIMJNp04", "kind": "product", "additional": true, "hasPoster": false},
  {"id": "tara-draft-4", title: "Tara Master Film", youtubeId: "J56ESa0BSv0", "kind": "product", "additional": true, "hasPoster": false},
  {"id": "vibe-teaser", title: "Vybe Teaser", youtubeId: "IKADs9O-9Mw", "kind": "product", "additional": true, "hasPoster": false},
  {"id": "cmc-arthritis", youtubeId: "28l5s2X7ufI", "title": "First CMC Joint Arthritis", "kind": "medical", "additional": true, "hasPoster": false},
  {"id": "anomaly", youtubeId: "-BR4doX3TSk", "title": "Anomaly Scan", "kind": "medical", "additional": false, "hasPoster": true},
  {"id": "laminotomy", youtubeId: "uOmWy19itHU", "title": "Endoscopic Lumbar Laminotomy", "kind": "medical", "additional": true, "hasPoster": true},
  {"id": "hfmd", youtubeId: "X-0RWPfyxrA", "title": "Hand, Foot, and Mouth Disease", "kind": "medical", "additional": true, "hasPoster": true},
];
// Keep featured medical films together at the start of the collection.
const medicalOrder = ["fetal", "anomaly", "laminotomy", "hfmd", "cmc-arthritis", "mps", "tracheal-stenosis", "spondylolisthesis"];
const medicalFilms = films.filter(film => film.kind === "medical");
medicalFilms.sort((a, b) => {
  const aIndex = medicalOrder.indexOf(a.id);
  const bIndex = medicalOrder.indexOf(b.id);
  return (aIndex < 0 ? medicalOrder.length : aIndex) - (bIndex < 0 ? medicalOrder.length : bIndex);
});
const orderedFilms = [...films.filter(film => film.kind === "product"), ...medicalFilms];
const filmById = new Map(films.map(film => [film.id, film]));
const label = film => film.kind === "medical" ? "3D Medical Animation" : "3D Product Film";
function poster(film) {
  if (film.id === "tara-draft-4") return "media/Bifrost.png";
  if (film.hasPoster === false) return "media/" + film.id + ".jpg";
  return "media/" + film.id + (film.kind === "medical" ? ".png" : ".jpg");
}
const card = document.querySelector("#card");
const dialog = document.querySelector("#player");
const video = dialog.querySelector("video");
const youtubePlayer = document.createElement("iframe");
youtubePlayer.hidden = true;
youtubePlayer.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
youtubePlayer.allowFullscreen = true;
youtubePlayer.referrerPolicy = "strict-origin-when-cross-origin";
Object.assign(youtubePlayer.style, { width: "100%", height: "100%", border: "0" });
video.after(youtubePlayer);
const youtubeLink = document.createElement("a");
youtubeLink.className = "pill outline";
youtubeLink.textContent = "Watch on YouTube";
youtubeLink.target = "_blank";
youtubeLink.rel = "noopener noreferrer";
youtubeLink.hidden = true;
dialog.querySelector(".film-controls").append(youtubeLink);
const status = document.querySelector("#playback-status");
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
let playerFilms = films;
let activeFilm;

for (const film of orderedFilms) {
  const gallery = document.querySelector('[data-gallery="' + film.kind + '"]');
  if (!gallery) continue;
  if (gallery.dataset.picks && !gallery.dataset.picks.split(" ").includes(film.id)) continue;
  const item = card.content.cloneNode(true);
  const project = item.querySelector(".card");
  project.dataset.kind = film.kind;
  const button = item.querySelector("button");
  button.dataset.open = film.id;
  button.setAttribute("aria-label", "Explore " + film.title);
  const image = item.querySelector("img");
  const thumbnail = poster(film);
  if (thumbnail) {
    image.src = thumbnail;
  } else {
    image.hidden = true;
    const placeholder = item.querySelector(".preview-title");
    placeholder.textContent = film.title;
    placeholder.hidden = false;
  }
  item.querySelector("small").textContent = label(film);
  item.querySelector("strong").textContent = film.title;
  gallery.append(item);
}

// Stagger only cards entering the same gallery together. Unobserved cards stay readable.
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
if ("IntersectionObserver" in window) {
  const arrivals = new IntersectionObserver(entries => {
    const counts = new Map();
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const project = entry.target;
      arrivals.unobserve(project);
      if (reducedMotion.matches || project.contains(document.activeElement)) continue;
      const gallery = project.parentElement;
      const count = counts.get(gallery) || 0;
      counts.set(gallery, count + 1);
      project.style.setProperty("--arrival-delay", Math.min(count, 2) * 70 + "ms");
      project.classList.add("is-arriving");
      project.addEventListener("animationend", () => project.classList.remove("is-arriving"), { once: true });
    }
  }, { threshold: .08 });
  document.querySelectorAll(".gallery .card, .statement span, .about > div:last-child, .service-grid article").forEach(project => arrivals.observe(project));
}

function showFilm(film) {
  activeFilm = film;
  dialog.querySelector("#film-title").textContent = film.title;
  dialog.querySelector("#film-category").textContent = label(film);
  dialog.querySelector("#film-description").textContent = film.description || "";
  video.pause();
  status.hidden = true;
  const isYouTube = film.id !== "tara-draft-4";
  video.hidden = isYouTube;
  youtubePlayer.hidden = !isYouTube;
  youtubeLink.hidden = !isYouTube;
  if (isYouTube) {
    video.removeAttribute("src");
    video.load();
    youtubePlayer.title = film.title;
    youtubePlayer.src = "https://www.youtube-nocookie.com/embed/" + film.youtubeId + "?autoplay=1&playsinline=1";
    youtubeLink.href = "https://youtu.be/" + film.youtubeId;
  } else {
    youtubePlayer.removeAttribute("src");
    video.classList.toggle("portrait", Boolean(film.portrait));
    const thumbnail = poster(film);
    if (thumbnail) video.poster = thumbnail;
    else video.removeAttribute("poster");
    video.src = "media/tara.mp4";
  }
  previous.disabled = playerFilms.length < 2;
  next.disabled = playerFilms.length < 2;
  if (!dialog.open) dialog.showModal();
  featuredVideo?.pause();
  document.body.classList.add("film-open");
  if (isYouTube) return;
  video.play().catch(() => {
    if (activeFilm !== film || !dialog.open) return;
    status.textContent = "Press play to start the film.";
    status.hidden = false;
  });
}

document.addEventListener("click", event => {
  const button = event.target.closest("[data-open]");
  if (!button) return;
  const film = filmById.get(button.dataset.open);
  playerFilms = Array.from(button.closest(".gallery").querySelectorAll("[data-open]"), card => filmById.get(card.dataset.open));
  if (location.protocol === "file:" && film.id !== "tara-draft-4") {
    window.open("https://youtu.be/" + film.youtubeId, "_blank", "noopener");
    return;
  }
  showFilm(film);
});

function stepFilm(offset) {
  const index = playerFilms.indexOf(activeFilm);
  showFilm(playerFilms[(index + offset + playerFilms.length) % playerFilms.length]);
}
previous.addEventListener("click", () => stepFilm(-1));
next.addEventListener("click", () => stepFilm(1));
video.addEventListener("error", () => {
  if (!dialog.open || !video.hasAttribute("src")) return;
  status.textContent = "This film could not play. Open the extracted site in Chrome or Edge and keep the media folder beside index.html.";
  status.hidden = false;
});
dialog.querySelector(".close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => {
  youtubePlayer.removeAttribute("src");
  document.body.classList.remove("film-open");
  if (document.fullscreenElement === dialog) document.exitFullscreen().catch(() => {});
  video.pause();
  video.removeAttribute("src");
  video.load();
});

const form = document.querySelector("#brief");
document.querySelectorAll("[data-brief]").forEach(button => button.addEventListener("click", () => {
  form.elements.service.value = button.dataset.brief;
  document.querySelector("#contact").scrollIntoView();
  form.elements.name.focus({ preventScroll: true });
}));

const featuredVideo = document.querySelector("#tara-film");
const finePointer = matchMedia("(hover:hover) and (pointer:fine)");
if (featuredVideo) {
  const pause = document.querySelector("#pause");
  const sound = document.querySelector("#sound");
  const opening = document.querySelector(".opening");
  let introDone = reducedMotion.matches || Boolean(location.hash);
  if (introDone) opening.hidden = true;
  const stage = document.querySelector(".stage");
  const sequence = document.querySelector(".sequence");
  const reel = document.querySelector(".reel");
  const strip = reel.querySelector(".gallery");
  const portrait = document.querySelector(".portrait");
  const wide = matchMedia("(min-width: 860px) and (min-height: 540px)");
  let wantsPlay = !reducedMotion.matches && !navigator.connection?.saveData;
  let visible = false;
  let frame = 0;
  let distance = 0;
  let runway = 0;
  let start = 0;
  let portraitTop = 0;
  let travel = 1;
  let viewportHeight = 0;
  let portraitHeight = 0;

  function updatePlayback() {
    if (introDone && visible && wantsPlay && !dialog.open && !document.hidden) {
      featuredVideo.play().catch(() => {});
    } else featuredVideo.pause();
  }
  function updateButton() {
    const playing = !featuredVideo.paused;
    pause.classList.toggle("playing", playing);
    pause.setAttribute("aria-label", playing ? "Pause Tara" : featuredVideo.ended ? "Replay Tara" : "Play Tara");
  }
  function finishIntro() {
    if (introDone) return;
    introDone = true;
    opening.hidden = true;
    updatePlayback();
  }
  opening.addEventListener("animationend", event => {
    if (event.target === opening) finishIntro();
  });
  window.addEventListener("scroll", finishIntro, {once:true, passive:true});
  document.addEventListener("keydown", finishIntro, {once:true});
  opening.addEventListener("click", finishIntro);
  featuredVideo.addEventListener("ended", () => {
    wantsPlay = false;
    updateButton();
  });
  sound.addEventListener("click", () => {
    featuredVideo.muted = !featuredVideo.muted;
    sound.textContent = featuredVideo.muted ? "Unmute" : "Mute";
    if (!featuredVideo.muted) {
      wantsPlay = true;
      updatePlayback();
    }
  });
  pause.addEventListener("click", () => {
    wantsPlay = featuredVideo.paused;
    updatePlayback();
  });
  featuredVideo.addEventListener("play", updateButton);
  featuredVideo.addEventListener("pause", updateButton);
  document.addEventListener("visibilitychange", updatePlayback);
  dialog.addEventListener("close", updatePlayback);
  document.querySelector("#watch").addEventListener("click", () => {
    const tara = filmById.get("tara-draft-4");
    playerFilms = [tara];
    showFilm(tara);
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updatePlayback();
    }).observe(stage);
  } else {
    visible = true;
    updatePlayback();
  }

  const clamp = value => Math.min(1, Math.max(0,value));
  function draw() {
    frame = 0;
    const y = window.scrollY;
    const progress = clamp(y / travel);
    const ease = progress * progress * (3 - 2 * progress);
    stage.style.setProperty("--pull", ease);
    if (distance) {
      const fraction = clamp((y - start) / runway);
      strip.style.transform = "translate3d(" + (-fraction * distance) + "px,0,0)";
      reel.style.setProperty("--fraction", fraction);
    }
    const drift = clamp((y + viewportHeight - portraitTop) / (viewportHeight + portraitHeight));
    portrait.style.setProperty("--drift", (6 - 12 * drift) + "%");
  }
  function schedule() {
    if (!frame && !reducedMotion.matches) frame = requestAnimationFrame(draw);
  }
  function measure() {
    const pinned = wide.matches && !reducedMotion.matches;
    document.body.classList.toggle("pinned", pinned);
    viewportHeight = window.innerHeight;
    travel = sequence.offsetHeight - stage.offsetHeight || stage.offsetHeight * .55;
    distance = pinned ? Math.max(0,strip.scrollWidth - strip.clientWidth) : 0;
    runway = Math.round(distance * .8);
    reel.style.setProperty("--runway", runway + "px");
    if (!distance) strip.style.removeProperty("transform");
    start = reel.getBoundingClientRect().top + window.scrollY;
    portraitTop = portrait.getBoundingClientRect().top + window.scrollY;
    portraitHeight = portrait.offsetHeight;
    if (reducedMotion.matches) {
      cancelAnimationFrame(frame);
      frame = 0;
      stage.style.removeProperty("--pull");
      portrait.style.removeProperty("--drift");
    } else schedule();
  }
  strip.addEventListener("focusin", event => {
    if (!distance || !event.target.matches(":focus-visible")) return;
    const target = Math.min(distance,event.target.closest(".card").offsetLeft);
    window.scrollTo({top:start + target / distance * runway,behavior:"instant"});
  });
  window.addEventListener("scroll", schedule, {passive:true});
  window.addEventListener("resize", measure);
  window.addEventListener("pageshow", measure);
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      wantsPlay = false;
      finishIntro();
    }
    updatePlayback();
    measure();
  });
  measure();
  document.fonts.ready.then(measure);
  const send = document.querySelector("#brief .primary");
  send.addEventListener("pointermove", event => {
    if (!finePointer.matches || reducedMotion.matches) return;
    const box = send.getBoundingClientRect();
    const x = (event.clientX - box.left - box.width / 2) * .12;
    const y = (event.clientY - box.top - box.height / 2) * .2;
    send.style.transform = "translate(" + x + "px," + y + "px)";
  });
  send.addEventListener("pointerleave", () => send.style.removeProperty("transform"));
}
for (const surface of document.querySelectorAll(".card-button .frame")) {
  surface.addEventListener("pointermove", event => {
    if (!finePointer.matches || reducedMotion.matches) return;
    const box = surface.getBoundingClientRect();
    surface.style.setProperty("--x", (event.clientX - box.left) + "px");
    surface.style.setProperty("--y", (event.clientY - box.top) + "px");
  });
}
