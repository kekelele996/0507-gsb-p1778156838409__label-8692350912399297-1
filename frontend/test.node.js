const fs = require('fs');
const path = require('path');

let passCount = 0;
let failCount = 0;
const results = [];

function assert(condition, testName, detail) {
  if (condition) {
    passCount++;
    results.push({ name: testName, pass: true, detail: '' });
  } else {
    failCount++;
    results.push({ name: testName, pass: false, detail: detail || '断言失败' });
  }
}

function assertEqual(actual, expected, testName) {
  if (actual === expected) {
    passCount++;
    results.push({ name: testName, pass: true, detail: '' });
  } else {
    failCount++;
    results.push({
      name: testName,
      pass: false,
      detail: '期望: ' + JSON.stringify(expected) + ' | 实际: ' + JSON.stringify(actual)
    });
  }
}

function assertIncludes(haystack, needle, testName) {
  if (haystack && haystack.includes(needle)) {
    passCount++;
    results.push({ name: testName, pass: true, detail: '' });
  } else {
    failCount++;
    results.push({
      name: testName,
      pass: false,
      detail: '期望包含: ' + JSON.stringify(needle) + ' | 实际: ' + JSON.stringify(haystack).substring(0, 200)
    });
  }
}

function runSuite(title, fn) {
  const before = results.length;
  fn();
  const suiteResults = results.splice(before);
  const sp = suiteResults.filter(r => r.pass).length;
  const sf = suiteResults.filter(r => !r.pass).length;
  console.log('\n\x1b[1m' + title + '\x1b[0m ' + (sf > 0 ? '\x1b[31m' + sp + ' 通过 / ' + sf + ' 失败\x1b[0m' : '\x1b[32m' + sp + ' 全部通过\x1b[0m'));
  suiteResults.forEach(c => {
    const icon = c.pass ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m';
    const line = '  ' + icon + ' ' + c.name;
    console.log(line + (c.detail ? ' \x1b[90m' + c.detail + '\x1b[0m' : ''));
  });
}

function renderSummary() {
  const total = passCount + failCount;
  console.log('\n' + '='.repeat(50));
  if (failCount > 0) {
    console.log('\x1b[31m⚠ ' + failCount + ' 项测试失败\x1b[0m | 共 ' + total + ' 项，' + passCount + ' 通过');
  } else {
    console.log('\x1b[32m✓ 全部 ' + total + ' 项测试通过\x1b[0m');
  }
  console.log('='.repeat(50));
  process.exit(failCount > 0 ? 1 : 0);
}

/* ========== 加载 marked ========== */

const markedPath = path.join(__dirname, 'src', 'lib', 'marked.min.js');
const markedSrc = fs.readFileSync(markedPath, 'utf-8');

const vm = require('vm');
const sandbox = {
  console: console,
  exports: {},
  module: { exports: {} },
  globalThis: {},
  self: {},
  define: undefined
};
sandbox.this = sandbox;
vm.createContext(sandbox);
vm.runInContext(markedSrc, sandbox);
const marked = sandbox.exports.marked || sandbox.module.exports.marked || sandbox.marked;

/* ========== 测试用例 ========== */

// 1. Markdown 解析
runSuite('Markdown 解析', function () {
  assert(typeof marked !== 'undefined' && typeof marked.parse === 'function',
    'marked 模块加载成功并提供 parse 方法');

  var html = marked.parse('# Hello');
  assertIncludes(html, '<h1', '# 标题解析为 <h1> 标签');
  assertIncludes(html, 'Hello', '# 标题内容正确');

  html = marked.parse('## Subtitle');
  assertIncludes(html, '<h2', '## 标题解析为 <h2> 标签');

  html = marked.parse('### Small');
  assertIncludes(html, '<h3', '### 标题解析为 <h3> 标签');

  html = marked.parse('**bold**');
  assertIncludes(html, '<strong>', '**粗体** 解析为 <strong>');

  html = marked.parse('*italic*');
  assertIncludes(html, '<em>', '*斜体* 解析为 <em>');

  html = marked.parse('- item1\n- item2\n- item3');
  assertIncludes(html, '<ul>', '无序列表解析为 <ul>');
  assert(!html.includes('<ol>'), '无序列表不应产生 <ol>', '无序列表不产生 <ol>');

  html = marked.parse('1. first\n2. second');
  assertIncludes(html, '<ol>', '有序列表解析为 <ol>');

  html = marked.parse('---');
  assertIncludes(html, '<hr', '分隔线 --- 解析为 <hr>');

  html = marked.parse('[link](https://example.com)');
  assertIncludes(html, '<a', '链接解析为 <a> 标签');
  assertIncludes(html, 'href="https://example.com"', '链接 href 属性正确');

  html = marked.parse('`inline code`');
  assertIncludes(html, '<code>', '行内代码解析为 <code>');

  html = marked.parse('```js\nconsole.log("hi")\n```');
  assertIncludes(html, '<code', '代码块包含 <code>');

  var fullMd = '# 专业成就\n\n**角色:** 高级全栈工程师\n\n## 核心成就\n\n### 1. 平台性能优化\n\n- 将主要门户的首次内容绘制 (FCP) **减少了 40%**。\n- 实施边缘缓存策略，将服务器负载减少了 **60%**。\n\n---\n\n## 技术成长';
  html = marked.parse(fullMd);
  assertIncludes(html, '<h1', '完整 Markdown 包含 <h1>');
  assertIncludes(html, '<h2', '完整 Markdown 包含 <h2>');
  assertIncludes(html, '<h3', '完整 Markdown 包含 <h3>');
  assertIncludes(html, '<strong>', '完整 Markdown 包含 <strong>');
  assertIncludes(html, '<ul>', '完整 Markdown 包含 <ul>');
  assertIncludes(html, '<hr', '完整 Markdown 包含 <hr>');
  assertIncludes(html, '高级全栈工程师', '完整 Markdown 文本"高级全栈工程师"存在');
});

// 2. 项目数据结构验证
runSuite('项目数据结构', function () {
  const projects = [
    { name: "全球电商平台重构", desc: "优化结账流程，转化率提升 15%。", image: "images/ecommerce_refactor.svg" },
    { name: "企业级 AI 助手", desc: "集成大模型能力，提升内部客服效率。", image: "images/ai_assistant.svg" },
    { name: "遗留系统云迁移", desc: "成功迁移 50+ 微服务至 K8s 集群。", image: "images/cloud_migration.svg" },
    { name: "移动端体验升级", desc: "统一 iOS 和 Android 设计规范，提升用户留存。", image: "images/mobile_upgrade.svg" }
  ];

  assertEqual(projects.length, 4, '项目数量为 4');

  projects.forEach(function (p, i) {
    assert(typeof p.name === 'string' && p.name.length > 0,
      '项目 ' + (i + 1) + ' name 字段为非空字符串');
    assert(typeof p.desc === 'string' && p.desc.length > 0,
      '项目 ' + (i + 1) + ' desc 字段为非空字符串');
    assert(typeof p.image === 'string' && p.image.endsWith('.svg'),
      '项目 ' + (i + 1) + ' image 字段以 .svg 结尾');
  });

  var mainJs = fs.readFileSync(path.join(__dirname, 'src', 'main.js'), 'utf-8');
  assertIncludes(mainJs, '全球电商平台重构', 'main.js 包含项目数据"全球电商平台重构"');
  assertIncludes(mainJs, 'ecommerce_refactor.svg', 'main.js 引用图片 ecommerce_refactor.svg');
  assertIncludes(mainJs, 'ai_assistant.svg', 'main.js 引用图片 ai_assistant.svg');
  assertIncludes(mainJs, 'cloud_migration.svg', 'main.js 引用图片 cloud_migration.svg');
  assertIncludes(mainJs, 'mobile_upgrade.svg', 'main.js 引用图片 mobile_upgrade.svg');
});

// 3. 图表数据结构验证
runSuite('图表数据结构', function () {
  var mainJs = fs.readFileSync(path.join(__dirname, 'src', 'main.js'), 'utf-8');

  assertIncludes(mainJs, "type: 'doughnut'", '禅道图表类型为 doughnut');
  assertIncludes(mainJs, "'致命', '严重', '一般', '轻微'", '禅道图表包含 4 个缺陷等级标签');
  assertIncludes(mainJs, "5, 20, 60, 15", '禅道图表数据为 [5, 20, 60, 15]');

  assertIncludes(mainJs, "type: 'bar'", 'Git 图表类型为 bar');
  assertIncludes(mainJs, "label: '代码提交'", 'Git 图表含"代码提交"数据集');
  assertIncludes(mainJs, "label: '代码合并'", 'Git 图表含"代码合并"数据集');
  assertIncludes(mainJs, "'1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'",
    'Git 图表包含 12 个月份标签');

  var commitMatch = mainJs.match(/label:\s*'代码提交'[^}]*data:\s*\[([^\]]+)\]/s);
  if (commitMatch) {
    var nums = commitMatch[1].split(',').map(function (s) { return parseInt(s.trim(), 10); });
    assertEqual(nums.length, 12, '代码提交数据包含 12 个月');
    assertEqual(nums[0], 120, '1月代码提交数为 120');
    assertEqual(nums[11], 320, '12月代码提交数为 320');
  } else {
    assert(false, '从 main.js 提取代码提交数据', '正则匹配失败');
  }
});

// 4. Toast 交互逻辑验证
runSuite('Toast 交互逻辑', function () {
  var mainJs = fs.readFileSync(path.join(__dirname, 'src', 'main.js'), 'utf-8');

  assertIncludes(mainJs, 'function showToast', 'showToast 函数已定义');
  assertIncludes(mainJs, "toast.className = 'toast'", 'toast 元素使用 .toast 类名');
  assertIncludes(mainJs, 'toast.classList.add', 'toast 使用 classList.add 切换动画');
  assertIncludes(mainJs, 'setTimeout', 'toast 使用 setTimeout 控制自动移除');

  assertIncludes(mainJs, "addEventListener('click'", '画廊绑定了 click 事件');
  assertIncludes(mainJs, '.closest(', '点击事件使用 closest 委托查找');
  assertIncludes(mainJs, '.project-item', '点击委托目标为 .project-item');
  assertIncludes(mainJs, '已选择项目', '点击后 toast 包含"已选择项目"文本');
});

renderSummary();
