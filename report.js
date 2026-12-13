document.addEventListener("DOMContentLoaded", async () => {
  if (!localStorage.getItem("token")) location.href = "index.html";

  const scanId = new URLSearchParams(location.search).get("scan") || 1;
  document.getElementById("reportTarget").textContent = "Scan #" + scanId;

  const findings = await apiGetFindings(scanId);

  // সারাংশ
  const counts = { critical:0, high:0, medium:0, low:0 };
  findings.forEach(f => counts[f.severity] = (counts[f.severity] || 0) + 1);
  const card = (label, n, cls) =>
    `<div class="col-6 col-md-3"><div class="card bg-secondary-subtle p-3 text-center">
       <div class="fs-2 fw-bold text-${cls}">${n}</div>
       <div class="small text-secondary">${label}</div></div></div>`;
  document.getElementById("summaryCards").innerHTML =
    card("Critical", counts.critical, "danger") +
    card("High",     counts.high,     "warning") +
    card("Medium",   counts.medium,   "info") +
    card("Low",      counts.low,      "success");

  // টেবিল
  const sevCls = { critical:"danger", high:"warning", medium:"info", low:"success" };
  const tbody = document.getElementById("findingsTable");
  if (!findings.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-secondary">No finding  🎉</td></tr>`;
    return;
  }

  const modal = new bootstrap.Modal(document.getElementById("detailModal"));

  tbody.innerHTML = findings.map(f => `
    <tr>
      <td><strong>${f.vuln_type}</strong></td>
      <td><span class="badge bg-${sevCls[f.severity]}">${f.severity}</span></td>
      <td class="text-break small">${f.endpoint}</td>
      <td>${(f.confidence * 100).toFixed(0)}%</td>
      <td class="small text-secondary text-truncate" style="max-width:280px">${f.ai_reasoning}</td>
      <td><button class="btn btn-sm btn-outline-info" data-id="${f.id}">Details</button></td>
    </tr>`).join("");

  tbody.querySelectorAll("button[data-id]").forEach(btn => {
    btn.onclick = () => {
      const f = findings.find(x => x.id == btn.dataset.id);
      document.getElementById("detailTitle").textContent = f.vuln_type;
      document.getElementById("detailBody").innerHTML = `
        <p><strong>Severity:</strong> ${f.severity}</p>
        <p><strong>Endpoint:</strong> <code>${f.endpoint}</code></p>
        <p><strong>AI Confidence:</strong> ${(f.confidence*100).toFixed(0)}%</p>
        <p><strong>AI ব্যাখ্যা:</strong> ${f.ai_reasoning}</p>
        <hr><p class="text-secondary small">this is a demo finding। show the artifital data before backend connection।</p>`;
      modal.show();
    };
  });
});