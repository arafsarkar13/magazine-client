const id = Number(new URLSearchParams(location.search).get("id"));
run(async () => {
  const { magazine: m, issues, reviews } = await api("/magazines/" + id);
  const average = reviews.length ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : "none yet";
  content.append(el("h2", {}, m.title), el("p", {}, `${m.publisher}. Rating: ${average}`), el("p", {}, m.description),
    button("Subscribe 1 year, " + money(m.subscriptionPrice), () => addToCart({ magazineId: id, name: m.title + " subscription", price: m.subscriptionPrice })),
    el("h4", { className: "mt-4" }, "Issues"));
  for (const i of issues) content.append(row(
    el("img", { src: `/api/magazines/issues/${i.id}/cover`, alt: "", width: 80, className: "me-3", onerror: e => e.target.remove() }),
    el("span", { className: "me-3" }, `${i.title}, ${money(i.price)}`),
    i.hasSample ? link("Sample pages", `/api/magazines/issues/${i.id}/sample`) : "",
    button("Add to cart", () => addToCart({ issueId: i.id, name: `${m.title}: ${i.title}`, price: i.price }))));
  const rating = el("select", { className: "form-select my-2" }, ...[5, 4, 3, 2, 1].map(n => new Option(n + " out of 5", n)));
  const comment = el("textarea", { className: "form-control mb-2", placeholder: "Your review" });
  content.append(el("h4", { className: "mt-4" }, "Reviews"), ...reviews.map(r => row(`${r.name} (${r.rating}/5): ${r.comment}`)), rating, comment,
    button("Save review", async () => { await api("/reviews", "POST", { magazineId: id, rating: Number(rating.value), comment: comment.value }); location.reload(); }));
});
