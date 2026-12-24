run(async () => {
  const items = await api("/library");
  content.replaceChildren(...items.map(i => row(`${i.magazine}: ${i.title} `,
    link("Read", `/api/library/${i.id}/file`), link("Download", `/api/library/${i.id}/file?download=true`))));
  if (!items.length) content.textContent = "You have no magazines yet.";
});
