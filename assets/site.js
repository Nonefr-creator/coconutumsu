const statusText = document.getElementById("status-text");
const statusDot = document.getElementById("status-dot");
const toast = document.getElementById("toast");
const themeToggle = document.getElementById("theme-toggle");
const menuToggle = document.getElementById("menu-toggle");
const siteNav = document.getElementById("site-nav");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

function setTheme(theme, save = false) {
  document.documentElement.dataset.theme = theme;
  const nextTheme = theme === "dark" ? "light" : "dark";
  themeToggle.setAttribute("aria-label", `${nextTheme === "light" ? "Açık" : "Koyu"} temaya geç`);
  document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#101713" : "#f0f1e8";

  if (!save) return;

  try {
    localStorage.setItem("coconutumsu-theme", theme);
  } catch {
    showToast("Tema bu ziyaret için değiştirildi; tercihin kaydedilemedi.");
  }
}

try {
  const savedTheme = localStorage.getItem("coconutumsu-theme");
  if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
} catch {
  setTheme("dark");
}

themeToggle.addEventListener("click", () => {
  const currentTheme = document.documentElement.dataset.theme;
  setTheme(currentTheme === "dark" ? "light" : "dark", true);
});

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  siteNav.classList.toggle("is-open", !isOpen);
});

siteNav.addEventListener("click", event => {
  if (!event.target.closest("a")) return;
  menuToggle.setAttribute("aria-expanded", "false");
  siteNav.classList.remove("is-open");
});

document.addEventListener("keydown", event => {
  if (event.key !== "Escape" || menuToggle.getAttribute("aria-expanded") !== "true") return;
  menuToggle.setAttribute("aria-expanded", "false");
  siteNav.classList.remove("is-open");
  menuToggle.focus();
});

document.querySelectorAll("[data-copy]").forEach(button => {
  button.addEventListener("click", async () => {
    const text = button.dataset.copy;
    if (!navigator.clipboard?.writeText) {
      showToast("Kopyalama bu tarayıcıda kullanılamıyor; metni seçip kopyalayabilirsin.");
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      if (button.id === "copy-address") {
        const label = document.getElementById("copy-label");
        label.textContent = "KOPYALANDI";
        setTimeout(() => { label.textContent = "KOPYALA"; }, 1800);
      }
      showToast(text.startsWith("/") ? `${text} komutu kopyalandı.` : "Sunucu adresi kopyalandı.");
    } catch {
      showToast("Kopyalama başarısız oldu; metni seçip kopyalayabilirsin.");
    }
  });
});

async function updateServerStatus() {
  const address = document.getElementById("copy-address").dataset.copy;
  try {
    const response = await fetch(`https://api.mcsrvstat.us/3/${encodeURIComponent(address)}`);
    if (!response.ok) throw new Error(`Sunucu durumu alınamadı: ${response.status}`);
    const server = await response.json();

    statusDot.classList.toggle("is-online", Boolean(server.online));
    statusDot.classList.toggle("is-offline", !server.online);
    statusText.textContent = server.online
      ? `Çevrimiçi · ${server.players?.online ?? 0}/${server.players?.max ?? "?"} oyuncu`
      : "Sunucu şu anda çevrimdışı";
  } catch {
    statusDot.classList.remove("is-online", "is-offline");
    statusText.textContent = "Sunucu durumu şu an alınamıyor";
  }
}

updateServerStatus();
