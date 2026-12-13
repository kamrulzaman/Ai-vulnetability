document.addEventListener("DOMContentLoaded", async () => {
  if (!localStorage.getItem("token")) location.href = "index.html";
  document.getElementById("logoutBtn").onclick = () => {
    localStorage.removeItem("token"); location.href = "index.html";
  };

  const scans = await apiGetScans();
  const tbody = document.getElementById("scanTable");

  if (!scans.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-secondary">কোনো স্ক্যান নেই</td></tr>`;
    return;
  }

  const badge = s => ({
    pending:   "secondary", running: "info",
    completed: "success",   failed:  "danger"
  }[s] || "secondary");

  tbody.innerHTML = scans.map(s => `
    <tr>
      <td>${s.id}</td>
      <td class="text-break">${s.target_url}</td>
      <td><span class="badge bg-${badge(s.status)}">${s.status}</span></td>
      <td>
        <div class="progress" style="height:18px;min-width:100px">
          <div class="progress-bar" style="width:${s.progress}%">${s.progress}%</div>
        </div>
      </td>
      <td class="small">${s.created_at}</td>
      <td><a href="report.html?scan=${s.id}" class="btn btn-sm btn-outline-info">Report</a></td>
    </tr>`).join("");
});