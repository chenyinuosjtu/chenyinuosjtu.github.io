const savedLanguage = document.getElementById("saved-language");
savedLanguage?.addEventListener("click", () => {
  if (["#today", "#daily", "#library", "#import"].includes(location.hash)) {
    savedLanguage.hash = location.hash;
  } else {
    savedLanguage.hash = "";
  }
});

const storageKey = "chenyinuo.saved-reading.v1";
const isEnglish = document.documentElement.lang === "en";
const tr = (zh, en) => isEnglish ? en : zh;
const byId = (id) => document.getElementById(id);
const status = byId("status");
const noteDialog = byId("note-dialog");
let state;
let noteTarget;

function localDate(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0")).join("-");
}

function save(next) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
    state = next;
    return true;
  } catch {
    status.textContent = tr("保存失败。请检查浏览器的存储权限与剩余空间。", "Couldn’t save. Check your browser’s storage permissions and available space.");
    return false;
  }
}

function bookmark(rawUrl, title = "", folder = "") {
  try {
    const url = new URL(rawUrl.trim());
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return null;
    const path = url.pathname === "/" ? "" : url.pathname;
    return { url: url.href, title: title.trim() || url.hostname + path, folder };
  } catch {
    return null;
  }
}

function addBookmarks(entries) {
  const urls = new Set(state.items.map((item) => item.url));
  const added = [];
  let invalid = 0;
  let duplicates = 0;
  for (const entry of entries) {
    if (!entry) {
      invalid++;
    } else if (urls.has(entry.url)) {
      duplicates++;
    } else {
      urls.add(entry.url);
      added.push(entry);
    }
  }
  if (added.length && !save({ ...state, items: [...state.items, ...added] })) return false;
  render();
  status.textContent = tr(`已添加 ${added.length} 条，重复 ${duplicates} 条，无效 ${invalid} 条。`, `Added ${added.length}; ${duplicates} duplicates, ${invalid} invalid.`);
  return added.length > 0;
}

function updateDaily(today) {
  const daily = state.daily.date === today ? state.daily.urls : [];
  if (state.daily.date === today && daily.length >= 3) return;
  const existing = new Set(daily);
  const eligible = state.items.filter((item) =>
    !existing.has(item.url) && !item.read && (!item.snoozedUntil || item.snoozedUntil <= today));
  eligible.sort((a, b) => (a.lastShown || "").localeCompare(b.lastShown || ""));
  const picked = new Set(eligible.slice(0, 3 - daily.length).map((item) => item.url));
  if (!picked.size && state.daily.date === today) return;
  save({
    daily: { date: today, urls: [...daily, ...picked] },
    items: state.items.map((item) => picked.has(item.url) ? { ...item, lastShown: today } : item),
  });
}

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function itemLink(item, label = item.title) {
  const link = element("a", label);
  link.href = item.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function updateItem(item, changes, message) {
  if (!save({
    ...state,
    items: state.items.map((entry) => entry.url === item.url ? { ...entry, ...changes } : entry),
  })) return false;
  status.textContent = message;
  render();
  return true;
}

async function attachCover(item, file) {
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) {
    status.textContent = tr("请选择 10 MB 以内的 JPG、PNG 或 WebP 图片。", "Choose a JPG, PNG, or WebP image no larger than 10 MB.");
    return;
  }
  try {
    const source = await createImageBitmap(file);
    const scale = Math.min(1, 480 / Math.max(source.width, source.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(source.width * scale));
    canvas.height = Math.max(1, Math.round(source.height * scale));
    const context = canvas.getContext("2d");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    source.close();
    updateItem(item, { cover: canvas.toDataURL("image/jpeg", 0.8), ...(editorialCoverFor(item) ? { coverChosenAfterEditorial: true } : {}) }, tr("封面已保存在当前浏览器。", "Cover saved in this browser."));
  } catch {
    status.textContent = tr("无法读取这张图片，请换一张再试。", "Couldn’t open this image. Try a different one.");
  }
}

function editorialCoverFor(item) {
  const { hostname, pathname } = new URL(item.url);
  return (hostname === "mizore.blog" || hostname === "www.mizore.blog") && pathname === "/"
    ? "/images/mizore-doodle.png"
    : null;
}

function displayCover(item) {
  const userCover = item.cover?.startsWith("data:image/jpeg;base64,") ? item.cover : null;
  return (item.coverChosenAfterEditorial && userCover) || editorialCoverFor(item) || userCover;
}

function bookmarkMedia(item) {
  const link = itemLink(item, "");
  link.className = "bookmark-media";
  link.tabIndex = -1;
  link.setAttribute("aria-hidden", "true");
  const coverUrl = displayCover(item);
  if (coverUrl) {
    const cover = element("img", "", "bookmark-cover");
    cover.src = coverUrl;
    if (coverUrl === editorialCoverFor(item)) cover.classList.add("editorial-cover");
    cover.alt = "";
    cover.loading = "lazy";
    link.append(cover);
  } else {
    link.classList.add("bookmark-placeholder");
    link.append(element("span", new URL(item.url).hostname));
  }
  return link;
}

function actions(item, daily = false) {
  const container = element("div", "", "actions");
  const read = element("button", item.read ? tr("标为未读", "Mark as unread") : tr("标为已读", "Mark as read"));
  read.addEventListener("click", () => updateItem(item, { read: !item.read }, item.read ? tr("已标为未读。", "Marked as unread.") : tr("已标为已读。", "Marked as read.")));
  const note = element("button", item.note ? tr("编辑备注", "Edit note") : tr("添加备注", "Add note"));
  note.dataset.noteUrl = item.url;
  note.addEventListener("click", () => {
    noteTarget = { url: item.url, daily };
    byId("note-bookmark").textContent = item.title;
    byId("note-text").value = item.note ?? "";
    byId("note-error").hidden = true;
    noteDialog.showModal();
    byId("note-text").focus();
  });
  container.append(read, note);
  if (!daily) {
    const file = element("input");
    file.type = "file";
    file.accept = "image/jpeg,image/png,image/webp";
    file.hidden = true;
    const select = element("button", displayCover(item) ? tr("更换封面", "Change cover") : tr("添加封面", "Add cover"));
    select.addEventListener("click", () => file.click());
    file.addEventListener("change", () => {
      const image = file.files[0];
      file.value = "";
      attachCover(item, image);
    });
    container.append(select, file);
  }
  if (daily && !item.read) {
    const snoozed = Boolean(item.snoozedUntil && item.snoozedUntil > localDate());
    const later = element("button", snoozed ? tr("取消延后", "Undo snooze") : tr("一周后再看", "Snooze for a week"));
    later.setAttribute("aria-pressed", String(snoozed));
    later.addEventListener("click", () => {
      const next = new Date();
      next.setDate(next.getDate() + 7);
      updateItem(item, { snoozedUntil: snoozed ? null : localDate(next) }, snoozed ? tr("已取消延后。", "Snooze undone.") : tr("此条将在一周后重新参与推荐。", "This bookmark can appear again in a week."));
    });
    container.append(later);
  }
  return container;
}

function metadata(item) {
  return [new URL(item.url).hostname, item.folder, item.read ? tr("已读", "Read") : null]
    .filter(Boolean).join(" · ");
}

function bookmarkCard(item, daily) {
  const card = element(daily ? "article" : "li", "", "bookmark-card");
  const info = element("div", "", "bookmark-info");
  const title = element("h3");
  title.append(itemLink(item));
  info.append(title, element("p", metadata(item), "meta"));
  if (item.note) info.append(element("p", item.note, "bookmark-note"));
  info.append(actions(item, daily));
  card.append(bookmarkMedia(item), info);
  return card;
}

function renderCards(container, items, daily) {
  const cards = items.map((item) => bookmarkCard(item, daily));
  container.classList.toggle("has-cards", cards.length > 0);
  container.replaceChildren(...cards);
}

function renderLibrary() {
  const query = byId("search").value.trim().toLowerCase();
  const matches = state.items.filter((item) =>
    [item.title, item.url, item.folder, item.note ?? ""].some((value) => value.toLowerCase().includes(query)));
  byId("count").textContent = String(state.items.length);
  renderCards(byId("items"), matches, false);
  if (!matches.length) byId("items").append(element("li", query ? tr("没有匹配的收藏。", "No matching bookmarks.") : tr("还没有收藏。", "No bookmarks yet."), "library-empty"));
}

function render() {
  const today = localDate();
  byId("date").dateTime = today;
  byId("date").textContent = new Intl.DateTimeFormat(isEnglish ? "en-US" : "zh-CN", { dateStyle: "full" }).format(new Date());
  updateDaily(today);
  const itemsByUrl = new Map(state.items.map((item) => [item.url, item]));
  const selected = state.daily.date === today ? state.daily.urls.map((url) => itemsByUrl.get(url)).filter(Boolean) : [];
  const cards = byId("daily");
  renderCards(cards, selected, true);
  if (!selected.length) {
    const empty = element("div", "", "empty");
    const copy = element("div", "", "empty-copy");
    copy.append(element("h3", state.items.length ? tr("今天没有待推荐的收藏", "Nothing to reread today") : tr("从第一批收藏开始", "Start with a few bookmarks")));
    if (!state.items.length) {
      copy.append(element("p", tr("导入浏览器书签，或添加几条想回头看的链接。", "Import your browser bookmarks or add a few links you’d like to revisit.")));
      const link = element("a", tr("添加第一批收藏", "Add your first bookmarks"), "primary");
      link.href = "#import";
      link.addEventListener("click", () => {
        byId("import").open = true;
        byId("links").focus({ preventScroll: true });
      });
      copy.append(link);
      const illustration = element("img", "", "empty-illustration");
      illustration.src = "/images/bookmark-doodle.png";
      illustration.alt = tr("几个手绘小人合力把红色书签夹进摊开的笔记本。", "Tiny doodle figures tuck a red ribbon into an open notebook.");
      illustration.width = 840;
      illustration.height = 560;
      empty.append(illustration);
    }
    empty.prepend(copy);
    cards.append(empty);
  }
  renderLibrary();
}

function folderPath(link) {
  const folders = [];
  for (let parent = link.parentElement; parent; parent = parent.parentElement) {
    if (parent.tagName === "DL" && parent.previousElementSibling?.tagName === "H3") {
      folders.unshift(parent.previousElementSibling.textContent.trim());
    }
  }
  return folders.filter(Boolean).join(" / ");
}

function start() {
  try {
    state = JSON.parse(localStorage.getItem(storageKey)) ?? { items: [], daily: { date: "", urls: [] } };
  } catch {
    byId("import").hidden = true;
    status.textContent = tr("无法读取当前浏览器里的收藏。请检查浏览器存储设置后刷新。", "Couldn’t read bookmarks in this browser. Check your storage settings and refresh.");
    return;
  }
  byId("paste-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const lines = byId("links").value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const title = lines.length === 1 ? byId("title").value : "";
    if (addBookmarks(lines.map((line) => bookmark(line, title)))) event.currentTarget.reset();
  });
  byId("file").addEventListener("change", async (event) => {
    const input = event.currentTarget;
    const file = input.files[0];
    if (!file) return;
    try {
      const template = document.createElement("template");
      template.innerHTML = await file.text();
      const links = [...template.content.querySelectorAll("a[href]")];
      if (!links.length) {
        status.textContent = tr("文件里没有找到书签链接。请选择浏览器导出的书签 HTML。", "No links found. Choose a bookmark HTML file exported by your browser.");
        return;
      }
      addBookmarks(links.map((link) => bookmark(link.getAttribute("href"), link.textContent, folderPath(link))));
    } catch {
      status.textContent = tr("无法导入此文件，请检查文件后重试。", "Couldn’t import this file. Check it and try again.");
    } finally {
      input.value = "";
    }
  });
  byId("search").addEventListener("input", renderLibrary);
  byId("note-cancel").addEventListener("click", () => noteDialog.close());
  byId("note-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const item = state.items.find((entry) => entry.url === noteTarget.url);
    const note = byId("note-text").value.trim();
    if (item && updateItem(item, { note }, note ? tr("备注已保存。", "Note saved.") : tr("备注已清空。", "Note cleared."))) {
      noteDialog.close();
      return;
    }
    const error = byId("note-error");
    error.textContent = item ? tr("备注保存失败，请检查浏览器存储后重试。", "Couldn’t save the note. Check your browser storage and try again.") : tr("当前收藏已不可用。", "This bookmark is no longer available.");
    error.hidden = false;
  });
  noteDialog.addEventListener("close", () => {
    const list = byId(noteTarget.daily ? "daily" : "items");
    const trigger = [...list.querySelectorAll("button[data-note-url]")]
      .find((button) => button.dataset.noteUrl === noteTarget.url);
    (trigger ?? byId("search")).focus({ preventScroll: true });
  });
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey) {
      state = event.newValue ? JSON.parse(event.newValue) : { items: [], daily: { date: "", urls: [] } };
      render();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && byId("date").dateTime !== localDate()) render();
  });
  render();
}

start();
