document.addEventListener("DOMContentLoaded", async () => {
  const rm = window.ResearchmapData;
  const root = document.getElementById("publication-list");
  const { paperItem, presentationItem, simpleItem } = window.AchievementItems;
  document.title = rm.t("Publications — Naoki Yoshimaru", "研究業績 — Naoki Yoshimaru");

  function section(title, documents, renderer, qualifier = "") {
    if (!documents.length) return;
    const sectionElement = document.createElement("section");
    sectionElement.className = "achievement-section";
    const heading = document.createElement("h3");
    const headingTitle = document.createElement("span");
    headingTitle.textContent = title;
    heading.append(headingTitle);
    if (qualifier) {
      const headingQualifier = document.createElement("span");
      headingQualifier.className = "section-qualifier";
      headingQualifier.textContent = qualifier;
      heading.append(headingQualifier);
    }
    const list = document.createElement("ul");
    list.className = "achievement-list";
    documents.forEach((document) => list.append(renderer(document.merge)));
    sectionElement.append(heading, list);
    root.append(sectionElement);
  }

  try {
    const documents = await rm.load();
    root.replaceChildren();
    const papers = rm.sortNewest(rm.byType(documents, "published_papers"));
    const journals = papers.filter((item) => item.merge.published_paper_type === "scientific_journal");
    const internationalJournals = journals.filter((item) => (item.merge.languages || []).includes("eng"));
    const domesticJournals = journals.filter((item) => !(item.merge.languages || []).includes("eng"));
    const internationalConferences = papers.filter((item) => item.merge.published_paper_type === "international_conference_proceedings");
    const domesticConferences = papers.filter((item) => ![
      "scientific_journal", "international_conference_proceedings", "master_thesis", "doctoral_thesis",
    ].includes(item.merge.published_paper_type));
    const thesesAndOther = papers.filter((item) => ["master_thesis", "doctoral_thesis"].includes(item.merge.published_paper_type));

    const reviewed = rm.t("peer-reviewed", "査読あり");
    const notReviewed = rm.t("not peer-reviewed", "査読なし");
    section(rm.t("International Journal Articles", "国際雑誌論文"), internationalJournals.filter((item) => item.merge.referee === true), paperItem, reviewed);
    section(rm.t("Domestic Journal Articles", "国内雑誌論文"), domesticJournals.filter((item) => item.merge.referee === true), paperItem, reviewed);
    section(rm.t("International Conference Papers", "国際会議論文"), internationalConferences.filter((item) => item.merge.referee === true), paperItem, reviewed);
    section(rm.t("Domestic Conference Papers", "国内会議論文"), domesticConferences.filter((item) => item.merge.referee === true), paperItem, reviewed);
    section(rm.t("International Journal Articles", "国際雑誌論文"), internationalJournals.filter((item) => item.merge.referee !== true), paperItem, notReviewed);
    section(rm.t("Domestic Journal Articles", "国内雑誌論文"), domesticJournals.filter((item) => item.merge.referee !== true), paperItem, notReviewed);
    section(rm.t("International Conference Papers", "国際会議論文"), internationalConferences.filter((item) => item.merge.referee !== true), paperItem, notReviewed);
    section(rm.t("Domestic Conference Papers", "国内会議論文"), domesticConferences.filter((item) => item.merge.referee !== true), paperItem, notReviewed);
    section(rm.t("Thesis and Other Papers", "学位論文・その他"), thesesAndOther, paperItem);
    section(rm.t("Presentations and Talks", "講演・口頭発表"), rm.sortNewest(rm.byType(documents, "presentations")), presentationItem);
    section(rm.t("Awards", "受賞"), rm.sortNewest(rm.byType(documents, "awards")), (document) => simpleItem(document, "award_name", ["award_title", "association"], "award_date"));
    section("Works", rm.sortNewest(rm.byType(documents, "works")), (document) => simpleItem(document, "work_title", ["location"], "publication_date"));
    section(rm.t("Academic and Social Contributions", "社会貢献活動"), rm.sortNewest(rm.byType(documents, "academic_contribution"), ["from_event_date"]),
      (document) => simpleItem(document, "academic_contribution_title", ["promoter", "location"], "from_event_date"));
  } catch (error) {
    root.replaceChildren();
    const message = document.createElement("p");
    message.className = "load-error";
    message.textContent = error.message;
    root.append(message);
  }
});
