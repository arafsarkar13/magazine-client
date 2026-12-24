const fields = ['email', 'password'];
const inputs = fields.map(f => el("input", { className: "form-control mb-2", name: f, placeholder: f[0].toUpperCase() + f.slice(1), type: f === "name" ? "text" : f, required: true }));
const form = el("form", { className: "col-md-5" }, ...inputs, el("button", { className: "btn btn-dark" }, "Log in"));
form.onsubmit = e => {
  e.preventDefault();
  run(async () => { await api("/auth/login", "POST", Object.fromEntries(new FormData(form))); location.href = "index.html"; });
};
content.append(form, link("Create an account", "register.html"));
