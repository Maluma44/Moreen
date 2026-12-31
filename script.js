const welcome = document.getElementById("welcome");
const surprise = document.getElementById("surprise");
const openButton = document.getElementById("openButton");
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");
const heartButton = document.getElementById("heartButton");
const finalMessage = document.getElementById("finalMessage");
const fireworksCanvas = document.getElementById("fireworks");
const ctx = fireworksCanvas.getContext("2d");

document.body.classList.add("locked");

function enterStory(targetId = "hero") {
  if (!welcome || !surprise) return;

  welcome.classList.add("opened");
  document.body.classList.remove("locked");
  document.body.classList.add("surprise-active");
  surprise.classList.add("visible");
  welcome.remove();

  const target = document.getElementById(targetId);
  if (target) {
    const targetTop = window.scrollY + target.getBoundingClientRect().top;
    window.scrollTo({ top: targetTop, behavior: "instant" });
  }

  try {
    startMusic();
    createAmbientEffects();
    launchFireworks();
    startLoveMessage();
  } catch (error) {
    console.warn("Optional story effects could not start:", error);
  }
}

const navToggle = document.getElementById("navToggle");
const storyNavigation = document.getElementById("storyNavigation");

function closeStoryNavigation() {
  if (!navToggle || !storyNavigation) return;
  navToggle.classList.remove("open");
  storyNavigation.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
  storyNavigation.setAttribute("aria-hidden", "true");
}

if (navToggle && storyNavigation) {
  navToggle.addEventListener("click", () => {
    const isOpen = storyNavigation.classList.toggle("open");
    navToggle.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    storyNavigation.setAttribute("aria-hidden", String(!isOpen));
  });

  storyNavigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      closeStoryNavigation();
      const targetId = link.dataset.section;
      if (targetId === "welcome") {
        welcome.remove();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      enterStory(targetId);
    });
  });
}

openButton.addEventListener("click", () => enterStory("hero"));

document.getElementById("miniCountdown").addEventListener("click", () => {
  document.getElementById("hero").scrollIntoView({ behavior: "smooth" });
});

let isPlaying = false;
const musicPlaylist = [
  "assets/D_Voice_feat_Zuchu_-_Baridi__Official_Music_Video_(256k).mp3",
];
let currentTrackIndex = 0;
const backgroundMusic = new Audio(musicPlaylist[currentTrackIndex]);
backgroundMusic.preload = "auto";
backgroundMusic.volume = 0.55;

function startMusic() {
  if (isPlaying) return;
  backgroundMusic.play().then(() => {
    isPlaying = true;
    musicToggle.classList.add("playing");
    musicLabel.textContent = "Muziki umewashwa";
  }).catch((error) => {
    console.warn("Music could not start:", error);
  });
}

function stopMusic() {
  isPlaying = false;
  backgroundMusic.pause();
  musicToggle.classList.remove("playing");
  musicLabel.textContent = "Cheza muziki";
}

function playNextTrack() {
  currentTrackIndex = (currentTrackIndex + 1) % musicPlaylist.length;
  backgroundMusic.src = musicPlaylist[currentTrackIndex];
  backgroundMusic.play().then(() => {
    isPlaying = true;
  }).catch((error) => {
    isPlaying = false;
    console.warn("Next track could not start:", error);
  });
}

backgroundMusic.addEventListener("ended", playNextTrack);

musicToggle.addEventListener("click", () => {
  isPlaying ? stopMusic() : startMusic();
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add("visible");
  });
}, { threshold: 0.14 });

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMomentModal();
});

document.querySelectorAll(".photo-input").forEach((input) => {
  input.addEventListener("change", () => {
    const file = input.files && input.files[0];
    if (!file || !file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      const imageFrame = input.closest(".memory-image");
      let preview = imageFrame.querySelector("img");

      if (!preview) {
        preview = document.createElement("img");
        preview.alt = "Picha ya kumbukumbu yetu";
        imageFrame.prepend(preview);
      }

      preview.src = reader.result;
      imageFrame.classList.add("has-photo");
    });
    reader.readAsDataURL(file);
  });
});

const momentForm = document.getElementById("momentForm");
const momentGallery = document.getElementById("momentGallery");
const momentStorageKey = "beautifulMoments";
const defaultMoments = [
  {
    title: "Picha ya kumbukumbu 1",
    message: "Kumbukumbu kutoka kwenye picha zilizopo kwenye mfumo.",
    image: "assets/IMG-20261231-WA0011.jpg",
  },
  {
    title: "Picha ya kumbukumbu 2",
    message: "Kumbukumbu kutoka kwenye picha zilizopo kwenye mfumo.",
    image: "assets/IMG-20261231-WA0012.jpg",
  },
  {
    title: "Picha ya kumbukumbu 3",
    message: "Kumbukumbu kutoka kwenye picha zilizopo kwenye mfumo.",
    image: "assets/IMG-20261231-WA0014.jpg",
  },
  {
    title: "Picha ya kumbukumbu 4",
    message: "Kumbukumbu kutoka kwenye picha zilizopo kwenye mfumo.",
    image: "assets/IMG-20261231-WA0017.jpg",
  },
  {
    title: "Picha ya kumbukumbu 7",
    message: "Kumbukumbu kutoka kwenye picha zilizopo kwenye mfumo.",
    image: "assets/IMG-20250801-WA0075.jpg",
  },
  {
    title: "Picha ya kumbukumbu 8",
    message: "Kumbukumbu kutoka kwenye picha zilizopo kwenye mfumo.",
    image: "assets/00100lPORTRAIT_00100_BURST20240912204749640_COVER~2.jpg",
  },
];
let activeMomentModal;

function readMoments() {
  try {
    const savedMoments = JSON.parse(localStorage.getItem(momentStorageKey)) || [];
    return Array.isArray(savedMoments) ? savedMoments : [];
  } catch {
    return [];
  }
}

function getMomentsForDisplay() {
  return [...readMoments(), ...defaultMoments];
}

function openMomentModal(moment) {
  if (!activeMomentModal) {
    activeMomentModal = document.createElement("div");
    activeMomentModal.className = "moment-modal";
    activeMomentModal.innerHTML = `
      <button class="moment-modal-close" type="button" aria-label="Close">×</button>
      <div class="moment-modal-content">
        <img alt="" />
        <div class="moment-modal-copy">
          <h3></h3>
          <p></p>
        </div>
      </div>
    `;
    document.body.appendChild(activeMomentModal);
    activeMomentModal.querySelector(".moment-modal-close").addEventListener("click", closeMomentModal);
    activeMomentModal.addEventListener("click", (event) => {
      if (event.target === activeMomentModal) closeMomentModal();
    });
  }

  activeMomentModal.querySelector("img").src = moment.image;
  activeMomentModal.querySelector("img").alt = moment.title;
  activeMomentModal.querySelector("h3").textContent = moment.title;
  activeMomentModal.querySelector("p").textContent = moment.message;
  activeMomentModal.classList.add("show");
  document.body.classList.add("locked");
}

function closeMomentModal() {
  if (!activeMomentModal) return;
  activeMomentModal.classList.remove("show");
  document.body.classList.remove("locked");
}

function renderMoments() {
  if (!momentGallery) return;
  momentGallery.replaceChildren();
  getMomentsForDisplay().forEach((moment) => {
    const card = document.createElement("figure");
    card.className = "memory-card moment-card reveal visible";

    const imageFrame = document.createElement("div");
    imageFrame.className = "memory-image";
    const image = document.createElement("img");
    image.src = moment.image;
    image.alt = moment.title;
    imageFrame.appendChild(image);

    const caption = document.createElement("figcaption");
    const title = document.createElement("strong");
    title.textContent = moment.title;
    const message = document.createElement("p");
    message.textContent = moment.message;
    caption.append(title, message);

    card.append(imageFrame, caption);
    card.addEventListener("click", () => openMomentModal(moment));
    momentGallery.appendChild(card);
  });
}

if (momentForm) {
  momentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = document.getElementById("momentTitle").value.trim();
    const message = document.getElementById("momentMessage").value.trim();
    const imageFile = document.getElementById("momentImage").files[0];
    if (!title || !message || !imageFile) return;

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      const moments = readMoments();
      moments.unshift({ title, message, image: reader.result });
      localStorage.setItem(momentStorageKey, JSON.stringify(moments));
      momentForm.reset();
      renderMoments();
    });
    reader.readAsDataURL(imageFile);
  });
  renderMoments();
}

function updateCountdown() {
  const now = new Date();
  const nextYear = now.getMonth() === 11 && now.getDate() === 31
    ? now.getFullYear() + 1
    : now.getFullYear();
  const target = new Date(nextYear, 0, 1, 0, 0, 0);
  if (now >= target) target.setFullYear(target.getFullYear() + 1);
  const distance = Math.max(0, target - now);

  const days = Math.floor(distance / 86400000);
  const hours = Math.floor((distance / 3600000) % 24);
  const minutes = Math.floor((distance / 60000) % 60);
  const seconds = Math.floor((distance / 1000) % 60);

  document.getElementById("days").textContent = String(days).padStart(2, "0");
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
  document.getElementById("miniDays").textContent = String(days).padStart(3, "0");
  document.getElementById("newYear").textContent = target.getFullYear();
}
updateCountdown();
setInterval(updateCountdown, 1000);

const loveMessageSegments = [
  { text: "Mwarain 🌧️, mpenzi wangu wa dhati, ", color: "#efc2cb" },
  { text: "nakutakia Happy New Year 2027.", color: "#fff2df" },
  { text: " Mwaka ulio pita ulikuwa na changamoto, ", color: "#caa66a" },
  { text: "lakini upendo, uvumilivu na matumaini yetu ", color: "#efc2cb" },
  { text: "vilituletea karibu zaidi. Umbali wetu usitufanye kutengana; ", color: "#fff8f4" },
  { text: "tujitahidi katika masomo yetu, tusimuache Mungu, ", color: "#efc2cb" },
  { text: "na tuendelee kujenga maisha ya upendo, matumaini na baraka.", color: "#fff2df" }
];

let typingTimer;
let typingIndex = 0;
let segmentIndex = 0;

function startLoveMessage() {
  const typingText = document.getElementById("typingText");
  const typingCursor = document.getElementById("typingCursor");
  if (!typingText || !typingCursor) return;

  clearTimeout(typingTimer);
  typingText.replaceChildren();
  typingCursor.classList.remove("finished");
  typingIndex = 0;
  segmentIndex = 0;

  function typeNextCharacter() {
    if (segmentIndex >= loveMessageSegments.length) {
      typingCursor.classList.add("finished");
      return;
    }

    let segment = loveMessageSegments[segmentIndex];
    let characterSpan = typingText.querySelector(`[data-segment="${segmentIndex}"]`);

    if (!characterSpan) {
      characterSpan = document.createElement("span");
      characterSpan.dataset.segment = String(segmentIndex);
      characterSpan.style.color = segment.color;
      typingText.appendChild(characterSpan);
    }

    if (typingIndex < segment.text.length) {
      characterSpan.textContent += segment.text.charAt(typingIndex);
      typingIndex++;
      typingTimer = setTimeout(typeNextCharacter, 30 + Math.random() * 38);
      return;
    }

    segmentIndex++;
    typingIndex = 0;
    typingTimer = setTimeout(typeNextCharacter, 110);
  }

  typeNextCharacter();
}

const replayMessage = document.getElementById("replayMessage");
if (replayMessage) {
  replayMessage.addEventListener("click", startLoveMessage);
}

const journeyForm = document.getElementById("journeyForm");
const savedMemories = document.getElementById("savedMemories");
const journeyStatus = document.getElementById("journeyStatus");
const journeyStorageKey = "loveJourneyMemories";

function readJourneyMemories() {
  try {
    return JSON.parse(localStorage.getItem(journeyStorageKey)) || [];
  } catch {
    return [];
  }
}

function renderJourneyMemories() {
  if (!savedMemories) return;
  const memories = readJourneyMemories();
  savedMemories.replaceChildren();

  memories.forEach((memory) => {
    const entry = document.createElement("article");
    entry.className = "saved-memory timeline-memory";

    if (memory.image) {
      const imageFrame = document.createElement("div");
      imageFrame.className = "timeline-image";
      const image = document.createElement("img");
      image.src = memory.image;
      image.alt = memory.title || "Picha ya kumbukumbu yetu";
      imageFrame.appendChild(image);
      entry.appendChild(imageFrame);
    }

    const copy = document.createElement("div");
    copy.className = "timeline-copy";
    const date = document.createElement("time");
    date.textContent = memory.date || "Tarehe ya kumbukumbu";
    const title = document.createElement("h3");
    title.textContent = memory.title || "Kumbukumbu yetu";
    const text = document.createElement("p");
    text.textContent = memory.text;

    copy.append(date, title, text);
    entry.appendChild(copy);
    savedMemories.appendChild(entry);
  });
}

if (journeyForm) {
  journeyForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = document.getElementById("memoryTitle").value.trim();
    const date = document.getElementById("memoryDate").value;
    const text = document.getElementById("memoryText").value.trim();
    const imageFile = document.getElementById("memoryImage").files[0];
    if (!title || !date || !text || !imageFile) return;

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      const memories = readJourneyMemories();
      memories.unshift({
        title,
        date,
        text,
        image: reader.result,
        savedAt: new Date().toISOString()
      });
      localStorage.setItem(journeyStorageKey, JSON.stringify(memories));
      journeyForm.reset();
      renderJourneyMemories();
      journeyStatus.textContent = "Kumbukumbu imehifadhiwa kwenye kifaa hiki.";
    });
    reader.readAsDataURL(imageFile);
  });
  renderJourneyMemories();
}

const storyButton = document.getElementById("storyButton");
const storyMessage = document.getElementById("storyMessage");
if (storyButton && storyMessage) {
  storyButton.addEventListener("click", () => {
    const isOpen = storyMessage.classList.toggle("show");
    storyButton.classList.toggle("open", isOpen);
    storyButton.setAttribute("aria-expanded", String(isOpen));
    storyButton.querySelector("span").textContent = "Happy New Year my love";
  });
}

const promiseEnvelope = document.getElementById("promiseEnvelope");
const promiseLetter = document.getElementById("promiseLetter");
if (promiseEnvelope && promiseLetter) {
  promiseEnvelope.addEventListener("click", () => {
    const isOpen = promiseEnvelope.classList.toggle("open");
    promiseLetter.classList.toggle("open", isOpen);
    promiseEnvelope.setAttribute("aria-expanded", String(isOpen));
    promiseLetter.setAttribute("aria-hidden", String(!isOpen));
  });
}

const letterEnvelope = document.getElementById("letterEnvelope");
const openedLetter = document.getElementById("openedLetter");
if (letterEnvelope && openedLetter) {
  letterEnvelope.addEventListener("click", () => {
    const isOpen = letterEnvelope.classList.toggle("open");
    openedLetter.classList.toggle("open", isOpen);
    letterEnvelope.setAttribute("aria-expanded", String(isOpen));
    openedLetter.setAttribute("aria-hidden", String(!isOpen));
  });
}

function createAmbientEffects() {
  startCanvasHearts();
  startGoldenParticles();
}

let width;
let height;
let particles = [];
const heartsCanvas = document.getElementById("floatingHearts");
const heartsCtx = heartsCanvas.getContext("2d");
const goldenCanvas = document.getElementById("goldenParticles");
const goldenCtx = goldenCanvas.getContext("2d");
let floatingHearts = [];
let goldenParticles = [];
let heartAnimationStarted = false;
let goldenAnimationStarted = false;

function resizeFireworks() {
  const scale = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;

  [fireworksCanvas, heartsCanvas, goldenCanvas].forEach((canvas) => {
    canvas.width = width * scale;
    canvas.height = height * scale;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
  });

  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  heartsCtx.setTransform(scale, 0, 0, scale, 0, 0);
  goldenCtx.setTransform(scale, 0, 0, scale, 0, 0);
}
window.addEventListener("resize", resizeFireworks);
resizeFireworks();

function drawHeart(context, x, y, size, color, alpha) {
  context.save();
  context.translate(x, y);
  context.scale(size, size);
  context.globalAlpha = alpha;
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(0, 0.35);
  context.bezierCurveTo(-0.65, -0.15, -0.48, -0.72, 0, -0.42);
  context.bezierCurveTo(0.48, -0.72, 0.65, -0.15, 0, 0.35);
  context.fill();
  context.restore();
}

function startCanvasHearts() {
  if (heartAnimationStarted) return;
  heartAnimationStarted = true;

  for (let i = 0; i < 18; i++) {
    floatingHearts.push({
      x: Math.random() * width,
      y: height + Math.random() * height,
      size: 4 + Math.random() * 8,
      speed: 0.18 + Math.random() * 0.32,
      drift: -0.28 + Math.random() * 0.56,
      alpha: 0.25 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2
    });
  }
  animateCanvasHearts();
}

function animateCanvasHearts() {
  heartsCtx.clearRect(0, 0, width, height);
  floatingHearts.forEach((heart) => {
    heart.y -= heart.speed;
    heart.x += heart.drift + Math.sin(heart.phase + heart.y * 0.012) * 0.18;
    heart.phase += 0.012;
    if (heart.y < -30) {
      heart.y = height + 30;
      heart.x = Math.random() * width;
    }
    drawHeart(heartsCtx, heart.x, heart.y, heart.size, "#efb9c6", heart.alpha);
  });
  requestAnimationFrame(animateCanvasHearts);
}

function startGoldenParticles() {
  if (goldenAnimationStarted) return;
  goldenAnimationStarted = true;

  for (let i = 0; i < 46; i++) {
    goldenParticles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 0.6 + Math.random() * 2,
      alpha: 0.15 + Math.random() * 0.72,
      pulse: Math.random() * Math.PI * 2,
      speed: 0.004 + Math.random() * 0.018
    });
  }
  animateGoldenParticles();
}

function animateGoldenParticles() {
  goldenCtx.clearRect(0, 0, width, height);
  goldenParticles.forEach((particle) => {
    particle.pulse += particle.speed;
    const alpha = particle.alpha * (0.42 + Math.abs(Math.sin(particle.pulse)) * 0.58);
    goldenCtx.save();
    goldenCtx.globalAlpha = alpha;
    goldenCtx.fillStyle = "#efcf91";
    goldenCtx.shadowColor = "#dcae62";
    goldenCtx.shadowBlur = 8;
    goldenCtx.beginPath();
    goldenCtx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    goldenCtx.fill();
    goldenCtx.restore();
  });
  requestAnimationFrame(animateGoldenParticles);
}

function burst(x, y, count = 55) {
  const colors = ["#e6aeb9", "#caa66a", "#fff3e8", "#a94d70", "#8f6bb3"];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.12;
    const speed = 1.3 + Math.random() * 3.8;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: 0.009 + Math.random() * 0.012,
      size: 1 + Math.random() * 1.5,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }
}

function animateFireworks() {
  ctx.clearRect(0, 0, width, height);
  particles = particles.filter((particle) => particle.alpha > 0);
  particles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.018;
    particle.vx *= 0.992;
    particle.alpha -= particle.decay;
    ctx.globalAlpha = particle.alpha;
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  requestAnimationFrame(animateFireworks);
}
animateFireworks();

let fireworksTimer;
function launchFireworks() {
  fireworksCanvas.classList.add("visible");
  const launch = () => {
    burst(width * (.18 + Math.random() * .64), height * (.18 + Math.random() * .38));
  };
  for (let i = 0; i < 4; i++) setTimeout(launch, i * 220);
  fireworksTimer = setInterval(() => {
    if (Math.random() > .45) launch();
  }, 1100);
  setTimeout(() => fireworksCanvas.classList.remove("visible"), 7000);
  setTimeout(() => clearInterval(fireworksTimer), 7200);
}

heartButton.addEventListener("click", () => {
  heartButton.style.pointerEvents = "none";
  finalMessage.classList.add("show");
  launchFireworks();
  const heartRect = heartButton.getBoundingClientRect();
  const heartLeft = heartRect.left + heartRect.width / 2;
  for (let i = 0; i < 18; i++) {
    setTimeout(() => {
      const heart = document.createElement("span");
      heart.textContent = "♥";
      heart.style.cssText = `
        position:fixed; z-index:40; left:${heartLeft}px;
        bottom:${Math.max(15, 100 - heartRect.top / window.innerHeight * 100)}%; color:${i % 2 ? "#d59aaa" : "#caa66a"};
        font-size:${12 + Math.random()*18}px; pointer-events:none;
        transition:transform 2.5s ease, opacity 2.5s ease;
      `;
      document.body.appendChild(heart);
      requestAnimationFrame(() => {
        heart.style.transform = `translate(${(Math.random()-.5)*300}px, ${-180-Math.random()*420}px) rotate(${Math.random()*120}deg)`;
        heart.style.opacity = "0";
      });
      setTimeout(() => heart.remove(), 2600);
    }, i * 60);
  }
});

document.getElementById("finale").addEventListener("mouseenter", launchFireworks);

const continueStory = document.getElementById("continueStory");
const loveStoryChapter = document.getElementById("loveStoryChapter");
if (continueStory && loveStoryChapter) {
  continueStory.addEventListener("click", () => {
    window.location.reload();
  });
}
