const params = new URLSearchParams(location.search);
const status = params.get("status");
const messages = {
  success: ["Payment successful", "text-success", "Your order is paid. Enjoy your magazines!"],
  failed: ["Payment failed", "text-danger", "The payment did not go through. You can try again from your orders page."],
  cancelled: ["Payment cancelled", "text-warning", "You cancelled the payment. Your order is still pending."],
};
const [title, cls, text] = messages[status] ?? ["Unknown payment status", "text-secondary", "We could not confirm this payment. Check your orders page."];
content.append(
  el("h2", { className: cls }, title),
  el("p", {}, text),
  params.get("order") ? el("p", {}, `Order #${params.get("order")}`) : "",
  link("Go to my library", "library.html"),
  link("View orders", "orders.html"),
  link("Continue browsing", "index.html"));
