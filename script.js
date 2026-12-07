// ==========================================================
// CẤU HÌNH NHANH
// ==========================================================
const CONFIG = {
  photoSrc: "assets/crush.jpg",
  revealHeading: "Xinh xỉu luôn á trời 😍",
  revealMessage:
    "Chúc em một ngày thật vui vẻ và luôn rạng rỡ nhé 💕",
  autoFireworkInterval: 2200 // Tự động bắn pháo hoa tim mỗi 2.2 giây sau khi mở
};

// ==========================================================
// KHỞI TẠO & HIỆU ỨNG TRÁI TIM NỔ TUNG TRỜI
// ==========================================================
const canvas = document.getElementById("fxCanvas");
const ctx = canvas.getContext("2d");

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

window.addEventListener("resize", () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});

const heartColors = [
  "#ff1e6e",
  "#ff4d8d",
  "#ff85b3",
  "#ffb3d1",
  "#ff2a55",
  "#ff6b6b",
  "#ffd166",
  "#ffffff"
];

const particles = [];
const floatingHearts = [];

class HeartParticle {
  constructor(x, y, options = {}) {
    this.x = x;
    this.y = y;
    const angle = options.angle ?? Math.random() * Math.PI * 2;
    const speed = options.speed ?? (Math.random() * 9 + 3);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed - (options.upwardBias ?? 2.5);
    this.gravity = options.gravity ?? 0.16;
    this.drag = options.drag ?? 0.985;
    this.size = options.size ?? (Math.random() * 16 + 10);
    this.rotation = Math.random() * Math.PI * 2;
    this.rotationSpeed = (Math.random() - 0.5) * 0.14;
    this.color =
      options.color ??
      heartColors[Math.floor(Math.random() * heartColors.length)];
    this.alpha = 1;
    this.decay = options.decay ?? (Math.random() * 0.012 + 0.008);
    this.isSparkle = options.isSparkle ?? false;
  }

  update() {
    this.vx *= this.drag;
    this.vy *= this.drag;
    this.vy += this.gravity;
    this.x += this.x === undefined ? 0 : this.vx;
    this.y += this.vy;
    this.rotation += this.rotationSpeed;
    this.alpha -= this.decay;
  }

  draw(context) {
    if (this.alpha <= 0) return;
    context.save();
    context.globalAlpha = Math.max(0, this.alpha);
    context.translate(this.x, this.y);
    context.rotate(this.rotation);

    if (this.isSparkle) {
      context.fillStyle = this.color;
      context.beginPath();
      context.arc(0, 0, this.size * 0.25, 0, Math.PI * 2);
      context.fill();
    } else {
      drawHeartShape(context, 0, 0, this.size, this.color);
    }

    context.restore();
  }
}

class AmbientHeart {
  constructor() {
    this.reset(true);
  }

  reset(randomY = false) {
    this.x = Math.random() * width;
    this.y = randomY ? Math.random() * height : height + 30;
    this.size = Math.random() * 12 + 7;
    this.speedY = Math.random() * 1.1 + 0.45;
    this.drift = Math.random() * 1.2 + 0.3;
    this.phase = Math.random() * Math.PI * 2;
    this.alpha = Math.random() * 0.28 + 0.08;
    this.color = heartColors[Math.floor(Math.random() * 4)];
  }

  update() {
    this.y -= this.speedY;
    this.phase += 0.02;
    this.x += Math.sin(this.phase) * 0.6 * this.drift;
    if (this.y < -40) this.reset(false);
  }

  draw(context) {
    context.save();
    context.globalAlpha = this.alpha;
    drawHeartShape(context, this.x, this.y, this.size, this.color);
    context.restore();
  }
}

function drawHeartShape(context, x, y, size, color) {
  const s = size / 2;
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(x, y + s * 0.35);
  context.bezierCurveTo(x, y - s * 0.5, x - s * 1.2, y - s * 0.5, x - s * 1.2, y + s * 0.25);
  context.bezierCurveTo(x - s * 1.2, y + s * 0.95, x, y + s * 1.45, x, y + s * 1.8);
  context.bezierCurveTo(x, y + s * 1.45, x + s * 1.2, y + s * 0.95, x + s * 1.2, y + s * 0.25);
  context.bezierCurveTo(x + s * 1.2, y - s * 0.5, x, y - s * 0.5, x, y + s * 0.35);
  context.closePath();
  context.fill();
}

for (let i = 0; i < 28; i++) {
  floatingHearts.push(new AmbientHeart());
}

function createHeartExplosion(x, y, count = 65, power = 1) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const speed = (Math.random() * 10 + 3.5) * power;
    particles.push(
      new HeartParticle(x, y, {
        angle,
        speed,
        size: Math.random() * 18 + 10,
        upwardBias: 2.2 * power,
        decay: Math.random() * 0.011 + 0.007
      })
    );
  }

  for (let i = 0; i < Math.floor(count * 0.45); i++) {
    particles.push(
      new HeartParticle(x, y, {
        speed: (Math.random() * 12 + 4) * power,
        size: Math.random() * 10 + 6,
        isSparkle: true,
        color: "#ffd6e7",
        decay: 0.015
      })
    );
  }
}

// Pháo hoa tim nổ tung trời mở màn
function skyHeartFireworks() {
  const centerX = width / 2;
  const centerY = height / 2;

  createHeartExplosion(centerX, centerY, 95, 1.25);

  const bursts = [
    { delay: 220, x: width * 0.24, y: height * 0.3, count: 60 },
    { delay: 380, x: width * 0.76, y: height * 0.28, count: 60 },
    { delay: 560, x: width * 0.3, y: height * 0.65, count: 55 },
    { delay: 720, x: width * 0.72, y: height * 0.62, count: 55 },
    { delay: 920, x: width * 0.5, y: height * 0.22, count: 80 }
  ];

  bursts.forEach((b) => {
    setTimeout(() => {
      createHeartExplosion(b.x, b.y, b.count, 1.1);
    }, b.delay);
  });
}

// Tự động bắn pháo hoa tim ngẫu nhiên khắp bầu trời liên tục
let autoBoomTimer = null;
function startAutoHeartFireworks() {
  if (autoBoomTimer) return;
  autoBoomTimer = setInterval(() => {
    const randX = width * (0.15 + Math.random() * 0.7);
    const randY = height * (0.15 + Math.random() * 0.55);
    createHeartExplosion(randX, randY, 55, 1.05);

    // Bắn kèm thêm 1 chùm phụ lệch nhịp cho sinh động
    setTimeout(() => {
      const randX2 = width * (0.15 + Math.random() * 0.7);
      const randY2 = height * (0.2 + Math.random() * 0.55);
      createHeartExplosion(randX2, randY2, 45, 0.95);
    }, 650);
  }, CONFIG.autoFireworkInterval);
}

function animate() {
  ctx.clearRect(0, 0, width, height);

  for (const h of floatingHearts) {
    h.update();
    h.draw(ctx);
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.update();
    p.draw(ctx);
    if (p.alpha <= 0) {
      particles.splice(i, 1);
    }
  }

  requestAnimationFrame(animate);
}
animate();

// ==========================================================
// TƯƠNG TÁC GIAO DIỆN
// ==========================================================
const heartBtn = document.getElementById("heartBtn");
const triggerWrapper = document.getElementById("triggerWrapper");
const revealCard = document.getElementById("revealCard");
const mainTitle = document.getElementById("mainTitle");
const subTitle = document.getElementById("subTitle");
const crushPhoto = document.getElementById("crushPhoto");
const revealHeading = document.getElementById("revealHeading");
const revealMessage = document.getElementById("revealMessage");
const photoFrame = document.getElementById("photoFrame");

crushPhoto.src = CONFIG.photoSrc;
revealHeading.textContent = CONFIG.revealHeading;
revealMessage.textContent = CONFIG.revealMessage;

let opened = false;

heartBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  if (opened) return;
  opened = true;

  // Nổ tung trời ngay lập tức + kích hoạt chế độ tự động bắn tim liên tục
  skyHeartFireworks();
  startAutoHeartFireworks();

  triggerWrapper.classList.add("hidden");
  mainTitle.style.display = "none";
  subTitle.style.display = "none";

  setTimeout(() => {
    revealCard.classList.add("show");
    revealCard.setAttribute("aria-hidden", "false");
  }, 180);
});

photoFrame.addEventListener("click", (e) => {
  e.stopPropagation();
  const rect = photoFrame.getBoundingClientRect();
  createHeartExplosion(
    rect.left + rect.width / 2,
    rect.top + rect.height / 2,
    70,
    1.15
  );
});

document.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button")) return;
  createHeartExplosion(e.clientX, e.clientY, 45, 0.95);
});
