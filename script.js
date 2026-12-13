(function () {
  "use strict";
  var $ = function (s, p) { return (p || document).querySelector(s); };
  var $$ = function (s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); };
  var menu = $("#menu"), topBtn = $("#topBtn");

  /* typing effect */
  var roles = ["AI-powered web app builder", "Competitive programmer", "CSE student at HSTU", "Robotics enthusiast"];
  var ri = 0, ci = 0, del = false, typing = $("#typing");
  function type() {
    var w = roles[ri];
    typing.textContent = w.slice(0, ci);
    if (!del && ci < w.length) { ci++; setTimeout(type, 70); }
    else if (!del) { del = true; setTimeout(type, 1500); }
    else if (ci > 0) { ci--; setTimeout(type, 35); }
    else { del = false; ri = (ri + 1) % roles.length; setTimeout(type, 300); }
  }
  if (typing) type();

  /* menu + theme */
  $("#menuBtn").addEventListener("click", function () { menu.classList.toggle("open"); });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); }); });
  try { if (localStorage.getItem("theme") === "light") document.body.classList.add("light"); } catch (e) {}
  $("#themeBtn").addEventListener("click", function () {
    document.body.classList.toggle("light");
    try { localStorage.setItem("theme", document.body.classList.contains("light") ? "light" : "dark"); } catch (e) {}
  });

  /* scroll progress, active link, back to top */
  var sections = $$("main section[id]");
  function onScroll() {
    var h = document.documentElement, y = window.pageYOffset;
    $("#progress").style.width = (y / Math.max(1, h.scrollHeight - h.clientHeight)) * 100 + "%";
    var cur = "";
    sections.forEach(function (s) { if (y >= s.offsetTop - 140) cur = s.id; });
    $$("a", menu).forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + cur); });
    topBtn.style.display = y > 600 ? "block" : "none";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  topBtn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* reveal on scroll (falls back to visible if IntersectionObserver is missing) */
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("show"); io.unobserve(e.target); } });
  }, { threshold: 0.1 }) : null;
  function watch(el) { if (io) { el.classList.add("reveal"); io.observe(el); } }
  $$(".card, .item, .title, .eyebrow, .marquee").forEach(watch);

  /* counters */
  function count(el) {
    var to = parseInt(el.getAttribute("data-count"), 10) || 0, t0 = performance.now();
    (function step(t) {
      var p = Math.min((t - t0) / 1300, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  var co = ("IntersectionObserver" in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
  }, { threshold: 0.6 }) : null;
  $$("[data-count]").forEach(function (el) { if (co) co.observe(el); });

  /* marquee: repeat items so the loop is seamless */
  var track = $("#track");
  if (track) track.innerHTML += track.innerHTML;

  /* card tilt on desktop */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = "perspective(900px) rotateY(" + x * 5 + "deg) rotateX(" + -y * 5 + "deg) translateY(-3px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* project filter */
  $$("#filters button").forEach(function (b) {
    b.addEventListener("click", function () {
      $$("#filters button").forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
      var f = b.getAttribute("data-f");
      $$("#projectGrid .project").forEach(function (p) {
        var cats = p.getAttribute("data-cat").split(" ");
        p.classList.toggle("hide", f !== "all" && cats.indexOf(f) < 0);
      });
    });
  });

  /* live GitHub data: the page still works fully if this fails */
  var featured = ["engr-zihad-aidr", "first-infinity", "neueal-core", "free-sms", "humanoid_agi_doctor_robot_hadr", "car-game", "engr-zihad", "portfolio"];
  var grid = $("#repoGrid");
  function fallback() {
    grid.innerHTML = '<p class="muted">See all my work on <a href="https://github.com/Engr-Zihad?tab=repositories" target="_blank" rel="noopener">GitHub</a>.</p>';
  }
  if (window.fetch) {
    fetch("https://api.github.com/users/Engr-Zihad/repos?per_page=100&sort=updated")
      .then(function (r) { if (!r.ok) throw new Error("api"); return r.json(); })
      .then(function (repos) {
        var list = repos.filter(function (x) { return !x.fork && featured.indexOf(x.name.toLowerCase()) < 0; }).slice(0, 6);
        grid.textContent = "";
        if (!list.length) { fallback(); return; }
        list.forEach(function (x) {
          var a = document.createElement("a");
          a.className = "card tilt repo"; a.href = x.html_url; a.target = "_blank"; a.rel = "noopener";
          var b = document.createElement("b"); b.textContent = x.name;
          var p = document.createElement("p"); p.textContent = x.description || "No description yet.";
          var s = document.createElement("small"); s.textContent = (x.language || "Code") + "  |  stars " + x.stargazers_count;
          a.appendChild(b); a.appendChild(p); a.appendChild(s); grid.appendChild(a); watch(a);
        });
      })
      .catch(fallback);
    fetch("https://api.github.com/users/Engr-Zihad")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && d.public_repos) $("#repoCount").setAttribute("data-count", d.public_repos); })
      .catch(function () {});
    /* hide the CV button if the PDF was not uploaded */
    var cv = $("#cvBtn");
    fetch(cv.getAttribute("href"), { method: "HEAD" })
      .then(function (r) { if (!r.ok) cv.style.display = "none"; })
      .catch(function () {});
  } else { fallback(); }

  /* contact form opens the visitor's email app */
  $("#contactForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var n = $("#name").value, m = $("#email").value, t = $("#message").value;
    window.location.href = "mailto:mojahidulislamzihad686@gmail.com?subject=" + encodeURIComponent("Portfolio message from " + n) +
      "&body=" + encodeURIComponent(t + "\n\nFrom: " + n + " (" + m + ")");
  });
  $("#year").textContent = new Date().getFullYear();
})();
