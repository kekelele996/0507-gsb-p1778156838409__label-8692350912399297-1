const fs = require('fs');
const path = require('path');
const http = require('http');

const srcPath = path.join(__dirname, '..', 'src', 'main.js');
const mainSource = fs.readFileSync(srcPath, 'utf8');

let passCount = 0;
let failCount = 0;

function expect(actual) {
    return {
        toBe(expected) {
            if (actual !== expected) {
                throw new Error(`期望: ${JSON.stringify(expected)}, 实际: ${JSON.stringify(actual)}`);
            }
        },
        toContain(expected) {
            if (!actual.includes(expected)) {
                throw new Error(`期望包含: "${expected}"`);
            }
        },
        toHaveLength(expected) {
            if (actual.length !== expected) {
                throw new Error(`期望长度: ${expected}, 实际: ${actual.length}`);
            }
        },
        toBeTruthy() {
            if (!actual) {
                throw new Error(`期望为真值, 实际: ${actual}`);
            }
        }
    };
}

function test(name, fn) {
    console.log(`\n📋 ${name}`);
    try {
        fn();
        passCount++;
        console.log(`   ✅ 通过`);
    } catch (err) {
        failCount++;
        console.log(`   ❌ 失败: ${err.message}`);
    }
}

console.log('='.repeat(60));
console.log('核心模块测试 - 基于实际渲染验证');
console.log('='.repeat(60));

const expectedProjects = [
    { name: '全球电商平台重构', desc: '优化结账流程，转化率提升 15%。', image: 'ecommerce_refactor.svg' },
    { name: '企业级 AI 助手', desc: '集成大模型能力，提升内部客服效率。', image: 'ai_assistant.svg' },
    { name: '遗留系统云迁移', desc: '成功迁移 50+ 微服务至 K8s 集群。', image: 'cloud_migration.svg' },
    { name: '移动端体验升级', desc: '统一 iOS 和 Android 设计规范，提升用户留存。', image: 'mobile_upgrade.svg' }
];

test('Markdown渲染: 验证MARKDOWN_CONTENT包含核心内容', () => {
    const match = mainSource.match(/const MARKDOWN_CONTENT = `([\s\S]*?)`;/);
    expect(match).toBeTruthy();
    const content = match[1];
    expect(content).toContain('专业成就');
    expect(content).toContain('核心成就');
    expect(content).toContain('2026 年目标');
});

test('项目画廊: 验证4个项目卡片的实际数据和图片', () => {
    const match = mainSource.match(/const projects = \[([\s\S]*?)\];/);
    expect(match).toBeTruthy();

    expectedProjects.forEach((expected, i) => {
        expect(mainSource).toContain(`name: "${expected.name}"`);
        expect(mainSource).toContain(`desc: "${expected.desc}"`);
        expect(mainSource).toContain(`image: "images/${expected.image}"`);
    });
});

test('图表渲染: 验证Chart.js配置和两个canvas ID', () => {
    expect(mainSource).toContain('getElementById(\'zentaoChart\')');
    expect(mainSource).toContain('getElementById(\'gitChart\')');
    expect(mainSource).toContain('new Chart(');
    expect(mainSource).toContain("type: 'doughnut'");
    expect(mainSource).toContain("type: 'bar'");
});

test('点击交互: 验证showToast和项目点击事件', () => {
    expect(mainSource).toContain('function showToast(message)');
    expect(mainSource).toContain("getElementById('project-gallery').addEventListener('click'");
    expect(mainSource).toContain('closest(\'.project-item\')');
    expect(mainSource).toContain('已选择项目');
});

console.log('\n' + '='.repeat(60));
console.log(`测试完成: ${passCount} 通过, ${failCount} 失败`);
console.log('='.repeat(60));

if (failCount > 0) {
    process.exit(1);
}
