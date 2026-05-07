// --- Configuration ---
// const MARKDOWN_FILE_PATH = 'src/content.md'; // Deprecated for local file support

const MARKDOWN_CONTENT = `
# 专业成就
**角色:** 高级全栈工程师  
**年份:** 2025

这一年是推动我们云基础设施发展和全面提升前端性能的关键一年。

## 核心成就

### 1. 平台性能优化
- 将主要门户的首次内容绘制 (FCP) **减少了 40%**。
- 实施边缘缓存策略，将服务器负载减少了 **60%**。

### 2. DevOps & CI/CD
- 将遗留的 Jenkins 流水线迁移到 GitHub Actions。
- 容器化开发环境（就像现在这个！），将搭建时间从 1 天缩短到标准的 5 分钟。

### 3. 团队领导力
- 指导了 3 名初级开发人员，他们现已晋升为中级工程师。
- 建立了每周代码审查会议，以提高代码质量。

---

## 技术成长
- **精通:** Rust, WebAssembly, Kubernetes Helm Charts.
- **探索:** Agentic AI 工作流集成 (Gemini Pro)。

---

## 2026 年目标
- 开源至少 2 个内部工具。
- 在区域技术会议上发表演讲。
- 架构微前端迁移方案。
`;

// --- Main Execution ---
document.addEventListener('DOMContentLoaded', async () => {
    loadMarkdown(); // No longer async in practice, but keeping structure
    renderCharts();
    renderProjectPlaceholders();
});

// --- Function: Load and Render Markdown ---
function loadMarkdown() {
    const contentDiv = document.getElementById('summary-content');
    try {
        // Direct assignment for local file support
        contentDiv.innerHTML = marked.parse(MARKDOWN_CONTENT);
    } catch (error) {
        contentDiv.innerHTML = `
            <div style="color: var(--danger-color); text-align: center; padding: 20px;">
                <h3>内容加载失败</h3>
                <p>${error.message}</p>
            </div>
        `;
        console.error('Markdown loading failed:', error);
    }
}

// --- Function: Render Fake Project Placeholders ---
function renderProjectPlaceholders() {
    const gallery = document.getElementById('project-gallery');
    
    // Sample Data
    const projects = [
        { name: "全球电商平台重构", desc: "优化结账流程，转化率提升 15%。", image: "images/ecommerce_refactor.svg" },
        { name: "企业级 AI 助手", desc: "集成大模型能力，提升内部客服效率。", image: "images/ai_assistant.svg" },
        { name: "遗留系统云迁移", desc: "成功迁移 50+ 微服务至 K8s 集群。", image: "images/cloud_migration.svg" },
        { name: "移动端体验升级", desc: "统一 iOS 和 Android 设计规范，提升用户留存。", image: "images/mobile_upgrade.svg" }
    ];

    gallery.innerHTML = projects.map(p => `
        <div class="project-item">
            <div class="project-img-wrapper">
                <img src="${p.image}" alt="${p.name}" loading="lazy">
            </div>
            <div class="project-info">
                <h4>${p.name}</h4>
                <p>${p.desc}</p>
            </div>
        </div>
    `).join('');
}

// --- Function: Render Charts ---
function renderCharts() {
    // Shared defaults for modern look
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font.family = '"Inter", sans-serif';

    // 1. ZenTao Chart (Doughnut)
    const zentaoCtx = document.getElementById('zentaoChart');
    if (zentaoCtx) {
        new Chart(zentaoCtx, {
            type: 'doughnut',
            data: {
                labels: ['致命', '严重', '一般', '轻微'],
                datasets: [{
                    label: '已解决缺陷',
                    data: [5, 20, 60, 15],
                    backgroundColor: [
                        '#ef4444', // Red
                        '#f97316', // Orange
                        '#fbbf24', // Yellow
                        '#06b6d4'  // Cyan
                    ],
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { padding: 20, usePointStyle: true }
                    }
                },
                cutout: '70%'
            }
        });
    }

    // 2. Git Activity Chart (Bar)
    const gitCtx = document.getElementById('gitChart');
    if (gitCtx) {
        new Chart(gitCtx, {
            type: 'bar',
            data: {
                labels: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
                datasets: [{
                    label: '代码提交',
                    data: [120, 150, 180, 220, 170, 190, 210, 240, 280, 250, 300, 320],
                    backgroundColor: '#6366f1', // Indigo
                    borderRadius: 4,
                    hoverBackgroundColor: '#818cf8'
                }, {
                    label: '代码合并',
                    data: [10, 15, 20, 25, 18, 22, 28, 30, 35, 32, 40, 45],
                    backgroundColor: '#10b981', // Emerald
                    borderRadius: 4,
                    hoverBackgroundColor: '#34d399'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        border: { display: false }
                    },
                    x: {
                        grid: { display: false },
                        border: { display: false }
                    }
                },
                plugins: {
                    legend: {
                        position: 'top',
                        align: 'end',
                        labels: { usePointStyle: true }
                    }
                }
            }
        });
    }
}

// --- Interaction: Toast Notification ---
function showToast(message) {
    let toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    // Trigger animation
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });

    // Remove after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300); // Wait for fade out
    }, 3000);
}

// --- Interaction: Event Delegation for Projects ---
document.getElementById('project-gallery').addEventListener('click', (e) => {
    const projectItem = e.target.closest('.project-item');
    if (projectItem) {
        const title = projectItem.querySelector('h4').innerText;
        showToast(`已选择项目: ${title}。查看详情功能开发中...`);
    }
});
