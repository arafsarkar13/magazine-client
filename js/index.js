const latest = document.getElementById("latest");
const magazines = document.getElementById("magazines");
const search = document.getElementById("search");
const select = document.getElementById("category");
const offer = document.getElementById("subscription-offer");
const pagerBox = document.getElementById("pager");

function issueCard(i) {
  return el("div", { className: "col-6 col-md-3" },
    el("div", { className: "mag-card" },
      el("a", { href: "magazine.html?id=" + i.magazineId },
        el("img", {
          className: "cover mb-2", alt: `${i.magazine}: ${i.title}`,
          src: `/api/magazines/issues/${i.id}/cover`,
          onerror: e => e.target.classList.add("d-none")
        })),
      el("div", { className: "small text-muted" }, i.magazine),
      el("div", {}, el("a", { href: "magazine.html?id=" + i.magazineId }, i.title)),
      el("div", { className: "fw-semibold" }, money(i.price))));
}

function magazineCard(m) {
  return el("div", { className: "col-6 col-md-3" },
    el("div", { className: "mag-card" },
      m.coverIssueId ? el("img", {
        className: "cover mb-2", alt: m.title, src: `/api/magazines/issues/${m.coverIssueId}/cover`,
        onerror: e => e.target.remove()
      }) : "",
      el("div", { className: "fw-semibold" }, el("a", { href: "magazine.html?id=" + m.id }, m.title)),
      el("div", { className: "small text-muted" }, m.publisher)));
}

async function loadLatest() {
  const items = await api("/magazines/issues/latest");
  latest.replaceChildren(...items.map(issueCard));
  if (!items.length) latest.textContent = "No issues yet.";
}

let page = 1;

async function loadMagazines() {
  magazines.textContent = "Loading…";
  const result = await api(`/magazines?search=${encodeURIComponent(search.value)}&page=${page}` + (select.value && `&category=${select.value}`));
  magazines.replaceChildren(...result.items.map(magazineCard));
  if (!result.items.length) magazines.textContent = "No magazines found. Try another search.";
  pagerBox.replaceChildren(pager(result.page, result.pageCount, p => { page = p; run(loadMagazines); }));
}

search.oninput = select.onchange = () => { page = 1; run(loadMagazines); };

run(async () => {
  const info = await api("/magazines/info");
  offer.append(el("div", { className: "mag-card d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-2" },
    el("div", {},
      el("h2", { className: "h4 mb-1" }, "All-access subscription"),
      el("p", { className: "mb-0 text-muted" }, "Read every issue of every magazine, including new releases, for one year.")),
    el("div", { className: "d-flex align-items-center gap-3" },
      el("span", { className: "h5 mb-0 text-grad fw-bold" }, money(info.subscriptionPrice) + " / year"),
      el("a", { className: "btn btn-brand", href: "subscribe.html" }, "Subscribe"))));

  select.append(new Option("All categories", ""));
  for (const c of await api("/magazines/categories"))
    select.append(new Option(c.name, c.id));
  select.value = "";

  await Promise.all([loadLatest(), loadMagazines()]);
});
