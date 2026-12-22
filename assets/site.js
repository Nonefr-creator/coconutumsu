const copyButton = document.getElementById("copy-ip");
const toast = document.getElementById("toast");
let toastTimeout;

function showMessage(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 3000);
}

copyButton.addEventListener("click", async () => {
  const serverAddress = copyButton.dataset.serverIp;
  const copyLabel = document.getElementById("ctag");

  if (!navigator.clipboard?.writeText) {
    showMessage("Otomatik kopyalama kullanılamıyor. Sunucu adresini seçip kopyalayın.");
    return;
  }

  try {
    await navigator.clipboard.writeText(serverAddress);
    copyLabel.textContent = "Kopyalandı";
    showMessage("Sunucu adresi panoya kopyalandı.");
    setTimeout(() => {
      copyLabel.textContent = "Kopyala";
    }, 2000);
  } catch {
    showMessage("Kopyalama başarısız oldu. Sunucu adresini seçip kopyalayın.");
  }
});

async function updateServerStatus() {
  const statusText = document.getElementById("stxt");
  const statusDot = document.getElementById("sdot");
  const serverAddress = copyButton.dataset.serverIp;

  try {
    const response = await fetch(`https://api.mcsrvstat.us/3/${encodeURIComponent(serverAddress)}`);
    if (!response.ok) throw new Error(`Status API returned ${response.status}`);

    const status = await response.json();
    if (status.online) {
      statusDot.classList.add("on");
      statusText.textContent = `Çevrimiçi — ${status.players?.online ?? 0} / ${status.players?.max ?? "?"} Oyuncu`;
      return;
    }

    statusDot.classList.add("off");
    statusText.textContent = "Sunucu şu anda çevrimdışı";
  } catch {
    statusText.textContent = "Durum bilgisi alınamadı";
  }
}

updateServerStatus();
