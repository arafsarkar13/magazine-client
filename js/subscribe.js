run(async () => {
  content.textContent = "Loading…";
  const [{ subscriptionPrice }, access] = await Promise.all([
    api("/magazines/info"), api("/library/access", "GET", null, true)
  ]);

  if (access?.subscribedUntil)
    return content.replaceChildren(el("div", { className: "alert alert-success" },
      `Your subscription is active until ${new Date(access.subscribedUntil).toLocaleDateString()}. Enjoy reading!`));

  content.replaceChildren(el("div", { className: "row justify-content-center" },
    el("div", { className: "col-12 col-md-7" },
      el("div", { className: "card p-4" },
        el("h2", { className: "h3" }, "Read everything for one year"),
        el("ul", { className: "mb-3" },
          el("li", {}, "Every issue of every magazine"),
          el("li", {}, "New releases included automatically"),
          el("li", {}, "Read online in your browser anytime")),
        el("p", { className: "h3 text-grad fw-bold" }, money(subscriptionPrice) + " / year"),
        el("button", {
          type: "button", className: "btn btn-brand btn-lg w-100", textContent: "Subscribe now",
          onclick: () => run(async () => {
            const order = await api("/orders", "POST", { items: [], subscribe: true });
            const pay = await api(`/orders/${order.id}/pay`, "POST");
            if (pay?.url) location.href = pay.url;
            else toast("Payment could not be started. Please try again.", "danger");
          })
        }),
        el("p", { className: "form-text mt-2" }, "Secure checkout by SSLCommerz. Sandbox mode while we test.")))));
});
