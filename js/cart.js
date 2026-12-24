function show() {
  const cart = getCart();
  if (!cart.length) return content.replaceChildren("Your cart is empty.");
  content.replaceChildren(...cart.map((c, index) => row(`${c.name}, ${money(c.price)} `,
      button("Remove", () => { cart.splice(index, 1); localStorage.setItem("cart", JSON.stringify(cart)); show(); }))),
    el("h4", { className: "my-3" }, "Total: " + money(cart.reduce((sum, c) => sum + c.price, 0))),
    button("Pay now", async () => {
      const order = await api("/orders", "POST", { items: cart.map(c => ({ issueId: c.issueId })), subscribe: false });
      const pay = await api(`/orders/${order.id}/pay`, "POST");
      if (pay?.url) location.href = pay.url;
      else content.append(el("p", { className: "text-danger" }, "Payment could not be started. Please try again."));
    }));
}
show();
