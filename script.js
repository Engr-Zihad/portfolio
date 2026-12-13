const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const topBtn = $("#topBtn");
const menu = $("#menu");

// typing
const roles = ["AI-Powered Web App Builder", "Competitive Programmer", "CSE Student at HSTU", "Robotics Enthusiast"];
let r = 0, c = 0, del = false;
(function type() {
  const w = roles[r];
  $("#typing").textContent = w.slice(0, c);
  if (!del && c < w.length) { c++; setTimeout(type, 80); }
  else if (!del) { del = true; setTimeout(type, 1400); }
  else if (c > 0) { c--; setTimeout(type, 40); }
  else { del = false; r = (r + 1) % roles.length; setTimeout(type, 300); }
})();

// menu + theme
$("#menuBtn").onclick = () => menu.classList.toggle("open");
$$("a", menu).forEach(a => a.onclick = () => menu.classList.remove("open"));
try { if (localStorage.getItem("theme") === "light") document.body.classList.add("light"); } catch (e) {}
$("#themeBtn").onclick = () => {
  document.body.classList.toggle("light");
  try { localStorage.setItem("theme", document.body.classList.contains("light") ? "light" : "dark"); } catch (e) {}
};

// scroll: progress bar, active link, back to top
const sections = $$("main section[id]");
addEventListener("scroll", () => {
  const h = document.documentElement;
  $("#progress").style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + "%";
  let cur = "";
  sections.forEach(s => { if (scrollY >= s.offsetTop - 120) cur = s.id; });
  $$("a", menu).forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + cur));
  topBtn.style.display = scrollY > 500 ? "block" : "none";
}, { passive: true });
topBtn.onclick = () => scrollTo({ top: 0, behavior: "smooth" });

// reveal + counters
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("show"); io.unobserve(e.target); }
}), { threshold: 0.12 });
function watch(el) { el.classList.add("reveal"); io.observe(el); }
$$(".card, .item, .title").forEach(watch);

function count(el, to) {
  const t0 = performance.now();
  (function step(t) {
    const p = Math.min((t - t0) / 1200, 1);
    el.textContent = Math.round(to * p);
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}
const co = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { count(e.target, +e.target.dataset.count); co.unobserve(e.target); }
}), { threshold: 0.5 });
$$("[data-count]").forEach(el => co.observe(el));

// project filter
$$(".filters button").forEach(b => b.onclick = () => {
  $$(".filters button").forEach(x => x.classList.remove("active"));
  b.classList.add("active");
  $$("#projectGrid .project").forEach(p => {
    p.classList.toggle("hide", b.dataset.f !== "all" && !p.dataset.cat.split(" ").includes(b.dataset.f));
  });
});

// live GitHub data (page still works if this fails)
const shown = ["engr-zihad-aidr", "first-infinity", "neueal-core", "free-sms", "humanoid_agi_doctor_robot_hadr", "car-game", "engr-zihad"];
fetch("https://api.github.com/users/Engr-Zihad/repos?per_page=100&sort=updated")
  .then(res => { if (!res.ok) throw 0; return res.json(); })
  .then(repos => {
    const list = repos.filter(x => !x.fork && !shown.includes(x.name.toLowerCase())).slice(0, 6);
    const grid = $("#repoGrid");
    grid.textContent = "";
    if (!list.length) { grid.innerHTML = '<p class="muted center">More projects on my GitHub profile.</p>'; return; }
    list.forEach(x => {
      const a = document.createElement("a");
      a.className = "card repo"; a.href = x.html_url; a.target = "_blank"; a.rel = "noopener";
      const b = document.createElement("b"); b.textContent = x.name;
      const p = document.createElement("p"); p.textContent = x.description || "No description yet.";
      const s = document.createElement("small"); s.textContent = (x.language || "Code") + "  |  Stars: " + x.stargazers_count;
      a.append(b, p, s); grid.append(a); watch(a);
    });
  })
  .catch(() => { $("#repoGrid").innerHTML = '<p class="muted center">See all my work on <a href="https://github.com/Engr-Zihad?tab=repositories" target="_blank" rel="noopener">GitHub</a>.</p>'; });

fetch("https://api.github.com/users/Engr-Zihad")
  .then(res => res.json())
  .then(d => { if (d.public_repos) { const el = $("#repoCount"); el.dataset.count = d.public_repos; } })
  .catch(() => {});

// contact form opens email app
$("#contactForm").onsubmit = e => {
  e.preventDefault();
  const n = $("#name").value, m = $("#email").value, t = $("#message").value;
  location.href = "mailto:mojahidulislamzihad686@gmail.com?subject=" + encodeURIComponent("Portfolio message from " + n) +
    "&body=" + encodeURIComponent(t + "\n\nFrom: " + n + " (" + m + ")");
};
$("#year").textContent = new Date().getFullYear();

// animated background
const cv = $("#bg"), ctx = cv.getContext("2d");
let pts = [];
function size() {
  cv.width = innerWidth; cv.height = innerHeight;
  pts = Array.from({ length: Math.min(60, Math.floor(innerWidth / 25)) }, () => ({
    x: Math.random() * cv.width, y: Math.random() * cv.height,
    vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4
  }));
}
size(); addEventListener("resize", size);
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  (function draw() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    const col = document.body.classList.contains("light") ? "0,119,182" : "0,180,216";
    pts.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > cv.width) p.vx *= -1;
      if (p.y < 0 || p.y > cv.height) p.vy *= -1;
      ctx.fillStyle = "rgba(" + col + ",.7)";
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 7); ctx.fill();
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(p.x - pts[j].x, p.y - pts[j].y);
        if (d < 120) {
          ctx.strokeStyle = "rgba(" + col + "," + (0.18 * (1 - d / 120)) + ")";
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
        }
      }
    });
    requestAnimationFrame(draw);
  })();
}
