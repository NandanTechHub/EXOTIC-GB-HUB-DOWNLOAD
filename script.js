const canvas = document.getElementById("aquariumCanvas");
const ctx = canvas.getContext("2d");

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);
let isAnimationActive = true;
let animationFrameId = null;

window.addEventListener("resize", () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  initAll();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    cancelAnimationFrame(animationFrameId);
    isAnimationActive = false;
  } else if (!isAnimationActive) {
    isAnimationActive = true;
    animate();
  }
});

let time = 0;
let bubbles = [];
let jellies = [];
let kelpStalks = [];
let sunGlints = [];

function initBubbles() {
  bubbles = [];
  const count = Math.floor(width / 24);
  for (let i = 0; i < count; i++) {
    bubbles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 8 + 3,
      speed: Math.random() * 1.1 + 0.5,
      wobbleSpeed: Math.random() * 0.035 + 0.02,
      wobbleAmp: Math.random() * 16 + 6,
      wobbleSeed: Math.random() * 100,
      opacity: Math.random() * 0.35 + 0.3
    });
  }
}

function initJellies() {
  jellies = [];
  const count = Math.max(4, Math.floor(width / 260));
  for (let i = 0; i < count; i++) {
    jellies.push({
      x: Math.random() * (width - 120) + 60,
      y: Math.random() * height,
      size: Math.random() * 26 + 22,
      speed: Math.random() * 0.42 + 0.28,
      pulseRate: Math.random() * 0.03 + 0.02,
      seed: Math.random() * Math.PI * 2,
      tentacles: 5
    });
  }
}

function initKelpAndGlints() {
  kelpStalks = [];
  const stalkCount = Math.floor(width / 55) + 4;
  for (let i = 0; i < stalkCount; i++) {
    kelpStalks.push({
      x: i * (width / stalkCount) + (Math.random() * 20 - 10),
      baseWidth: Math.random() * 8 + 6,
      height: Math.random() * (height * 0.12) + height * 0.10,
      segments: 8,
      speed: Math.random() * 0.025 + 0.015,
      phase: Math.random() * Math.PI * 2,
      color: i % 2 === 0 ? "rgba(43, 147, 137, 0.35)" : "rgba(30, 126, 120, 0.22)"
    });
  }

  sunGlints = [];
  for (let i = 0; i < 45; i++) {
    sunGlints.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.2 + 1.2,
      speedY: Math.random() * 0.3 + 0.1,
      speedX: Math.random() * 0.3 - 0.15,
      alpha: Math.random() * 0.45 + 0.2
    });
  }
}

function initAll() {
  initBubbles();
  initJellies();
  initKelpAndGlints();
}

function drawBackground() {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, "#f4fafc");
  grad.addColorStop(0.5, "#e1f3f7");
  grad.addColorStop(0.85, "#cdecf1");
  grad.addColorStop(1, "#c2e6de");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

function drawGlints() {
  sunGlints.forEach(p => {
    p.x += p.speedX;
    p.y -= p.speedY;
    if (p.x < 0) p.x = width;
    if (p.x > width) p.x = 0;
    if (p.y < 0) p.y = height;
    if (p.y > height) p.y = 0;

    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
    ctx.shadowColor = "rgba(255, 255, 255, 0.8)";
    ctx.shadowBlur = 6;
    ctx.fill();
    ctx.restore();
  });
}

function drawJellies() {
  jellies.forEach(j => {
    const pulse = Math.sin(time * j.pulseRate + j.seed);
    const contraction = 1 + pulse * 0.22;
    j.y -= j.speed * (1 + pulse * 0.4);

    if (j.y + j.size * 3 < 0) {
      j.y = height + j.size * 2;
      j.x = Math.random() * (width - 120) + 60;
    }

    ctx.save();
    ctx.translate(j.x, j.y);

    ctx.beginPath();
    ctx.arc(0, 0, j.size * contraction, Math.PI, 0, false);
    ctx.bezierCurveTo(j.size * 0.5, j.size * 0.25, -j.size * 0.5, j.size * 0.25, -j.size * contraction, 0);
    ctx.fillStyle = "rgba(14, 165, 233, 0.12)";
    ctx.strokeStyle = "rgba(2, 132, 199, 0.4)";
    ctx.lineWidth = 1.4;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -2, j.size * 0.58 * contraction, Math.PI, 0, false);
    ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
    ctx.fill();

    ctx.lineWidth = 1.1;
    ctx.strokeStyle = "rgba(2, 132, 199, 0.25)";
    for (let t = -j.tentacles / 2; t <= j.tentacles / 2; t++) {
      const startX = (t / (j.tentacles / 2)) * (j.size * 0.65);
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      const tLen = j.size * 2.1;
      const wave1 = Math.sin(time * 0.05 + t) * 9;
      const wave2 = Math.cos(time * 0.04 + t) * 12;
      ctx.bezierCurveTo(startX + wave1, tLen * 0.4, startX - wave2, tLen * 0.7, startX + wave1, tLen);
      ctx.stroke();
    }
    ctx.restore();
  });
}

function drawBubbles() {
  bubbles.forEach(b => {
    b.y -= b.speed;
    const currentX = b.x + Math.sin(time * b.wobbleSpeed + b.wobbleSeed) * b.wobbleAmp;

    if (b.y + b.radius < 0) {
      b.y = height + b.radius + 10;
      b.x = Math.random() * width;
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(currentX, b.y, b.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(14, 165, 233, ${b.opacity * 0.6})`;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 255, 255, ${b.opacity * 0.45})`;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(currentX - b.radius * 0.35, b.y - b.radius * 0.35, b.radius * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.fill();
    ctx.restore();
  });
}

function drawReducedKelp() {
  kelpStalks.forEach(k => {
    ctx.save();
    ctx.fillStyle = k.color;
    ctx.beginPath();

    const segLen = k.height / k.segments;
    ctx.moveTo(k.x - k.baseWidth / 2, height);

    for (let s = 1; s <= k.segments; s++) {
      const sway = Math.sin(time * k.speed + k.phase + s * 0.35) * (s * 2.2);
      const currentY = height - s * segLen;
      const currentWidth = k.baseWidth * (1 - s / (k.segments * 1.25));
      ctx.lineTo(k.x + sway - currentWidth / 2, currentY);
    }

    const tipSway = Math.sin(time * k.speed + k.phase + k.segments * 0.35) * (k.segments * 2.2);
    ctx.lineTo(k.x + tipSway, height - k.height);

    for (let s = k.segments; s >= 1; s--) {
      const sway = Math.sin(time * k.speed + k.phase + s * 0.35) * (s * 2.2);
      const currentY = height - s * segLen;
      const currentWidth = k.baseWidth * (1 - s / (k.segments * 1.25));
      ctx.lineTo(k.x + sway + currentWidth / 2, currentY);
    }

    ctx.lineTo(k.x + k.baseWidth / 2, height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
}

function animate() {
  if (!isAnimationActive) return;
  time += 1;
  drawBackground();
  drawGlints();
  drawJellies();
  drawBubbles();
  drawReducedKelp();
  animationFrameId = requestAnimationFrame(animate);
}

initAll();
animate();

// ========================================================
// CONFIGURATION
// ========================================================
const APK_URL = "./ExoticGB.apk";
const APK_FILENAME = "ExoticGB.apk";
const WEB_APP_URL = "https://nandantechhub.github.io/EXOTIC-GB-HUB-PRO/";

let toastTimer = null;

function detectDeviceOS() {
  const ua = navigator.userAgent || navigator.vendor || window.opera;
  if (/android/i.test(ua)) return "android";
  if (/windows|win32|win64/i.test(ua)) return "windows";
  return "other";
}

function selectPlatform(platform) {
  const tabAndroid = document.getElementById("tabAndroid");
  const tabWindows = document.getElementById("tabWindows");
  const statusBox = document.getElementById("platformStatusBox");
  const statusIcon = document.getElementById("platformStatusIcon");
  const statusTitle = document.getElementById("platformStatusTitle");
  const statusDesc = document.getElementById("platformStatusDesc");
  const primaryBtn = document.getElementById("primaryHeroBtn");
  const secondaryBtn = document.getElementById("secondaryHeroBtn");

  if (platform === "windows") {
    tabAndroid.classList.remove("active");
    tabWindows.classList.add("active");
    statusBox.className = "platform-status-box status-windows";
    statusIcon.innerHTML = '<i class="fa-brands fa-windows"></i>';
    statusTitle.innerText = "Windows: Instant Web Platform Available";
    statusDesc.innerText =
      "No installer needed on Windows! Launch the full EXOTIC GB HUB website directly in your browser, or download ExoticGB.apk if you want to transfer it to your phone.";

    primaryBtn.onclick = () => {
      window.open(WEB_APP_URL, "_blank", "noopener,noreferrer");
    };
    primaryBtn.innerHTML = '<i class="fa-solid fa-arrow-up-right-from-square"></i> <span>Launch Web App</span>';

    secondaryBtn.href = "#install";
    secondaryBtn.removeAttribute("target");
    secondaryBtn.removeAttribute("rel");
    secondaryBtn.onclick = (e) => {
      e.preventDefault();
      triggerAppDownload();
    };
    secondaryBtn.innerHTML = '<i class="fa-brands fa-android"></i> <span>Download Android APK</span>';
  } else {
    tabWindows.classList.remove("active");
    tabAndroid.classList.add("active");
    statusBox.className = "platform-status-box status-android";
    statusIcon.innerHTML = '<i class="fa-brands fa-android"></i>';
    statusTitle.innerText = "Android: Native App & Website Available";
    statusDesc.innerText =
      "Install ExoticGB.apk for faster browsing, offline caching, and instant stock updates—or launch our web app directly.";

    primaryBtn.onclick = triggerAppDownload;
    primaryBtn.innerHTML = '<i class="fa-solid fa-download"></i> <span>Download Android App (APK)</span>';

    secondaryBtn.href = WEB_APP_URL;
    secondaryBtn.setAttribute("target", "_blank");
    secondaryBtn.setAttribute("rel", "noopener noreferrer");
    secondaryBtn.onclick = null;
    secondaryBtn.innerHTML = '<i class="fa-solid fa-globe"></i> <span>Launch Web App</span>';
  }
}

function triggerAppDownload() {
  const link = document.createElement("a");
  link.href = APK_URL;
  link.setAttribute("download", APK_FILENAME);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast("Download Started", `${APK_FILENAME} is downloading to your device.`);
}

function showToast(title, message) {
  const toast = document.getElementById("downloadToast");
  document.getElementById("toastTitle").innerText = title;
  document.getElementById("toastMsg").innerText = message;
  toast.classList.add("show");

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 4500);
}

function toggleFaq(btn) {
  const item = btn.parentElement;
  item.classList.toggle("open");
}

function initScrollObserver() {
  document.body.classList.add("js-observer-ready");
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add("is-visible");
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll(".reveal-on-scroll").forEach((el) => obs.observe(el));
}

document.addEventListener("DOMContentLoaded", () => {
  const os = detectDeviceOS();
  const osText = document.getElementById("osDetectedText");

  if (os === "android") {
    osText.innerText = "Android Detected • App & Web Ready";
    selectPlatform("android");
  } else if (os === "windows") {
    osText.innerText = "Windows Detected • Web Platform Ready";
    selectPlatform("windows");
  } else {
    osText.innerText = "Web & Android App Available";
    selectPlatform("android");
  }

  initScrollObserver();
});