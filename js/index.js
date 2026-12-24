const search = el("input", { className: "form-control", placeholder: "Search by title or publisher" });
const select = el("select", { className: "form-select" }, new Option("All categories", ""));
const list = el("div", { className: "row g-4 mt-1" }, "Loading…");
content.append(el("div", { className: "d-flex gap-2" }, search, select), list);

async function load() {
  const items = await api(`/magazines?search=${encodeURIComponent(search.value)}` + (select.value && `&category=${select.value}`));
  list.replaceChildren(...items.map(m => el("div", { className: "col-6 col-md-3" },
    m.coverIssueId ? el("img", { className: "cover", alt: m.title, onerror: e => e.target.remove(), src: `/api/magazines/issues/${m.coverIssueId}/cover` }) : "",
    el("h5", {}, link(m.title, "magazine.html?id=" + m.id)), m.publisher)));
  if (!items.length) list.textContent = "No magazines found.";
}
search.oninput = select.onchange = () => run(load);
run(async () => {
  for (const c of await api("/magazines/categories")) select.add(new Option(c.name, c.id));
  await load();
});
