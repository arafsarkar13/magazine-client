function show() {
  const cart = getCart();
  if (!cart.length) return content.replaceChildren("Your cart is empty.");
  content.replaceChildren(...cart.map((c, index) => row(`${c.name}, ${money(c.price)} `,
      button("Remove", () => { cart.splice(index, 1); localStorage.setItem("cart", JSON.stringify(cart)); show(); }))),
    el("h4", { className: "my-3" }, "Total: " + money(cart.reduce((sum, c) => sum + c.price, 0))),
    button("Pay now (demo)", async () => {
      const order = await api("/orders", "POST", { items: cart });
      if (!confirm(`Simulate a payment of ${money(order.total)}?`)) return;
      await api(`/orders/${order.id}/pay`, "POST");
      localStorage.removeItem("cart");
      location.href = "library.html";
    }));
}
show();
