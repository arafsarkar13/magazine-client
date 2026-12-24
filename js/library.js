run(async () => {
  content.textContent = "Loading…";
  const items = await api("/library");
  if (!items.length)
    return content.replaceChildren(
      el("p", { className: "text-muted" }, "Your library is empty. Buy an issue or get an all-access subscription."),
      el("a", { className: "btn btn-brand me-2", href: "index.html" }, "Browse magazines"),
      el("a", { className: "btn btn-outline-dark", href: "subscribe.html" }, "Subscribe"));

  const rows = items.map(i => el("tr", {},
    el("td", {}, i.magazine),
    el("td", {}, i.title),
    el("td", { className: "text-end text-nowrap" },
      el("a", { className: "btn btn-sm btn-brand me-1", href: `/api/library/${i.id}/file` }, "Read"),
      i.downloadable ? el("a", { className: "btn btn-sm btn-outline-secondary", href: `/api/library/${i.id}/file?download=true` }, "Download") : "")));

  content.replaceChildren(el("div", { className: "table-responsive" },
    el("table", { className: "table align-middle" },
      el("thead", {}, el("tr", {}, el("th", {}, "Magazine"), el("th", {}, "Issue"), el("th", {}, ""))),
      el("tbody", {}, ...rows))));
});
