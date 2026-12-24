const id = Number(new URLSearchParams(location.search).get("id"));
run(async () => {
  const [{ magazine: m, issues, reviews }, info, access] = await Promise.all([
    api("/magazines/" + id), api("/magazines/info"), api("/library/access", "GET", null, true)
  ]);
  const owned = new Set(access?.ownedIssueIds ?? []);
  const subscribed = !!access?.subscribedUntil;
  const average = reviews.length ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : "none yet";
  content.append(el("h2", {}, m.title), el("p", {}, `${m.publisher}. Rating: ${average}`), el("p", {}, m.description),
    subscribed ? el("p", { className: "text-success" }, `All-access subscription active until ${new Date(access.subscribedUntil).toLocaleDateString()}.`) :
      link(`Subscribe for ${money(info.subscriptionPrice)}`, "subscribe.html"),
    el("h4", { className: "mt-4" }, "Issues"));
  for (const i of issues) {
    const actions = owned.has(i.id)
      ? [link("Read", `/api/library/${i.id}/file`), link("Download", `/api/library/${i.id}/file?download=true`)]
      : subscribed
        ? [link("Read now", `/api/library/${i.id}/file`)]
        : [i.hasSample ? link("Sample pages", `/api/magazines/issues/${i.id}/sample`) : "",
           button("Add to cart", () => addToCart({ issueId: i.id, name: `${m.title}: ${i.title}`, price: i.price }))];
    content.append(row(
      el("img", { src: `/api/magazines/issues/${i.id}/cover`, alt: `${m.title}: ${i.title}`, width: 80, className: "me-3", onerror: e => e.target.remove() }),
      el("span", { className: "me-3" }, `${i.title}, ${money(i.price)}`),
      ...actions));
  }
  const rating = el("select", { className: "form-select my-2", "aria-label": "Your rating" }, ...[5, 4, 3, 2, 1].map(n => new Option(n + " out of 5", n)));
  const comment = el("textarea", { className: "form-control mb-2", placeholder: "Your review" });
  content.append(el("h4", { className: "mt-4" }, "Reviews"), ...reviews.map(r => row(`${r.name} (${r.rating}/5): ${r.comment}`)), rating, comment,
    button("Save review", async () => { await api("/reviews", "POST", { magazineId: id, rating: Number(rating.value), comment: comment.value }); location.reload(); }));
});
