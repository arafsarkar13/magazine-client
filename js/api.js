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
// data-*/aria-*/for are set as real attributes so Bootstrap and
// assistive tech can see them; everything else is a DOM property.
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith("data-") || key.startsWith("aria-") || key === "for")
      node.setAttribute(key, value);
    else node[key] = value;
  }
  node.append(...children);
  return node;
}
const button = (text, onclick, className = "btn btn-sm btn-outline-dark me-2") =>
  el("button", { type: "button", className, textContent: text, onclick: () => run(onclick) });
const link = (text, href, className = "me-3") => el("a", { href, className }, text);
const row = (...children) => el("div", { className: "border-bottom py-2" }, ...children);
const money = n => "৳" + Number(n).toFixed(2);
const content = document.getElementById("content");
const run = async work => { try { await work(); } catch (e) { toast(e.message, "danger"); } };

// Small toast instead of alert(). type: info | success | danger
function toast(message, type = "info") {
  let box = document.querySelector(".toast-container");
  if (!box) {
    box = el("div", { className: "toast-container position-fixed bottom-0 end-0 p-3" });
    document.body.append(box);
  }
  const close = el("button", { type: "button", className: "btn-close me-2 m-auto", "aria-label": "Close" });
  const t = el("div", { className: `toast align-items-center text-bg-${type}`, role: "status" },
    el("div", { className: "d-flex" }, el("div", { className: "toast-body", textContent: message }), close));
  box.append(t);
  const bsToast = new bootstrap.Toast(t, { delay: 4000 });
  close.onclick = () => bsToast.hide();
  t.addEventListener("hidden.bs.toast", () => t.remove());
  bsToast.show();
}

// Promise-based confirm dialog instead of confirm().
function confirmDialog(message, confirmText = "Delete", danger = true) {
  return new Promise(resolve => {
    const modalEl = el("div", { className: "modal fade", tabindex: "-1", "aria-hidden": "true" },
      el("div", { className: "modal-dialog modal-dialog-centered" },
        el("div", { className: "modal-content" },
          el("div", { className: "modal-body py-4" }, el("p", { textContent: message })),
          el("div", { className: "modal-footer" },
            el("button", { type: "button", className: "btn btn-outline-secondary", textContent: "Cancel", onclick: () => done(false) }),
            el("button", { type: "button", className: `btn ${danger ? "btn-danger" : "btn-primary"}`, textContent: confirmText, onclick: () => done(true) })))));
    document.body.append(modalEl);
    const modal = new bootstrap.Modal(modalEl);
    const done = ok => { modal.hide(); resolve(ok); };
    modalEl.addEventListener("hidden.bs.modal", () => { modalEl.remove(); resolve(false); });
    modal.show();
  });
}

const getCart = () => JSON.parse(localStorage.getItem("cart") || "[]");

// Prev/Next pager for paged API responses {items,total,page,pageSize,pageCount}.
function pager(page, pageCount, onPage) {
  if (pageCount <= 1) return "";
  return el("nav", { className: "d-flex align-items-center gap-2 my-3", "aria-label": "Pages" },
    el("button", {
      type: "button", className: "btn btn-sm btn-outline-dark", textContent: "Previous",
      disabled: page <= 1, onclick: () => onPage(page - 1)
    }),
    el("span", { className: "text-muted small" }, `Page ${page} of ${pageCount}`),
    el("button", {
      type: "button", className: "btn btn-sm btn-outline-dark", textContent: "Next",
      disabled: page >= pageCount, onclick: () => onPage(page + 1)
    }));
}
function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  window.dispatchEvent(new Event("cartchanged"));
}
function addToCart(item) {
  const cart = getCart();
  if (cart.some(c => c.issueId === item.issueId)) { toast("Already in your cart.", "info"); return; }
  cart.push(item);
  saveCart(cart);
  toast("Added to cart.", "success");
}
