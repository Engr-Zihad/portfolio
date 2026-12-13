// typing effect
const roles = [
  "AI-Powered Web App Builder",
  "Competitive Programmer",
  "CSE Student at HSTU",
  "Robotics Enthusiast"
];
const typing = document.getElementById("typing");
let roleIndex = 0, charIndex = 0, deleting = false;

function type() {
  const word = roles[roleIndex];
  typing.textContent = word.slice(0, charIndex);
  if (!deleting && charIndex < word.length) {
    charIndex++;
    setTimeout(type, 80);
  } else if (!deleting) {
    deleting = true;
    setTimeout(type, 1400);
  } else if (charIndex > 0) {
    charIndex--;
    setTimeout(type, 40);
  } else {
    deleting = false;
    roleIndex = (roleIndex + 1) % roles.length;
    setTimeout(type, 300);
  }
}
type();

// mobile menu
const menu = document.getElementById("menu");
document.getElementById("menuBtn").addEventListener("click", () => menu.classList.toggle("open"));
menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => menu.classList.remove("open")));

// light / dark theme (remembered when the browser allows it)
const themeBtn = document.getElementById("themeBtn");
try {
  if (localStorage.getItem("theme") === "light") document.body.classList.add("light");
} catch (e) {}
themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("light");
  try {
    localStorage.setItem("theme", document.body.classList.contains("light") ? "light" : "dark");
  } catch (e) {}
});

// reveal on scroll
const items = document.querySelectorAll(".card, .item, .title");
items.forEach(el => el.classList.add("reveal"));
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("show");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
items.forEach(el => observer.observe(el));

// highlight active menu link
const sections = document.querySelectorAll("main section[id]");
const links = menu.querySelectorAll("a");
window.addEventListener("scroll", () => {
  let current = "";
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
  topBtn.style.display = window.scrollY > 500 ? "block" : "none";
});

// back to top
const topBtn = document.getElementById("topBtn");
topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// live repository count from GitHub (keeps the default number if it fails)
fetch("https://api.github.com/users/Engr-Zihad")
  .then(res => res.json())
  .then(data => {
    if (data.public_repos) document.getElementById("repoCount").textContent = data.public_repos;
  })
  .catch(() => {});

// contact form opens the visitor's email app
document.getElementById("contactForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const message = document.getElementById("message").value;
  const body = encodeURIComponent(message + "\n\nFrom: " + name + " (" + email + ")");
  window.location.href = "mailto:mojahidulislamzihad686@gmail.com?subject=" +
    encodeURIComponent("Portfolio message from " + name) + "&body=" + body;
});

// footer year
document.getElementById("year").textContent = new Date().getFullYear();
