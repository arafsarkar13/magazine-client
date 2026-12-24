const form = el("form", { className: "card p-3" });
const email = el("input", { className: "form-control mb-3", name: "email", type: "email", required: true, placeholder: "Email", "aria-label": "Email" });
const password = el("input", { className: "form-control mb-3", name: "password", type: "password", required: true, placeholder: "Password", "aria-label": "Password" });
form.append(
  el("div", { className: "mb-1" }, el("label", { className: "form-label", for: "login-email" }, "Email")), email,
  el("div", { className: "mb-1" }, el("label", { className: "form-label", for: "login-password" }, "Password")), password,
  el("button", { className: "btn btn-brand w-100" }, "Log in"));
email.id = "login-email"; password.id = "login-password";
form.onsubmit = e => {
  e.preventDefault();
  run(async () => {
    await api("/auth/login", "POST", { email: email.value, password: password.value });
    location.href = "index.html";
  });
};
content.append(form,
  el("p", { className: "mt-3" }, "No account? ", el("a", { href: "register.html" }, "Create one")));
