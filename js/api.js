// Shared helpers used by every page.
// anonymous = true returns null on 401 instead of sending the visitor to the login page.
async function api(path, method = "GET", body, anonymous = false) {
  const options = { method };
  if (body instanceof FormData) options.body = body;
  else if (body) { options.body = JSON.stringify(body); options.headers = { "Content-Type": "application/json" }; }
  const res = await fetch("/api" + path, options);
  if (res.status === 401) {
    if (anonymous) return null;
    location.href = "login.html";
    throw new Error("Please log in.");
  }
  const text = await res.text();
  if (!res.ok) throw new Error(res.headers.get("content-type")?.startsWith("text/plain") ? text : "Something went wrong (" + res.status + ").");
  return text ? JSON.parse(text) : null;
}

// Make an element. Text is always added safely.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
const button = (text, onclick) => el("button", { type: "button", className: "btn btn-sm btn-outline-dark me-2", textContent: text, onclick: () => run(onclick) });
const link = (text, href) => el("a", { href, className: "me-3" }, text);
const row = (...children) => el("div", { className: "border-bottom py-2" }, ...children);
const money = n => "৳" + Number(n).toFixed(2);
const content = document.getElementById("content");
const run = async work => { try { await work(); } catch (e) { alert(e.message); } };

const getCart = () => JSON.parse(localStorage.getItem("cart") || "[]");
function addToCart(item) {
  const cart = getCart();
  if (!cart.some(c => c.issueId === item.issueId)) cart.push(item);
  localStorage.setItem("cart", JSON.stringify(cart));
  alert("Added to cart.");
}

// Show Log out and Admin links when logged in.
fetch("/api/auth/me").then(async res => {
  if (!res.ok) return;
  const me = await res.json();
  const menu = document.querySelector("nav .d-flex");
  menu.querySelector('[href="login.html"]').remove();
  if (me.role === "Admin") menu.append(link("Admin", "admin.html"));
  menu.append(button("Log out", async () => { await api("/auth/logout", "POST"); location.href = "index.html"; }));
});
