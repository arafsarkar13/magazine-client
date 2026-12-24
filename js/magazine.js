const id = Number(new URLSearchParams(location.search).get("id"));
const stars = n => "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n));

run(async () => {
  const [{ magazine: m, issues, reviews }, info, access] = await Promise.all([
    api("/magazines/" + id), api("/magazines/info"), api("/library/access", "GET", null, true)
  ]);
  const owned = new Set(access?.ownedIssueIds ?? []);
  const subscribed = !!access?.subscribedUntil;
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const coverIssue = issues[0];

  content.append(
    el("nav", { className: "mb-3", "aria-label": "breadcrumb" },
      el("ol", { className: "breadcrumb" },
        el("li", { className: "breadcrumb-item" }, el("a", { href: "index.html" }, "Home")),
        el("li", { className: "breadcrumb-item active", "aria-current": "page" }, m.title))),
    el("div", { className: "row g-4" },
      el("div", { className: "col-12 col-md-4" },
        coverIssue ? el("img", {
          className: "cover img-fluid", alt: `${m.title}: ${coverIssue.title}`,
          src: `/api/magazines/issues/${coverIssue.id}/cover`, onerror: e => e.target.remove()
        }) : el("div", { className: "cover d-flex align-items-center justify-content-center text-muted" }, "No cover")),
      el("div", { className: "col-12 col-md-8" },
        el("h1", {}, m.title),
        el("p", { className: "text-muted" }, m.publisher),
        el("p", {}, el("span", { className: "stars", "aria-label": `${avg.toFixed(1)} out of 5` }, avg ? stars(avg) : ""),
          avg ? ` ${avg.toFixed(1)} (${reviews.length} review${reviews.length === 1 ? "" : "s"})` : "No reviews yet"),
        el("p", {}, m.description || "No description yet."),
        el("div", { className: "d-flex flex-wrap gap-2 my-3" },
          subscribed
            ? el("span", { className: "badge text-bg-success fs-6" }, `Subscribed until ${new Date(access.subscribedUntil).toLocaleDateString()}`)
            : el("a", { className: "btn btn-brand btn-lg", href: "subscribe.html" }, `Subscribe — ${money(info.subscriptionPrice)} / year`),
          issues.length ? el("span", { className: "align-self-center fw-semibold text-grad" }, `Issues from ${money(Math.min(...issues.map(i => i.price)))}`) : ""))));

  content.append(el("h2", { className: "section-title" }, "Issues"));
  if (!issues.length) content.append(el("p", { className: "text-muted" }, "No issues published yet."));
  for (const i of issues) {
    const actions = owned.has(i.id)
      ? [el("a", { className: "btn btn-sm btn-brand me-2", href: `/api/library/${i.id}/file` }, "Read"),
         el("a", { className: "btn btn-sm btn-outline-secondary", href: `/api/library/${i.id}/file?download=true` }, "Download")]
      : subscribed
        ? [el("a", { className: "btn btn-sm btn-brand", href: `/api/library/${i.id}/file` }, "Read now")]
        : [i.hasSample ? el("a", { className: "btn btn-sm btn-outline-secondary me-2", href: `/api/magazines/issues/${i.id}/sample` }, "Sample") : "",
           el("button", {
             type: "button", className: "btn btn-sm btn-outline-dark", textContent: "Buy",
             onclick: () => run(async () => { addToCart({ issueId: i.id, name: `${m.title}: ${i.title}`, price: i.price }); })
           })];
    content.append(el("div", { className: "mag-card d-flex align-items-center gap-3 mb-2" },
      el("img", { src: `/api/magazines/issues/${i.id}/cover`, alt: `${m.title}: ${i.title}`, className: "cover-issue", onerror: e => e.target.remove() }),
      el("div", { className: "flex-grow-1" },
        el("div", { className: "fw-semibold" }, i.title),
        el("div", { className: "small text-muted" }, el("span", { className: "fw-semibold text-grad" }, money(i.price)), ` · ${new Date(i.publishedOn + "Z").toLocaleDateString()}`)),
      el("div", { className: "d-flex flex-wrap" }, ...actions)));
  }

  const rating = el("select", { className: "form-select my-2", style: "max-width:12rem", "aria-label": "Your rating" },
    ...[5, 4, 3, 2, 1].map(n => new Option(n + " out of 5", n)));
  const comment = el("textarea", { className: "form-control mb-2", rows: 3, placeholder: "Share your thoughts (optional)", "aria-label": "Your review" });
  content.append(
    el("h2", { className: "section-title" }, "Reviews"),
    reviews.length ? reviews.map(r => el("div", { className: "border-bottom py-2" },
      el("div", {}, el("strong", {}, r.name), " ", el("span", { className: "stars" }, stars(r.rating)), ` (${r.rating}/5)`),
      el("div", {}, r.comment || "—"))) : el("p", { className: "text-muted" }, "No reviews yet. Be the first!"),
    el("div", { className: "card p-3 mt-3", style: "max-width: 32rem" },
      el("h3", { className: "h6" }, "Write a review"), rating, comment,
      el("button", {
        type: "button", className: "btn btn-brand", textContent: "Save review",
        onclick: () => run(async () => {
          await api("/reviews", "POST", { magazineId: id, rating: Number(rating.value), comment: comment.value });
          toast("Review saved.", "success"); location.reload();
        })
      })));
});
