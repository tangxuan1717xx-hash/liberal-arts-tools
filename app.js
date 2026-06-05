/**
 * 文科生实习生职场工具大全 — 前端逻辑 (纯静态版)
 */

// 状态
let allProjects = [];
let dataMeta = {};
let currentCategory = "";
let currentSort = "score";
let currentSearch = "";
let displayCount = 12;
const PAGE_SIZE = 12;

// ============================================================
// 初始化
// ============================================================
async function init() {
  try {
    const res = await fetch("projects.json");
    const data = await res.json();
    allProjects = data.projects || [];
    dataMeta = { total: data.total, categories: data.categories };

    // 更新统计
    document.getElementById("heroStats").innerHTML = `
      <div class="stat-item">
        <span class="stat-num">${dataMeta.total || allProjects.length}</span>
        <span class="stat-label">精选项目</span>
      </div>
      <div class="stat-item">
        <span class="stat-num">${dataMeta.categories || "--"}</span>
        <span class="stat-label">工具分类</span>
      </div>
      <div class="stat-item">
        <span class="stat-num">📅</span>
        <span class="stat-label">每周更新</span>
      </div>
    `;

    // 计算分类统计
    loadCategories();
    render();
  } catch (err) {
    console.error("加载数据失败:", err);
    allProjects = [];
    document.getElementById("projectGrid").innerHTML =
      '<p style="text-align:center;padding:40px;">数据加载失败，请刷新页面重试</p>';
  }
}

// ============================================================
// 分类统计
// ============================================================
function loadCategories() {
  const catMap = {};
  allProjects.forEach((p) => {
    const cat = p.category || "其他";
    catMap[cat] = (catMap[cat] || 0) + 1;
  });
  const categories = Object.entries(catMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  renderCategoryFilters(categories);
}

function renderCategoryFilters(categories) {
  const container = document.getElementById("categoryFilters");
  container.innerHTML =
    '<button class="filter-btn active" data-category="">全部</button>';

  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.className = "filter-btn";
    btn.dataset.category = cat.name;
    btn.textContent = `${cat.name} (${cat.count})`;
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".filter-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentCategory = cat.name;
      displayCount = PAGE_SIZE;
      render();
    });
    container.appendChild(btn);
  });

  // 全部按钮事件
  const allBtn = container.querySelector('[data-category=""]');
  if (allBtn) {
    allBtn.addEventListener("click", () => {
      document
        .querySelectorAll(".filter-btn")
        .forEach((b) => b.classList.remove("active"));
      allBtn.classList.add("active");
      currentCategory = "";
      displayCount = PAGE_SIZE;
      render();
    });
  }
}

// ============================================================
// 筛选 & 排序
// ============================================================
function getFilteredProjects() {
  let list = [...allProjects];

  // 分类筛选
  if (currentCategory) {
    list = list.filter((p) => p.category === currentCategory);
  }

  // 搜索
  if (currentSearch) {
    const q = currentSearch.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.topics || []).some((t) => t.toLowerCase().includes(q))
    );
  }

  // 排序
  if (currentSort === "score") {
    list.sort((a, b) => (b.score || 0) - (a.score || 0));
  } else if (currentSort === "stars") {
    list.sort((a, b) => (b.stars || 0) - (a.stars || 0));
  } else if (currentSort === "name") {
    list.sort((a, b) => a.name.localeCompare(b.name));
  } else if (currentSort === "newest") {
    list.sort(
      (a, b) =>
        new Date(b.updated_at || 0).getTime() -
        new Date(a.updated_at || 0).getTime()
    );
  }

  return list;
}

// ============================================================
// 渲染
// ============================================================
function render() {
  const grid = document.getElementById("projectGrid");
  const empty = document.getElementById("emptyState");
  const loadMore = document.getElementById("loadMore");

  const filtered = getFilteredProjects();
  const visible = filtered.slice(0, displayCount);

  if (filtered.length === 0) {
    grid.innerHTML = "";
    empty.style.display = "block";
    loadMore.style.display = "none";
    return;
  }

  empty.style.display = "none";
  grid.innerHTML = visible.map((p) => createCard(p)).join("");

  // 加载更多按钮
  if (displayCount < filtered.length) {
    loadMore.style.display = "block";
  } else {
    loadMore.style.display = "none";
  }
}

function createCard(p) {
  const stars = formatNumber(p.stars);
  const topics = (p.topics || []).slice(0, 4);
  const catEmoji = getCategoryEmoji(p.category);

  return `
    <article class="project-card">
      <div class="card-header">
        <h3 class="card-name">
          <a href="${p.url}" target="_blank" rel="noopener">${escapeHtml(p.name)}</a>
        </h3>
        <span class="card-stars">⭐ ${stars}</span>
      </div>
      <p class="card-desc">${escapeHtml(p.description)}</p>
      <div class="card-meta">
        <span class="card-category">${catEmoji} ${escapeHtml(p.category)}</span>
        <span class="card-language">
          <span class="lang-dot"></span> ${escapeHtml(p.language)}
        </span>
      </div>
      ${
        topics.length > 0
          ? `<div class="card-topics">
          ${topics.map((t) => `<span class="topic-tag">${escapeHtml(t)}</span>`).join("")}
        </div>`
          : ""
      }
      <div class="card-footer">
        <span class="card-score">🔧 推荐指数 ${p.score}</span>
        <a href="${p.url}" target="_blank" rel="noopener" class="card-link">
          查看项目 <span>→</span>
        </a>
      </div>
    </article>
  `;
}

function getCategoryEmoji(cat) {
  const map = {
    "写作与笔记": "📝",
    "内容创作": "✍️",
    "设计与展示": "🎨",
    "图像处理": "🖼️",
    "效率自动化": "⚡",
    "项目管理": "📋",
    "数据分析": "📊",
    "调研与表单": "📋",
    "知识管理": "🧠",
    "语言学习": "🌍",
    "简历与求职": "💼",
    "面试准备": "🎯",
    "AI 写作助手": "🤖",
    "AI 创意工具": "✨",
  };
  return map[cat] || "🔧";
}

// ============================================================
// 工具函数
// ============================================================
function formatNumber(n) {
  if (n >= 1000) {
    return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  }
  return String(n);
}

function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ============================================================
// 事件绑定
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
  // 搜索
  const searchInput = document.getElementById("searchInput");
  const searchClear = document.getElementById("searchClear");
  let searchTimer;

  searchInput.addEventListener("input", () => {
    const val = searchInput.value.trim();
    searchClear.style.display = val ? "block" : "none";

    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      currentSearch = val;
      displayCount = PAGE_SIZE;
      render();
    }, 300);
  });

  searchClear.addEventListener("click", () => {
    searchInput.value = "";
    searchClear.style.display = "none";
    currentSearch = "";
    displayCount = PAGE_SIZE;
    render();
  });

  // 排序
  document.getElementById("sortSelect").addEventListener("change", (e) => {
    currentSort = e.target.value;
    displayCount = PAGE_SIZE;
    render();
  });

  // 加载更多
  document.getElementById("loadMoreBtn").addEventListener("click", () => {
    displayCount += PAGE_SIZE;
    render();
    window.scrollBy({ top: 300, behavior: "smooth" });
  });

  // 初始化
  init();
});
