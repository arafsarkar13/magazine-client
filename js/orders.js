run(async () => {
  const orders = await api("/orders");
  content.replaceChildren(...orders.map(o => row(`Order ${o.id}, ${new Date(o.createdAt + "Z").toLocaleDateString()}, ${money(o.total)}, ${o.status} `,
    o.status === "Paid" ? "" : button("Pay now", async () => {
      const pay = await api(`/orders/${o.id}/pay`, "POST");
      if (pay?.url) location.href = pay.url;
      else alert("Payment could not be started. Please try again.");
    }))));
  if (!orders.length) content.textContent = "No orders yet.";
});
