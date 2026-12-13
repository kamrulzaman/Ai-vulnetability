document.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("token")) location.href = "dashboard.html";

  const show = (id, hide) => {
    document.getElementById(id).classList.remove("d-none");
    document.getElementById(hide).classList.add("d-none");
  };
  document.getElementById("showRegister").onclick = e => { e.preventDefault(); show("registerBox","loginBox"); };
  document.getElementById("showLogin").onclick   = e => { e.preventDefault(); show("loginBox","registerBox"); };

  const msg = (text, ok) => {
    const el = document.getElementById("msg");
    el.className = `alert ${ok ? "alert-success" : "alert-danger"} mt-3`;
    el.textContent = text; el.classList.remove("d-none");
  };

  document.getElementById("loginForm").onsubmit = async (e) => {
    e.preventDefault();
    const r = await apiLogin(loginEmail.value, loginPass.value);
    if (r.ok) { localStorage.setItem("token","mock-token"); location.href = "dashboard.html"; }
    else msg("Login failed", false);
  };

  document.getElementById("registerForm").onsubmit = async (e) => {
    e.preventDefault();
    const r = await apiRegister(regEmail.value, regPass.value);
    if (r.ok) { msg("Registration success! Login।", true); show("loginBox","registerBox"); }
    else msg("Registration failed", false);
  };
});