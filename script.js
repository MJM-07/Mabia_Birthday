/* ===== EDIT THESE TWO THINGS TO MATCH YOUR FILES ===== */
const SONG = "song/birthday song.mp3";   // <- put your real song file name here

const GALLERY = [                          // <- your image file names
  "images/b1.jpeg", "images/b2.jpeg", "images/p1.jpeg",
  "images/p2.jpeg", "images/p3.jpeg", "images/p4.jpeg",
  "images/p5.jpeg", "images/p6.jpeg", "images/p7.jpeg"
];
/* ===================================================== */

const $ = (id) => document.getElementById(id);
const song = $("song");
song.src = encodeURI(SONG);

/* ---------- Confetti ---------- */
const canvas = $("confetti"), ctx = canvas.getContext("2d");
let pieces = [], W, H;
const COLORS = ["#ff5d8f", "#ffc94d", "#7be0c3", "#fff6ee", "#a78bfa"];
function resize(){ W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
addEventListener("resize", resize); resize();

function burst(x = W / 2, y = H / 3, n = 140){
  for (let i = 0; i < n; i++){
    const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 9;
    pieces.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6,
      w: 6 + Math.random() * 6, h: 4 + Math.random() * 6,
      c: COLORS[(Math.random() * COLORS.length) | 0],
      r: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 0
    });
  }
}
function rain(n = 80){
  for (let i = 0; i < n; i++){
    pieces.push({
      x: Math.random() * W, y: -20 - Math.random() * H * .5, vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 3,
      w: 6 + Math.random() * 6, h: 4 + Math.random() * 6,
      c: COLORS[(Math.random() * COLORS.length) | 0],
      r: Math.random() * 6, vr: (Math.random() - .5) * .3, life: 0
    });
  }
}
function tick(){
  ctx.clearRect(0, 0, W, H);
  pieces = pieces.filter(p => p.y < H + 30);
  for (const p of pieces){
    p.vy += .18; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
    ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }
  requestAnimationFrame(tick);
}
tick();

/* ---------- Balloons ---------- */
const bColors = ["#ff5d8f", "#ffc94d", "#7be0c3", "#a78bfa", "#ff8a5c"];
for (let i = 0; i < 12; i++){
  const b = document.createElement("div");
  b.className = "balloon";
  const c = bColors[i % bColors.length];
  b.style.background = c; b.style.color = c; b.style.borderBottomColor = c;
  b.style.left = (Math.random() * 95) + "%";
  b.style.animationDuration = (14 + Math.random() * 14) + "s";
  b.style.animationDelay = (-Math.random() * 20) + "s";
  b.style.transform = `scale(${.7 + Math.random() * .7})`;
  $("balloons").appendChild(b);
}

/* ---------- Music ---------- */
const musicBtn = $("musicBtn");
function setMusicUI(on){
  musicBtn.classList.toggle("playing", on);
  musicBtn.classList.toggle("off", !on);
}
setMusicUI(false);
function playSong(){ return song.play().then(() => setMusicUI(true)).catch(() => setMusicUI(false)); }
musicBtn.addEventListener("click", () => song.paused ? playSong() : (song.pause(), setMusicUI(false)));

/* ---------- Opening ---------- */
$("openBtn").addEventListener("click", () => {
  $("splash").classList.add("gone");
  playSong();
  burst(W / 2, H / 2, 200);
  setTimeout(() => rain(100), 500);
});

/* ---------- Candles ---------- */
$("blowBtn").addEventListener("click", () => {
  const flames = [...document.querySelectorAll(".flame")];
  flames.forEach((f, i) => setTimeout(() => f.classList.add("out"), i * 150));
  setTimeout(() => {
    $("wishDone").hidden = false;
    burst(W / 2, H / 2, 220); rain(120);
  }, flames.length * 150);
});

/* ---------- Gallery + Lightbox ---------- */
const gal = $("gallery");
const missing = [];
let finished = 0;
function showMissing(){
  if (!missing.length) return;
  const note = document.createElement("p");
  note.style.cssText = "margin-top:1rem;font-size:.9rem;opacity:.8";
  note.textContent = "Could not find: " + missing.join(", ") + " (check the file names in script.js and the images folder)";
  gal.after(note);
}
GALLERY.forEach((src) => {
  const fig = document.createElement("figure");
  fig.className = "polaroid";
  const img = new Image();
  img.alt = "Mishu's birthday memory";
  img.onload = () => { finished++; if (finished === GALLERY.length) showMissing(); };
  img.onerror = () => { finished++; fig.remove(); missing.push(src); if (finished === GALLERY.length) showMissing(); };
  img.src = encodeURI(src);
  fig.appendChild(img);
  gal.appendChild(fig); // added in list order
  fig.addEventListener("click", () => { $("lbImg").src = img.src; $("lightbox").hidden = false; });
});
const closeLb = () => { $("lightbox").hidden = true; };
$("lbClose").addEventListener("click", closeLb);
$("lightbox").addEventListener("click", (e) => { if (e.target.id === "lightbox") closeLb(); });
addEventListener("keydown", (e) => { if (e.key === "Escape") closeLb(); });

/* Tap anywhere for a little confetti */
addEventListener("pointerdown", (e) => {
  if (e.target.closest("button,a,.polaroid,.lightbox")) return;
  burst(e.clientX, e.clientY, 40);
});