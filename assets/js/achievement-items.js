(function () {
  const rm = window.ResearchmapData;
  const presentationTypeLabels = {
    oral_presentation: ["Oral presentation", "口頭発表"],
    poster_presentation: ["Poster presentation", "ポスター発表"],
    invited_oral_presentation: ["Invited talk", "招待講演"],
    nominated_symposium: ["Nominated symposium", "指名シンポジウム"],
    public_symposium: ["Public symposium", "公開シンポジウム"],
  };
  function isMyName(name) {
    const normalized = name.trim().replace(/\s+/g, " ");
    return normalized.replaceAll(" ", "") === "吉丸直希" || normalized.toLowerCase() === "naoki yoshimaru";
  }

  function entryLanguage(title, languages = []) {
    const english = title?.en?.trim();
    const japanese = title?.ja?.trim();
    if (japanese && (!english || (english === japanese && /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(japanese)))) return "ja";
    if (english && (!japanese || english === japanese || languages.includes("eng"))) return "en";
    return rm.language;
  }

  function setContributors(element, value, language) {
    const names = rm.localizedArray(value, language).map((item) => item.name).filter(Boolean);
    names.forEach((name, index) => {
      if (index > 0) element.append(document.createTextNode(", "));
      const author = document.createElement("span");
      author.textContent = language === "ja" && name.trim().toLowerCase() === "naoki yoshimaru" ? "吉丸 直希" : name;
      if (isMyName(name)) author.className = "my-name";
      element.append(author);
    });
  }

  function badge(text, kind = "") {
    const element = document.createElement("span");
    element.className = `badge ${kind}`.trim();
    element.textContent = text;
    return element;
  }

  function links(merge) {
    const container = document.createElement("span");
    container.className = "achievement-links";
    (merge.see_also || []).filter((item) => item["@id"]).forEach((item) => {
      const link = document.createElement("a");
      link.href = item["@id"];
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = item.label === "doi" ? "DOI" : item.is_downloadable ? "PDF" : "URL";
      container.append(link);
    });
    return container;
  }

  function appendToAppear(item, date, language) {
    if (!rm.isFutureDate(date)) return;
    const marker = document.createElement("span");
    marker.className = "to-appear";
    marker.textContent = language === "ja" ? "（掲載予定）" : "(To appear)";
    item.append(marker);
  }

  function paperItem(merge) {
    const item = document.createElement("li");
    if (merge.major_achievement === true) item.classList.add("major-achievement");
    const title = document.createElement("strong");
    const language = entryLanguage(merge.paper_title, merge.languages);
    item.lang = language;
    title.textContent = rm.localized(merge.paper_title, language);
    const authors = document.createElement("div");
    authors.className = "achievement-authors";
    setContributors(authors, merge.authors, language);
    const source = document.createElement("div");
    source.className = "achievement-source";
    const pages = (merge.starting_page || merge.ending_page)
      ? `${language === "ja" ? "" : "pp."}${merge.starting_page || ""}${merge.ending_page ? `–${merge.ending_page}` : ""}${language === "ja" ? "頁" : ""}` : "";
    source.textContent = [rm.localized(merge.publication_name, language), merge.volume && (language === "ja" ? `${merge.volume}巻` : `Vol.${merge.volume}`),
      merge.number && (language === "ja" ? `${merge.number}号` : `No.${merge.number}`), pages, rm.dateLabel(merge.publication_date, language)].filter(Boolean).join(", ");
    const metadata = document.createElement("div");
    metadata.className = "achievement-metadata";
    const badges = document.createElement("div");
    badges.className = "badges";
    if (merge.invited === true) badges.append(badge(language === "ja" ? "招待あり" : "Invited", "accent"));
    metadata.append(badges, links(merge));
    item.append(authors, title, source, metadata);
    appendToAppear(item, merge.publication_date, language);
    return item;
  }

  function presentationItem(merge) {
    const item = document.createElement("li");
    if (merge.major_achievement === true) item.classList.add("major-achievement");
    const title = document.createElement("strong");
    const language = entryLanguage(merge.presentation_title, merge.languages);
    item.lang = language;
    title.textContent = rm.localized(merge.presentation_title, language);
    const presenters = document.createElement("div");
    presenters.className = "achievement-authors";
    setContributors(presenters, merge.presenters, language);
    const source = document.createElement("div");
    source.className = "achievement-source";
    source.textContent = [rm.localized(merge.event, language), rm.dateLabel(merge.publication_date, language)].filter(Boolean).join(", ");
    const badges = document.createElement("div");
    badges.className = "badges";
    if (merge.presentation_type) {
      const labels = presentationTypeLabels[merge.presentation_type];
      badges.append(badge(labels ? labels[language === "ja" ? 1 : 0] : merge.presentation_type));
    }
    if (merge.invited === true) badges.append(badge(language === "ja" ? "招待あり" : "Invited", "accent"));
    item.append(presenters, title, source, badges, links(merge));
    appendToAppear(item, merge.publication_date, language);
    return item;
  }

  function simpleItem(merge, titleField, detailFields, dateField) {
    const item = document.createElement("li");
    const title = document.createElement("strong");
    const language = entryLanguage(merge.award_title || merge[titleField]);
    item.lang = language;
    title.textContent = rm.localized(merge[titleField], language);
    const detail = document.createElement("div");
    detail.className = "achievement-source";
    detail.textContent = [...detailFields.map((field) => rm.localized(merge[field], language)), rm.dateLabel(merge[dateField], language)].filter(Boolean).join(", ");
    item.append(title, detail, links(merge));
    appendToAppear(item, merge[dateField], language);
    return item;
  }

  window.AchievementItems = { paperItem, presentationItem, simpleItem };
})();
