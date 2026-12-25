// Admin panel: tables with modal forms. No prompts, no typing ids.

let state = { categories: [], magazines: [], issues: [], users: null, report: null };

const act = (text, fn, cls = "btn-sm btn-outline-dark") =>
  el("button", { type: "button", className: `btn ${cls} me-1`, textContent: text, onclick: () => run(fn) });

const th = (...cells) => el("tr", {}, ...cells.map(c => el("th", {}, c)));
const td = (...cells) => el("tr", {}, ...cells.map(c => el("td", {}, c)));
const table = (...rows) => el("div", { className: "table-responsive" },
  el("table", { className: "table table-admin align-middle" }, ...rows));

// Generic modal form. fields: {key,label,type,options(),number,required,value}
function formModal({ title, fields, values = {}, submitLabel = "Save", onSubmit }) {
  return new Promise(resolve => {
    const inputs = fields.map(f => {
      let input;
      if (f.type === "select")
        input = el("select", { className: "form-select", name: f.key, id: `fld-${f.key}`, required: f.required !== false },
          ...f.options().map(o => new Option(o.label, o.value)));
      else if (f.type === "textarea")
        input = el("textarea", { className: "form-control", name: f.key, id: `fld-${f.key}`, rows: 3, required: f.required === true });
      else
        input = el("input", {
          className: "form-control", name: f.key, id: `fld-${f.key}`, required: f.required !== false,
          type: f.type || "text", min: f.min, step: f.step
        });
      if (values[f.key] !== undefined && values[f.key] !== null) input.value = values[f.key];
      return el("div", { className: "mb-3" },
        el("label", { className: "form-label", for: `fld-${f.key}`, textContent: f.label }), input);
    });
    const form = el("form", {}, ...inputs);
    const formId = `form-${Date.now()}`;
    form.id = formId;
    const submitBtn = el("button", { type: "submit", className: "btn btn-brand", textContent: submitLabel });
    submitBtn.setAttribute("form", formId);
    const modalEl = el("div", { className: "modal fade", tabindex: "-1" },
      el("div", { className: "modal-dialog" },
        el("div", { className: "modal-content" },
          el("div", { className: "modal-header" },
            el("h5", { className: "modal-title", textContent: title }),
            el("button", { type: "button", className: "btn-close", "data-bs-dismiss": "modal", "aria-label": "Close" })),
          el("div", { className: "modal-body" }, form),
          el("div", { className: "modal-footer" },
            el("button", { type: "button", className: "btn btn-outline-secondary", "data-bs-dismiss": "modal", textContent: "Cancel" }),
            submitBtn))));
    document.body.append(modalEl);
    const modal = new bootstrap.Modal(modalEl);
    form.onsubmit = async e => {
      e.preventDefault();
      const data = {};
      new FormData(form).forEach((v, k) => data[k] = v);
      for (const f of fields) if (f.number && data[f.key] !== "") data[f.key] = Number(data[f.key]);
      await onSubmit(data);
      modal.hide();
      resolve(true);
    };
    modalEl.addEventListener("hidden.bs.modal", () => { modalEl.remove(); resolve(false); });
    modal.show();
  });
}

function sectionCard(title, addLabel, onAdd, ...children) {
  return el("div", { className: "card p-3 mb-4" },
    el("div", { className: "d-flex justify-content-between align-items-center mb-2" },
      el("h2", { className: "h5 mb-0" }, title),
      addLabel ? el("button", { type: "button", className: "btn btn-sm btn-brand", textContent: addLabel, onclick: () => run(onAdd) }) : ""),
    ...children);
}

const catName = id => state.categories.find(c => c.id === id)?.name ?? `#${id}`;
const magName = id => state.magazines.find(m => m.id === id)?.title ?? `#${id}`;

// ---------- Categories ----------
function renderCategories() {
  return sectionCard("Categories", "Add category", async () => {
    await formModal({
      title: "Add category", submitLabel: "Add",
      fields: [{ key: "name", label: "Name", type: "text" }],
      onSubmit: d => api("/admin/categories", "POST", { name: d.name })
    });
    await load(); render();
  }, table(
    el("thead", {}, th("Name", "")),
    el("tbody", {}, ...state.categories.map(c => td(c.name,
      el("span", {},
        act("Edit", async () => {
          await formModal({
            title: "Edit category", values: { name: c.name },
            fields: [{ key: "name", label: "Name", type: "text" }],
            onSubmit: d => api(`/admin/categories/${c.id}`, "PUT", { name: d.name })
          });
          await load(); render();
        }),
        act("Delete", async () => {
          if (await confirmDialog(`Delete category "${c.name}"?`)) { await api(`/admin/categories/${c.id}`, "DELETE"); await load(); render(); }
        }, "btn-sm btn-outline-danger")))))));
}

// ---------- Magazines ----------
const magazineFields = () => [
  { key: "title", label: "Title", type: "text" },
  { key: "publisher", label: "Publisher", type: "text" },
  { key: "description", label: "Description", type: "textarea", required: false },
  { key: "categoryId", label: "Category", type: "select", options: () => state.categories.map(c => ({ value: c.id, label: c.name })) }
];

function renderMagazines() {
  return sectionCard("Magazines", "Add magazine", async () => {
    await formModal({
      title: "Add magazine", submitLabel: "Add",
      fields: magazineFields(),
      onSubmit: d => api("/admin/magazines", "POST", { title: d.title, publisher: d.publisher, description: d.description, categoryId: Number(d.categoryId) })
    });
    await load(); render();
  }, table(
    el("thead", {}, th("Title", "Publisher", "Category", "Issues", "")),
    el("tbody", {}, ...state.magazines.map(m => {
      const det = state.issues.filter(i => i.magazineId === m.id);
      return td(m.title, m.publisher, catName(m.categoryId), det.length,
        el("span", {},
          act("Edit", async () => {
            await formModal({
              title: "Edit magazine", values: { ...m, categoryId: m.categoryId }, fields: magazineFields(),
              onSubmit: d => api(`/admin/magazines/${m.id}`, "PUT", { title: d.title, publisher: d.publisher, description: d.description, categoryId: Number(d.categoryId) })
            });
            await load(); render();
          }),
          act("Delete", async () => {
            if (await confirmDialog(`Delete magazine "${m.title}"?`)) { await api(`/admin/magazines/${m.id}`, "DELETE"); await load(); render(); }
          }, "btn-sm btn-outline-danger")));
    }))));
}

// ---------- Issues ----------
function uploadCell(issueId) {
  return el("span", { className: "d-inline-flex flex-column gap-1" },
    ...["cover", "sample", "full"].map(kind => {
      const status = el("small", { className: "text-muted", textContent: "" });
      const input = el("input", {
        type: "file", accept: kind === "cover" ? "image/*" : "application/pdf",
        className: "form-control form-control-sm", style: "max-width: 11rem",
        "aria-label": `${kind} file for issue ${issueId}`,
        onchange: () => run(async () => {
          if (!input.files[0]) return;
          status.textContent = "Uploading…";
          const form = new FormData();
          form.append("file", input.files[0]);
          try {
            await api(`/admin/issues/${issueId}/file/${kind}`, "PUT", form);
            status.textContent = "Uploaded.";
            status.className = "text-success small";
          } catch (e) { status.textContent = e.message; status.className = "text-danger small"; }
        })
      });
      return el("label", { className: "small d-block" }, `${kind}: `, input, status);
    }));
}

const issueFields = () => [
  { key: "magazineId", label: "Magazine", type: "select", options: () => state.magazines.map(m => ({ value: m.id, label: m.title })) },
  { key: "title", label: "Title", type: "text" },
  { key: "price", label: "Price (BDT)", type: "number", number: true, min: 0, step: 0.01 },
  { key: "publishedOn", label: "Published on", type: "date" }
];

function renderIssues() {
  return sectionCard("Issues", "Add issue", async () => {
    await formModal({
      title: "Add issue", submitLabel: "Add",
      fields: issueFields(),
      onSubmit: d => api("/admin/issues", "POST", { magazineId: Number(d.magazineId), title: d.title, price: Number(d.price), publishedOn: d.publishedOn })
    });
    await load(); render();
  }, table(
    el("thead", {}, th("Magazine", "Title", "Price", "Published", "Files (cover / sample / full)", "")),
    el("tbody", {}, ...state.issues.map(i => td(
      magName(i.magazineId), i.title, money(i.price),
      new Date(i.publishedOn + "Z").toLocaleDateString(),
      uploadCell(i.id),
      el("span", {},
        act("Edit", async () => {
          await formModal({
            title: "Edit issue",
            values: { ...i, magazineId: i.magazineId, publishedOn: i.publishedOn.slice(0, 10) },
            fields: issueFields(),
            onSubmit: d => api(`/admin/issues/${i.id}`, "PUT", { magazineId: Number(d.magazineId), title: d.title, price: Number(d.price), publishedOn: d.publishedOn })
          });
          await load(); render();
        }),
        act("Delete", async () => {
          if (await confirmDialog(`Delete issue "${i.title}"?`)) { await api(`/admin/issues/${i.id}`, "DELETE"); await load(); render(); }
        }, "btn-sm btn-outline-danger")))))));
}

// ---------- Users ----------
const roleOptions = () => [{ value: "Customer", label: "Customer" }, { value: "Admin", label: "Admin" }];

function renderUsers() {
  return sectionCard("Users", "Add user", async () => {
    await formModal({
      title: "Add user", submitLabel: "Add",
      fields: [
        { key: "name", label: "Name", type: "text" },
        { key: "email", label: "Email", type: "email" },
        { key: "password", label: "Password", type: "password" },
        { key: "role", label: "Role", type: "select", options: roleOptions }
      ],
      onSubmit: d => api("/admin/users", "POST", d)
    });
    await load(); render();
  }, table(
    el("thead", {}, th("Name", "Email", "Role", "")),
    el("tbody", {}, ...state.users.items.map(u => td(u.name, u.email, u.role,
      el("span", {},
        act("Edit", async () => {
          await formModal({
            title: "Edit user", values: { name: u.name, role: u.role },
            fields: [
              { key: "name", label: "Name", type: "text" },
              { key: "role", label: "Role", type: "select", options: roleOptions }
            ],
            onSubmit: d => api(`/admin/users/${u.id}`, "PUT", { name: d.name, role: d.role })
          });
          await load(); render();
        }),
        act("Delete", async () => {
          if (await confirmDialog(`Delete user "${u.name}"?`)) { await api(`/admin/users/${u.id}`, "DELETE"); await load(); render(); }
        }, "btn-sm btn-outline-danger")))))),
    pager(state.users.page, state.users.pageCount, p => run(async () => {
      state.users = await api(`/admin/users?page=${p}`);
      render();
    })));
}

// ---------- Reports ----------
function renderReports() {
  const r = state.report;
  const reportTable = rows => table(
    el("thead", {}, th("Name", "Total")),
    el("tbody", {}, ...rows.map(x => td(x.name ?? "—", money(x.total)))));
  return el("div", { className: "row g-4" },
    el("div", { className: "col-12 col-md-6" }, sectionCard("Sales by month", null, null, reportTable(r.byMonth))),
    el("div", { className: "col-12 col-md-6" }, sectionCard("Sales by magazine", null, null, reportTable(r.byMagazine))));
}

function render() {
  content.replaceChildren(renderCategories(), renderMagazines(), renderIssues(), renderUsers(), renderReports());
}

async function load() {
  const [categories, magazinesResult, users, report] = await Promise.all([
    api("/admin/categories"), api("/magazines?pageSize=200"), api("/admin/users"), api("/admin/reports/sales")
  ]);
  const magazines = magazinesResult.items;
  const details = await Promise.all(magazines.map(m => api("/magazines/" + m.id)));
  state = {
    categories, magazines, users, report,
    issues: details.flatMap(d => d.issues.map(i => ({ ...i, magazineId: d.magazine.id })))
  };
}

run(async () => {
  content.textContent = "Loading…";
  try {
    await load();
    render();
  } catch (e) {
    content.replaceChildren(el("p", { className: "text-danger", textContent: e.message }));
  }
});
