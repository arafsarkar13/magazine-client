run(async () => {
  const orders = await api("/orders");
  content.replaceChildren(...orders.map(o => row(`Order ${o.id}, ${new Date(o.createdAt + "Z").toLocaleDateString()}, ${money(o.total)}, ${o.status} `,
    o.status === "Paid" ? "" : button("Pay (demo)", async () => { await api(`/orders/${o.id}/pay`, "POST"); location.reload(); }))));
  if (!orders.length) content.textContent = "No orders yet.";
});
