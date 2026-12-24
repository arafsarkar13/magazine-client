run(async () => {
  const { subscriptionPrice } = await api("/magazines/info");
  const access = await api("/library/access", "GET", null, true);
  if (access?.subscribedUntil)
    return content.append(el("p", { className: "text-success" },
      `Your subscription is active until ${new Date(access.subscribedUntil).toLocaleDateString()}.`));
  content.append(
    el("p", {}, "Read every issue of every magazine, including new releases, for one year."),
    el("p", { className: "h4" }, `Price: ${money(subscriptionPrice)} / year`),
    button("Subscribe now", async () => {
      const order = await api("/orders", "POST", { items: [], subscribe: true });
      const pay = await api(`/orders/${order.id}/pay`, "POST");
      if (pay?.url) location.href = pay.url;
      else content.append(el("p", { className: "text-danger" }, "Payment could not be started. Please try again."));
    }));
});
