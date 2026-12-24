const params = new URLSearchParams(location.search);
const status = params.get("status");
const messages = {
  success: ["Payment successful", "alert-success", "Your order is paid. Enjoy your magazines!"],
  failed: ["Payment failed", "alert-danger", "The payment did not go through. You can try again from your orders page."],
  cancelled: ["Payment cancelled", "alert-warning", "You cancelled the payment. Your order is still pending."],
};
const [title, cls, text] = messages[status] ?? ["Unknown payment status", "alert-secondary", "We could not confirm this payment. Check your orders page."];
content.append(
  el("div", { className: `alert ${cls}` }, el("h2", { className: "h4" }, title), el("p", { className: "mb-0" }, text)),
  params.get("order") ? el("p", {}, `Order #${params.get("order")}`) : "",
  el("p", { className: "d-flex flex-wrap gap-2" },
    el("a", { className: "btn btn-brand", href: "library.html" }, "Go to my library"),
    el("a", { className: "btn btn-outline-dark", href: "orders.html" }, "View orders"),
    el("a", { className: "btn btn-outline-dark", href: "index.html" }, "Continue browsing")));
