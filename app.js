(() => {
  "use strict";

  const STORAGE_KEY = "basispoint.faq.v1";

  const state = {
    faqs: [],
    search: "",
    category: "",
    sort: "updated_desc",
    editingId: null,
  };

  const el = {
    list: document.getElementById("faq-list"),
    empty: document.getElementById("empty-state"),
    search: document.getElementById("search"),
    categoryFilter: document.getElementById("category-filter"),
    sort: document.getElementById("sort"),
    statTotal: document.getElementById("stat-total"),
    statCategories: document.getElementById("stat-categories"),
    statVisible: document.getElementById("stat-visible"),
    dialog: document.getElementById("faq-dialog"),
    form: document.getElementById("faq-form"),
    dialogTitle: document.getElementById("dialog-title"),
    categoryList: document.getElementById("category-list"),
    toast: document.getElementById("toast"),
    btnNew: document.getElementById("btn-new"),
    btnEmptyNew: document.getElementById("btn-empty-new"),
    btnExport: document.getElementById("btn-export"),
    fileImport: document.getElementById("file-import"),
  };

  const uid = () =>
    "faq_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        state.faqs = seedFaqs();
        save();
        return;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) state.faqs = parsed;
    } catch (err) {
      console.error("Failed to load FAQs", err);
      state.faqs = [];
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.faqs));
  }

  function seedFaqs() {
    const now = Date.now();
    return [
      {
        id: uid(),
        question: "BASISPOINTとは何ですか？",
        answer:
          "BASISPOINTは、ビジネス拠点として利用できるレンタルスペース／コワーキング／会議室サービスです。打ち合わせ、研修、セミナー、リモートワークなど幅広い用途に対応しています。",
        category: "サービス概要",
        tags: ["概要", "はじめに"],
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uid(),
        question: "会議室の予約方法を教えてください。",
        answer:
          "Web予約システムまたは電話からご予約いただけます。会員ログイン後、利用日時・人数・用途を指定して空き状況をご確認ください。",
        category: "予約",
        tags: ["会議室", "予約"],
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uid(),
        question: "支払い方法には何がありますか？",
        answer:
          "クレジットカード決済、請求書払い（法人のみ）、口座振替に対応しています。詳細は契約時にご案内いたします。",
        category: "料金",
        tags: ["支払い", "請求書"],
        createdAt: now,
        updatedAt: now,
      },
    ];
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.toast.classList.remove("show"), 2200);
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));
  }

  function highlight(text, query) {
    const safe = escapeHtml(text);
    if (!query) return safe;
    const q = query.trim();
    if (!q) return safe;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return safe.replace(new RegExp(escaped, "gi"), (m) => `<mark>${m}</mark>`);
  }

  function formatDate(ts) {
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function getCategories() {
    const set = new Set();
    state.faqs.forEach((f) => {
      if (f.category) set.add(f.category);
    });
    return [...set].sort((a, b) => a.localeCompare(b, "ja"));
  }

  function filterAndSort() {
    const q = state.search.trim().toLowerCase();
    const cat = state.category;
    let items = state.faqs.filter((f) => {
      if (cat && f.category !== cat) return false;
      if (!q) return true;
      const hay = [
        f.question,
        f.answer,
        f.category || "",
        (f.tags || []).join(" "),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    const sorters = {
      updated_desc: (a, b) => b.updatedAt - a.updatedAt,
      updated_asc: (a, b) => a.updatedAt - b.updatedAt,
      created_desc: (a, b) => b.createdAt - a.createdAt,
      question_asc: (a, b) => a.question.localeCompare(b.question, "ja"),
    };
    items.sort(sorters[state.sort] || sorters.updated_desc);
    return items;
  }

  function renderStats(visibleCount) {
    el.statTotal.textContent = state.faqs.length;
    el.statCategories.textContent = getCategories().length;
    el.statVisible.textContent = visibleCount;
  }

  function renderCategoryOptions() {
    const categories = getCategories();
    const current = state.category;
    el.categoryFilter.innerHTML =
      '<option value="">すべてのカテゴリ</option>' +
      categories
        .map(
          (c) =>
            `<option value="${escapeHtml(c)}"${
              c === current ? " selected" : ""
            }>${escapeHtml(c)}</option>`
        )
        .join("");
    el.categoryList.innerHTML = categories
      .map((c) => `<option value="${escapeHtml(c)}"></option>`)
      .join("");
  }

  function renderList() {
    const items = filterAndSort();
    renderStats(items.length);
    renderCategoryOptions();

    if (state.faqs.length === 0) {
      el.list.innerHTML = "";
      el.empty.hidden = false;
      return;
    }
    el.empty.hidden = true;

    if (items.length === 0) {
      el.list.innerHTML = `
        <div class="empty-state" style="padding:40px 20px;">
          <h2>該当するFAQが見つかりません</h2>
          <p>検索条件やカテゴリを変更してお試しください。</p>
        </div>`;
      return;
    }

    const q = state.search;
    el.list.innerHTML = items
      .map((f) => {
        const tagBadges = (f.tags || [])
          .map((t) => `<span class="badge badge-tag">${escapeHtml(t)}</span>`)
          .join("");
        const catBadge = f.category
          ? `<span class="badge">${escapeHtml(f.category)}</span>`
          : "";
        return `
          <details class="faq-item" data-id="${f.id}">
            <summary class="faq-summary">
              <span class="faq-q-icon" aria-hidden="true">Q</span>
              <span class="faq-q-text">
                ${highlight(f.question, q)}
                <span class="faq-meta">${catBadge}${tagBadges}</span>
              </span>
              <span class="chevron" aria-hidden="true">▼</span>
            </summary>
            <div class="faq-body">
              <p class="faq-answer">${highlight(f.answer, q)}</p>
              <div class="faq-footer">
                <span class="faq-timestamp">更新: ${formatDate(f.updatedAt)}</span>
                <div class="faq-actions">
                  <button type="button" class="btn btn-sm" data-action="edit" data-id="${f.id}">編集</button>
                  <button type="button" class="btn btn-sm btn-danger" data-action="delete" data-id="${f.id}">削除</button>
                </div>
              </div>
            </div>
          </details>`;
      })
      .join("");
  }

  function openDialog(editing) {
    state.editingId = editing ? editing.id : null;
    el.dialogTitle.textContent = editing ? "FAQを編集" : "新規FAQ";
    el.form.reset();
    if (editing) {
      el.form.elements.question.value = editing.question;
      el.form.elements.answer.value = editing.answer;
      el.form.elements.category.value = editing.category || "";
      el.form.elements.tags.value = (editing.tags || []).join(", ");
    }
    if (typeof el.dialog.showModal === "function") {
      el.dialog.showModal();
    } else {
      el.dialog.setAttribute("open", "");
    }
    setTimeout(() => el.form.elements.question.focus(), 30);
  }

  function closeDialog() {
    if (typeof el.dialog.close === "function") el.dialog.close();
    else el.dialog.removeAttribute("open");
    state.editingId = null;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const fd = new FormData(el.form);
    const question = (fd.get("question") || "").toString().trim();
    const answer = (fd.get("answer") || "").toString().trim();
    if (!question || !answer) return;

    const category = (fd.get("category") || "").toString().trim();
    const tags = (fd.get("tags") || "")
      .toString()
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const now = Date.now();
    if (state.editingId) {
      const idx = state.faqs.findIndex((f) => f.id === state.editingId);
      if (idx >= 0) {
        state.faqs[idx] = {
          ...state.faqs[idx],
          question,
          answer,
          category,
          tags,
          updatedAt: now,
        };
        showToast("FAQを更新しました");
      }
    } else {
      state.faqs.unshift({
        id: uid(),
        question,
        answer,
        category,
        tags,
        createdAt: now,
        updatedAt: now,
      });
      showToast("FAQを追加しました");
    }
    save();
    renderList();
    closeDialog();
  }

  function handleListClick(e) {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const id = btn.dataset.id;
    const faq = state.faqs.find((f) => f.id === id);
    if (!faq) return;

    if (btn.dataset.action === "edit") {
      openDialog(faq);
    } else if (btn.dataset.action === "delete") {
      if (confirm(`このFAQを削除します。よろしいですか？\n\nQ: ${faq.question}`)) {
        state.faqs = state.faqs.filter((f) => f.id !== id);
        save();
        renderList();
        showToast("FAQを削除しました");
      }
    }
  }

  function exportJson() {
    const payload = {
      app: "BASISPOINT FAQ",
      version: 1,
      exportedAt: new Date().toISOString(),
      faqs: state.faqs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    a.href = url;
    a.download = `basispoint-faq-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("FAQをエクスポートしました");
  }

  function importJson(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        const incoming = Array.isArray(data) ? data : data.faqs;
        if (!Array.isArray(incoming)) throw new Error("不正な形式です");

        const now = Date.now();
        const existingIds = new Set(state.faqs.map((f) => f.id));
        let added = 0;
        incoming.forEach((item) => {
          if (!item || !item.question || !item.answer) return;
          const faq = {
            id: item.id && !existingIds.has(item.id) ? item.id : uid(),
            question: String(item.question),
            answer: String(item.answer),
            category: item.category ? String(item.category) : "",
            tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
            createdAt: Number(item.createdAt) || now,
            updatedAt: Number(item.updatedAt) || now,
          };
          existingIds.add(faq.id);
          state.faqs.push(faq);
          added++;
        });
        save();
        renderList();
        showToast(`${added}件のFAQを取り込みました`);
      } catch (err) {
        console.error(err);
        alert("インポートに失敗しました: " + err.message);
      }
    };
    reader.readAsText(file);
  }

  function bindEvents() {
    el.btnNew.addEventListener("click", () => openDialog(null));
    el.btnEmptyNew.addEventListener("click", () => openDialog(null));
    el.form.addEventListener("submit", handleSubmit);
    el.dialog.addEventListener("click", (e) => {
      if (e.target.hasAttribute("data-close")) {
        e.preventDefault();
        closeDialog();
      }
      if (e.target === el.dialog) closeDialog();
    });
    el.list.addEventListener("click", handleListClick);

    el.search.addEventListener("input", (e) => {
      state.search = e.target.value;
      renderList();
    });
    el.categoryFilter.addEventListener("change", (e) => {
      state.category = e.target.value;
      renderList();
    });
    el.sort.addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderList();
    });

    el.btnExport.addEventListener("click", exportJson);
    el.fileImport.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) importJson(file);
      e.target.value = "";
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        el.search.focus();
      }
    });
  }

  load();
  bindEvents();
  renderList();
})();
