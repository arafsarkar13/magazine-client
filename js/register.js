const fields = ['name', 'email', 'password'];
const inputs = fields.map(f => el("input", { className: "form-control mb-2", name: f, placeholder: f[0].toUpperCase() + f.slice(1), type: f === "name" ? "text" : f, required: true }));
const form = el("form", { className: "col-md-5" }, ...inputs, el("button", { className: "btn btn-dark" }, "Create account"));
form.onsubmit = e => {
  e.preventDefault();
  run(async () => { await api("/auth/register", "POST", Object.fromEntries(new FormData(form))); location.href = "index.html"; });
};
content.append(form);
