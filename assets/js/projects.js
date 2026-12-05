document.addEventListener("DOMContentLoaded", async () => {
  const lists = document.querySelectorAll("[data-related]");
  const rm = window.ResearchmapData;
  try {
    const records = await rm.load();
    const byId = new Map(records.filter(record => record.id).map(record => [record.id, record]));
    for (const list of lists) {
      const related = list.dataset.related.split(/\s+/).map(id => byId.get(id)).filter(Boolean);
      const ordered = rm.sortNewest(related).sort((a, b) =>
        Number(b.merge.referee === true) - Number(a.merge.referee === true));
      for (const record of ordered) {
        const render = record.type === "presentations"
          ? window.AchievementItems.presentationItem : window.AchievementItems.paperItem;
        list.append(render(record.merge));
      }
    }
  } catch (error) {
    for (const list of lists) list.textContent = error.message;
  }
});
