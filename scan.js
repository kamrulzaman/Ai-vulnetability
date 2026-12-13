document.addEventListener("DOMContentLoaded", () => {
  if (!localStorage.getItem("token")) location.href = "index.html";

  const form = document.getElementById("scanForm");
  const box  = document.getElementById("progressBox");
  const bar  = document.getElementById("progressBar");
  const log  = document.getElementById("liveLog");

  form.onsubmit = async (e) => {
    e.preventDefault();
    const url = document.getElementById("targetUrl").value.trim();
    if (!confirm(`Are you sure"${url}"  you have permitted to scan?`)) return;

    const btn = document.getElementById("startBtn");
    btn.disabled = true; btn.textContent = "Starting...";

    const scan = await apiCreateScan(url);
    document.getElementById("progressUrl").textContent = url;
    box.classList.remove("d-none");
    log.innerHTML = "";

    connectScanWS(scan.id, (msg) => {
      bar.style.width = msg.progress + "%";
      bar.textContent = msg.progress + "%";
      const li = document.createElement("li");
      li.textContent = "▸ " + msg.message;
      log.prepend(li);
      if (msg.progress >= 100) {
        bar.classList.remove("progress-bar-animated");
        setTimeout(() => location.href = `report.html?scan=${scan.id}`, 1200);
      }
    });
  };
});