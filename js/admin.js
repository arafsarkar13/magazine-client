// Ask for each value with a simple prompt. Returns null if cancelled.
function ask(keys, old = {}) {
  const result = {};
  for (const key of keys) {
    const value = prompt(key, old[key] ?? "");
    if (value === null) return null;
    result[key] = value;
    if (/Id$|Price$|price$/.test(key)) result[key] = Number(value);
  }
  return result;
}
async function save(url, method, keys, old) {
  const data = keys ? ask(keys, old) : null;
  if (keys && !data) return;
  await api("/admin/" + url, method, data);
  await show();
}
function section(title, url, keys, items, extra = () => []) {
  content.append(el("h4", { className: "mt-4" }, title), button("Add", () => save(url, "POST", keys ?? ["name", "email", "password", "role"])),
    ...items.map(x => row(`#${x.id} ${x.name ?? x.title} ${x.email ?? ""} ${x.role ?? ""} `,
      button("Edit", () => save(`${url}/${x.id}`, "PUT", keys ?? ["name", "role"], x)),
      button("Delete", () => confirm("Delete this?") && save(`${url}/${x.id}`, "DELETE")),
      ...extra(x))));
}
function upload(id, kind) {
  const input = el("input", { type: "file" });
  input.onchange = () => run(async () => {
    const form = new FormData();
    form.append("file", input.files[0]);
    await api(`/admin/issues/${id}/file/${kind}`, "PUT", form);
    alert("Uploaded.");
  });
  return el("label", { className: "d-block small" }, kind + ": ", input);
}
async function show() {
  const users = await api("/admin/users");
  const categories = await api("/magazines/categories");
  const magazines = await api("/magazines");
  const details = await Promise.all(magazines.map(m => api("/magazines/" + m.id)));
  const report = await api("/admin/reports/sales");
  content.replaceChildren();
  section("Categories", "categories", ["name"], categories);
  section("Magazines", "magazines", ["title", "publisher", "description", "subscriptionPrice", "categoryId"], details.map(d => d.magazine));
  section("Issues (date as YYYY-MM-DD)", "issues", ["magazineId", "title", "price", "publishedOn"],
    details.flatMap(d => d.issues.map(i => ({ ...i, magazineId: d.magazine.id, publishedOn: i.publishedOn.slice(0, 10) }))),
    i => ["cover", "sample", "full"].map(kind => upload(i.id, kind)));
  section("Users", "users", null, users);
  for (const [title, rows] of [["Sales by month", report.byMonth], ["Sales by magazine", report.byMagazine]])
    content.append(el("h4", { className: "mt-4" }, title), ...rows.map(r => row(`${r.name}: ${money(r.total)}`)));
}
run(show);
