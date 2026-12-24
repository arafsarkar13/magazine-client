const form = el("form", { className: "card p-3" });
const name = el("input", { className: "form-control mb-3", name: "name", type: "text", required: true, placeholder: "Your name", "aria-label": "Name" });
const email = el("input", { className: "form-control mb-3", name: "email", type: "email", required: true, placeholder: "Email", "aria-label": "Email" });
const password = el("input", { className: "form-control mb-3", name: "password", type: "password", required: true, minlength: 8, placeholder: "Password (8+ characters)", "aria-label": "Password" });
form.append(
  el("div", { className: "mb-1" }, el("label", { className: "form-label", for: "reg-name" }, "Name")), name,
  el("div", { className: "mb-1" }, el("label", { className: "form-label", for: "reg-email" }, "Email")), email,
  el("div", { className: "mb-1" }, el("label", { className: "form-label", for: "reg-password" }, "Password")),
  el("div", { className: "form-text mb-2" }, "At least 8 characters."), password,
  el("button", { className: "btn btn-brand w-100" }, "Create account"));
name.id = "reg-name"; email.id = "reg-email"; password.id = "reg-password";
form.onsubmit = e => {
  e.preventDefault();
  if (password.value.length < 8) return toast("Password must be at least 8 characters.", "danger");
  run(async () => {
    await api("/auth/register", "POST", { name: name.value, email: email.value, password: password.value });
    toast("Welcome!", "success");
    location.href = "index.html";
  });
};
content.append(form,
  el("p", { className: "mt-3" }, "Already registered? ", el("a", { href: "login.html" }, "Log in")));
