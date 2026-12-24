const badgeClass = { Paid: "text-bg-success", Pending: "text-bg-warning" };

run(async () => {
  content.textContent = "Loading…";
  const orders = await api("/orders");
  if (!orders.length)
    return content.replaceChildren(el("p", { className: "text-muted" }, "No orders yet."));

  content.replaceChildren(el("div", { className: "table-responsive" },
    el("table", { className: "table align-middle" },
      el("thead", {}, el("tr", {},
        el("th", {}, "Order"), el("th", {}, "Date"), el("th", {}, "Total"), el("th", {}, "Status"), el("th", {}, ""))),
      el("tbody", {}, ...orders.map(o => el("tr", {},
        el("td", {}, `#${o.id}`),
        el("td", {}, new Date(o.createdAt + "Z").toLocaleDateString()),
        el("td", {}, money(o.total)),
        el("td", {}, el("span", { className: `badge ${badgeClass[o.status] ?? "text-bg-secondary"}` }, o.status)),
        el("td", { className: "text-end" },
          o.status === "Paid" ? "" : el("button", {
            type: "button", className: "btn btn-sm btn-brand", textContent: "Pay now",
            onclick: () => run(async () => {
              const pay = await api(`/orders/${o.id}/pay`, "POST");
              if (pay?.url) location.href = pay.url;
              else toast("Payment could not be started. Please try again.", "danger");
            })
          }))))))));
});
