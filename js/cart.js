function show() {
  const cart = getCart();
  if (!cart.length)
    return content.replaceChildren(
      el("p", { className: "text-muted" }, "Your cart is empty."),
      el("a", { className: "btn btn-brand", href: "index.html" }, "Browse magazines"));

  const total = cart.reduce((sum, c) => sum + c.price, 0);
  content.replaceChildren(
    el("div", { className: "table-responsive" },
      el("table", { className: "table align-middle" },
        el("thead", {}, el("tr", {},
          el("th", {}, "Item"), el("th", {}, "Price"), el("th", {}, ""))),
        el("tbody", {}, ...cart.map((c, index) => el("tr", {},
          el("td", {}, c.name),
          el("td", {}, money(c.price)),
          el("td", { className: "text-end" },
            el("button", {
              type: "button", className: "btn btn-sm btn-outline-danger", textContent: "Remove",
              onclick: () => { const next = getCart(); next.splice(index, 1); saveCart(next); show(); }
            }))))))),
    el("div", { className: "d-flex flex-wrap align-items-center gap-3 my-3" },
      el("h2", { className: "h4 mb-0 text-grad" }, "Total: " + money(total)),
      el("button", {
        type: "button", className: "btn btn-brand btn-lg", textContent: "Pay now",
        onclick: () => run(async () => {
          const order = await api("/orders", "POST", { items: cart.map(c => ({ issueId: c.issueId })), subscribe: false });
          saveCart([]);
          const pay = await api(`/orders/${order.id}/pay`, "POST");
          if (pay?.url) location.href = pay.url;
          else toast("Payment could not be started. Please try again from your orders page.", "danger");
        })
      })));
}
show();
window.addEventListener("cartchanged", show);
