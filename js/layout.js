// Builds the shared header and footer on every page.

const currentPage = location.pathname.split("/").pop() || "index.html";
const navLink = (href, text) => {
  const a = el("a", { className: "nav-link" + (currentPage === href ? " active" : ""), href }, text);
  return el("li", { className: "nav-item" }, a);
};

function updateCartCount() {
  const badge = document.getElementById("cart-count");
  if (!badge) return;
  const n = getCart().length;
  badge.textContent = n;
  badge.hidden = n === 0;
}

function buildHeader() {
  const header = document.getElementById("site-header");
  if (!header) return;

  const cartLink = el("li", { className: "nav-item" },
    el("a", { className: "nav-link", href: "cart.html" }, "Cart ",
      el("span", { className: "cart-badge", id: "cart-count", hidden: true })));

  const account = el("li", { className: "nav-item dropdown" });
  const accountToggle = el("a", {
    className: "nav-link dropdown-toggle", href: "#", role: "button",
    "data-bs-toggle": "dropdown", "aria-expanded": "false", textContent: "Account"
  });
  const accountMenu = el("ul", { className: "dropdown-menu dropdown-menu-end" });
  account.append(accountToggle, accountMenu);

  const right = el("ul", { className: "navbar-nav" },
    cartLink, navLink("library.html", "Library"), navLink("orders.html", "Orders"), account);

  header.append(el("nav", { className: "navbar navbar-expand-lg site-header sticky-top", "aria-label": "Main" },
    el("div", { className: "container" },
      el("a", { className: "navbar-brand", href: "index.html" }, "Digital Magazine Store"),
      el("button", {
        className: "navbar-toggler", type: "button", "data-bs-toggle": "collapse",
        "data-bs-target": "#mainnav", "aria-controls": "mainnav", "aria-expanded": "false", "aria-label": "Toggle navigation"
      }, el("span", { className: "navbar-toggler-icon" })),
      el("div", { className: "collapse navbar-collapse", id: "mainnav" },
        el("ul", { className: "navbar-nav me-auto" },
          navLink("index.html", "Home"),
          el("li", { className: "nav-item" }, el("a", { className: "nav-link", href: "subscribe.html" }, "Subscribe")),
          navLink("about.html", "About"),
          navLink("contact.html", "Contact")),
        right))));

  // Account menu depends on who is logged in.
  fetch("/api/auth/me").then(async res => {
    if (!res.ok) {
      accountMenu.append(
        el("li", {}, el("a", { className: "dropdown-item", href: "login.html" }, "Log in")),
        el("li", {}, el("a", { className: "dropdown-item", href: "register.html" }, "Create account")));
      return;
    }
    const me = await res.json();
    accountToggle.textContent = me.name;
    if (me.role === "Admin") accountMenu.append(el("li", {}, el("a", { className: "dropdown-item", href: "admin.html" }, "Admin panel")));
    accountMenu.append(
      el("li", {}, el("a", { className: "dropdown-item", href: "library.html" }, "My library")),
      el("li", {}, el("a", { className: "dropdown-item", href: "orders.html" }, "Orders")),
      el("li", { className: "dropdown-divider" }),
      el("li", {}, el("button", {
        className: "dropdown-item", type: "button", textContent: "Log out",
        onclick: async () => { await api("/auth/logout", "POST"); location.href = "index.html"; }
      })));
  }).catch(() => {});
}

function buildFooter() {
  const footer = document.getElementById("site-footer");
  if (!footer) return;
  const item = (href, text) => el("li", { className: "nav-item" }, el("a", { className: "nav-link px-0", href }, text));
  footer.append(el("div", { className: "container" },
    el("div", { className: "row g-4" },
      el("div", { className: "col-12 col-md-5" },
        el("h5", {}, "Digital Magazine Store"),
        el("p", { className: "small" }, "Read and collect digital magazine issues. Buy single issues or unlock everything with an all-access subscription.")),
      el("div", { className: "col-6 col-md-3" },
        el("h6", {}, "Store"),
        el("ul", { className: "nav flex-column" },
          item("index.html", "Home"), item("subscribe.html", "Subscribe"), item("cart.html", "Cart"), item("library.html", "Library"))),
      el("div", { className: "col-6 col-md-4" },
        el("h6", {}, "Company"),
        el("ul", { className: "nav flex-column" },
          item("about.html", "About"), item("contact.html", "Contact"), item("privacy.html", "Privacy"), item("terms.html", "Terms")))),
    el("hr", { className: "border-secondary my-3" }),
    el("p", { className: "small mb-0" }, `© ${new Date().getFullYear()} Digital Magazine Store`)));
}

buildHeader();
buildFooter();
updateCartCount();
window.addEventListener("cartchanged", updateCartCount);
window.addEventListener("storage", updateCartCount);
