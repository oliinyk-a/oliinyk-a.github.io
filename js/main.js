const root = document.documentElement;
const body = document.body;
const themeToggle = document.querySelector("[data-theme-toggle]");
const themeLabel = document.querySelector("[data-theme-label]");
const themeColor = document.querySelector('meta[name="theme-color"]');
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const preloader = document.getElementById("preloader");
let preloaderStarted = false;
let preloaderFinished = false;

function releasePreloader() {
  preloader.remove();
  body.classList.remove("preloader-active", "hero-ready");
  body.style.overflow = "";
}

function finishPreloader() {
  if (preloaderFinished) {
    releasePreloader();
    return;
  }

  preloaderFinished = true;
  if (reduceMotion) {
    releasePreloader();
    return;
  }

  preloader.classList.add("is-done");
  body.classList.add("hero-ready");
  window.setTimeout(releasePreloader, 700);
}

function startPreloader() {
  if (preloaderStarted || preloaderFinished) return;
  preloaderStarted = true;

  if (reduceMotion) {
    releasePreloader();
    return;
  }

  body.style.overflow = "hidden";
  body.classList.add("preloader-active");
  window.setTimeout(finishPreloader, 1000);
}

window.setTimeout(() => {
  finishPreloader();
  releasePreloader();
}, 1800);

let savedTheme = null;
try {
  savedTheme = localStorage.getItem("oliinyk-theme");
} catch (error) {
  console.warn("Theme preference cannot be read from localStorage.", error);
}

function setTheme(theme, persist = false) {
  root.dataset.theme = theme;
  const isDark = theme === "dark";
  themeLabel.textContent = isDark ? "Light mode" : "Dark mode";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeColor.content = isDark ? "#09090B" : "#FAFAFA";

  if (persist) {
    try {
      localStorage.setItem("oliinyk-theme", theme);
    } catch (error) {
      console.warn("Theme preference cannot be saved to localStorage.", error);
    }
  }
}

const initialTheme = savedTheme === "light" || savedTheme === "dark"
  ? savedTheme
  : prefersDark.matches ? "dark" : "light";

setTheme(initialTheme);
window.requestAnimationFrame(() => root.classList.add("theme-ready"));
document.documentElement.classList.add("js");

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startPreloader, { once: true });
} else {
  startPreloader();
}

themeToggle.addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
});

const emailLink = document.getElementById("email-address");
const email = emailLink.dataset.email.trim();
emailLink.href = `mailto:${email}`;

const emailButton = document.getElementById("copy-email");
const emailStatus = document.getElementById("copy-email-status");

emailButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(email);
    emailButton.firstChild.textContent = "Copied!";
    emailStatus.textContent = "Email copied to clipboard.";
    window.setTimeout(() => {
      emailButton.firstChild.textContent = "Copy email ";
      emailStatus.textContent = "";
    }, 1800);
  } catch (error) {
    console.error("Could not copy email to clipboard.", error);
    emailStatus.textContent = "Copy failed — select the email address above.";
  }
});

const profile = {
  name: "Andrii Oliinyk",
  role: "Software Developer",
  location: "Bavaria, Germany",
  focus: "Backend & Web Tools",
  stack: ["Java", "Spring Boot", "SQL", "JS"]
};

const jsonButton = document.getElementById("copy-json");
const jsonStatus = document.getElementById("copy-json-status");

jsonButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(JSON.stringify(profile, null, 2));
    jsonStatus.textContent = "Copied to clipboard";
    window.setTimeout(() => { jsonStatus.textContent = ""; }, 1800);
  } catch (error) {
    console.error("Could not copy profile JSON.", error);
    jsonStatus.textContent = "Clipboard unavailable";
  }
});

document.getElementById("current-year").textContent = String(new Date().getFullYear());

const revealTargets = document.querySelectorAll(".section-block, .profile-window");

if ("IntersectionObserver" in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealTargets.forEach((target) => {
    target.classList.add("reveal");
    revealObserver.observe(target);
  });
} else {
  revealTargets.forEach((target) => target.classList.add("is-visible"));
}

const navLinks = [...document.querySelectorAll(".nav a")];
const sectionLinks = new Map(navLinks.map((link) => [link.hash.slice(1), link]));
const navSections = [...sectionLinks.keys()]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const activeSectionObserver = new IntersectionObserver((entries) => {
    const current = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];

    if (!current) return;

    navLinks.forEach((link) => {
      const isActive = link.hash === `#${current.target.id}`;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }, { rootMargin: "-15% 0px -70% 0px", threshold: 0 });

  navSections.forEach((section) => activeSectionObserver.observe(section));
}

const scrollProgress = document.getElementById("scroll-progress");
let scrollFrame = 0;

function updateScrollProgress() {
  const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollRange > 0 ? window.scrollY / scrollRange : 0;
  scrollProgress.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
  scrollFrame = 0;
}

function scheduleScrollProgress() {
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(updateScrollProgress);
}

window.addEventListener("scroll", scheduleScrollProgress, { passive: true });
window.addEventListener("resize", scheduleScrollProgress);
scheduleScrollProgress();
