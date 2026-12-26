/**
 * 栖心 · 浏览器端验收脚本（仅 ?selftest=1 时加载）
 *
 * 使用真实的 DOM 事件走完主要流程，并在 390 / 360 宽度下检查是否出现横向溢出。
 * 每个测试结束后清空本机存储并刷新，所以顺序执行、彼此独立。
 */
import { STORAGE_KEY } from '../js/core.js';

const PROGRESS_KEY = 'qixin-browser-smoke-progress';
const wait = (ms = 30) => new Promise((resolve) => setTimeout(resolve, ms));
let currentTestIndex = 0;

function mark(stage) {
  if (new URLSearchParams(location.search).has('debug')) {
    document.title = `QTEST ${currentTestIndex} · ${String(stage).slice(0, 80)}`;
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function $(selector, root = document) {
  const el = root.querySelector(selector);
  if (!el) throw new Error(`找不到元素：${selector}`);
  return el;
}

function $$(selector, root = document) {
  return [...root.querySelectorAll(selector)];
}

function tap(el) {
  if (!el) throw new Error('tap: 元素不存在');
  mark(`tap ${el.dataset?.action || el.id || el.tagName}`);
  if (typeof el.click === 'function') el.click();
  else el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
}

function tapSelector(selector, root = document) {
  tap($(selector, root));
}

async function tapAndWait(target) {
  const el = typeof target === 'string' ? $(target) : target;
  tap(el);
  await wait();
}

function setInput(selector, value, root = document) {
  const el = $(selector, root);
  mark(`input ${selector}`);
  el.value = String(value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return el;
}

function getState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) throw new Error('本机还没有保存状态');
  return JSON.parse(raw);
}

function text(selector, root = document) {
  return $(selector, root).textContent.replace(/\s+/g, ' ').trim();
}

async function startEmpty() {
  await tapAndWait($('[data-action="onboarding-start"]'));
  assert($('.today-page'), '选择开始后应进入今日页');
}

async function startDemo() {
  await tapAndWait($('[data-action="onboarding-demo"]'));
  assert($('.today-page'), '选择示例后应进入今日页');
}

async function go(route) {
  await tapAndWait($(`[data-action="navigate"][data-route="${route}"]`));
}

let mobileStyle = null;
function setMobileWidth(width) {
  if (!mobileStyle) {
    mobileStyle = document.createElement('style');
    mobileStyle.id = 'selftest-mobile-width';
    document.head.appendChild(mobileStyle);
  }
  mobileStyle.textContent = `#app{width:${width}px!important;max-width:${width}px!important}#bottom-nav{max-width:${width}px!important}.sheet{max-width:${width}px!important}`;
}

function overflowIssues(scopeSelector) {
  const root = $(scopeSelector);
  const rect = root.getBoundingClientRect();
  const issues = [];
  if (root.scrollWidth > root.clientWidth + 1) {
    issues.push(`容器 scrollWidth ${root.scrollWidth} > ${root.clientWidth}`);
  }
  if (root.matches('.sheet')) {
    const body = root.querySelector('.sheet-body');
    if (body && body.scrollWidth > body.clientWidth + 1) {
      issues.push(`sheet-body scrollWidth ${body.scrollWidth} > ${body.clientWidth}`);
    }
  }
  const candidates = $$(
    'button, a, input, textarea, .card, .tl-card, .tool-card, .stat-card, .insight-card, .settings-row, .sheet-head, .sheet-foot, .hero-metrics, .adherence-days, .quality-row, .cycle-flow',
    root,
  );
  for (const el of candidates) {
    if (el.closest('.filter-scroll')) continue;
    if (el.closest('.body-svg')) continue;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    if (r.left < rect.left - 1.5 || r.right > rect.right + 1.5) {
      const cls = typeof el.className === 'string' ? el.className : el.className.baseVal;
      issues.push(`${el.tagName.toLowerCase()}.${cls.split(' ').slice(0, 2).join('.')} 横向超出：${Math.round(r.left)}–${Math.round(r.right)} / ${Math.round(rect.left)}–${Math.round(rect.right)}`);
    }
    if (el.matches('.btn, .stat-card, .text-link, .tag, .filter-pill, .tool-card, .quality-row') && el.scrollWidth > el.clientWidth + 2) {
      const cls = typeof el.className === 'string' ? el.className : el.className.baseVal;
      issues.push(`${el.tagName.toLowerCase()}.${cls.split(' ')[0]} 内容被截：${el.scrollWidth} > ${el.clientWidth}`);
    }
  }
  return issues.slice(0, 6);
}

function assertFits(label, scopeSelector = '#app') {
  const issues = overflowIssues(scopeSelector);
  assert(issues.length === 0, `${label} 出现横向溢出：${issues.join('；')}`);
}

const TESTS = [
  {
    name: '首次进入、示例数据、五个主页面与 390 宽度',
    async fn() {
      assert($('.onboarding'), '首次打开应显示欢迎页');
      assert(document.querySelector('#bottom-nav').hidden, '欢迎页不应显示底部导航');
      assert(document.body.textContent.includes('把感受记下来'), '欢迎页应包含主标题');
      setMobileWidth(390);
      await wait(50);
      assertFitsOrThrow('欢迎页');
      await startDemo();
      let state = getState();
      assert(state.demo === true, '示例模式应标记 demo');
      assert(state.checkins.length >= 20, '示例觉察数据应足够丰富');
      assert(state.meds.length === 2 && state.thoughtRecords.length === 1 && state.activities.length === 2 && state.copingCards.length === 3, '示例数据模块数量不符');
      assert($('.hero--done'), '示例下今日英雄卡应显示已记录状态');
      assert($('.demo-banner'), '示例模式应显示提示条');
      assertFits('示例今日页');

      await go('records');
      assert($('.records-page'), '应进入记录页');
      assert($$('.tl-card--checkin').length === state.checkins.length, '默认觉察时间轴应列出全部觉察');
      assert($$('.filter-pill').length === 4, '记录页应有四个筛选');
      assertFits('记录页');

      await go('insights');
      assert($('.insights-page'), '应进入洞察页');
      assert($('.trend-chart'), '洞察页应渲染趋势图');
      assert($$('.insight-card').length >= 2, '示例数据应产生至少两张线索卡');
      assert($$('.body-insight-card .body-svg').length === 2, '身体热力图应包含正反两面');
      assert($('.adherence-card .adherence-ring'), '洞察页应显示用药环形图');
      assert($$('.stat-card').length === 3, '洞察页应有三个摘要指标');
      assertFits('洞察页 30 天');
      await tapAndWait($('.segmented [data-action="set-insight-range"][data-range="7"]'));
      assert(getState().settings.insightRange === 7, '切换近 7 天后应写回设置');
      assert($('.trend-chart'), '切换 7 天后趋势图应仍然存在');
      assertFits('洞察页 7 天');

      await go('practice');
      assert($('.practice-page'), '应进入练习页');
      assert($$('.tool-card').length === 5, '练习页应有五个工具入口');
      assert($$('.tool-card--wide').length === 1, '想法记录应为宽卡片');
      assert($('.cbt-map'), '练习页应解释 CBT 小地图');
      assertFits('练习页');

      await go('me');
      assert($('.me-page'), '应进入我的页');
      assert($$('.med-manage-item').length === 2, '我的页应列出两项示例用药');
      assert($$('.settings-row').length >= 4, '我的页应有数据与备份入口');
      assertFits('我的页');
    },
  },
  {
    name: '觉察三步向导：保存、清除示例、编辑、删除与键盘关闭',
    async fn() {
      setMobileWidth(390);
      await startDemo();
      await tapAndWait($('.hero-cta[data-action="open-checkin-new"]'));
      assert($('.sheet--checkin'), '应打开觉察向导弹层');
      assert(document.body.textContent.includes('第 1 / 3 步 · 感受'), '应在第 1 步');
      await wait(60);
      assertFits('觉察第 1 步', '.sheet');

      setInput('#checkinMood', 7);
      assert(text('[data-range-out="mood"]') === '7', '整体感受输出应更新为 7');
      assert(text('[data-mood-word]') === '还算平稳', '情绪词应随分数更新');
      setInput('#checkinEnergy', 6);
      setInput('#checkinAnxiety', 2);
      await tapAndWait($('[data-action="toggle-checkin-emotion"][data-value="calm"]'));
      await tapAndWait($('[data-action="toggle-checkin-emotion"][data-value="hopeful"]'));
      assert($$('.sheet .emotion-chip.is-selected').length === 2, '应选中两个情绪词');
      assert(text('.sheet .selection-count') === '2 / 3', '选中计数应为 2 / 3');
      await tapAndWait($('[data-action="checkin-next"]'));
      assert(document.body.textContent.includes('第 2 / 3 步 · 身体'), '应进入第 2 步');
      await wait(50);
      assertFits('觉察第 2 步', '.sheet');

      await tapAndWait($('.sheet .body-svg [data-region="shoulders"]'));
      assert($('[data-body-detail="shoulders"]'), '点击肩部后应出现该部位的详情');
      await tapAndWait($('[data-action="toggle-body-symptom"][data-region="shoulders"][data-value="tight"]'));
      setInput('[data-model="body-intensity"][data-region="shoulders"]', 6);
      assert(text('[data-range-out="body-shoulders"]') === '6', '肩部不适程度输出应为 6');
      await tapAndWait($('[data-action="checkin-body-view"][data-view="back"]'));
      await tapAndWait($('.sheet .body-svg [data-region="lower_back"]'));
      assert($('[data-body-detail="lower_back"]'), '背面点击腰背部后应出现详情');
      assert($$('.body-detail').length === 2, '应选中两个身体部位');
      await wait(40);
      assertFits('觉察第 2 步（两个部位）', '.sheet');
      await tapAndWait($('[data-action="checkin-next"]'));
      assert(document.body.textContent.includes('第 3 / 3 步 · 情境'), '应进入第 3 步');
      await tapAndWait($('[data-action="toggle-checkin-trigger"][data-value="work"]'));
      setInput('#checkinSleepHours', 7.5);
      await tapAndWait($('[data-action="toggle-sleep-quality"][data-value="4"]'));
      setInput('#checkinNote', '今天完成了自测，感觉还不错。');
      await wait(40);
      assertFits('觉察第 3 步', '.sheet');
      await tapAndWait($('[data-action="save-checkin"]'));
      assert(!document.querySelector('.sheet--checkin'), '保存后应关闭向导弹层');
      let state = getState();
      assert(state.demo === false, '保存真实记录时应清除示例模式');
      assert(state.checkins.length === 1, '应只保留一条真实觉察');
      const saved = state.checkins[0];
      assert(saved.mood === 7 && saved.energy === 6 && saved.anxiety === 2, '三步的感受数值应正确保存');
      assert(saved.emotions.includes('calm') && saved.emotions.includes('hopeful'), '情绪词应保存');
      assert(saved.body.length === 2, '两个身体部位应保存');
      const shoulder = saved.body.find((b) => b.region === 'shoulders');
      assert(shoulder && shoulder.intensity === 6 && shoulder.symptoms.includes('tight'), '肩部症状与程度应保存');
      assert(saved.triggers.includes('work') && saved.sleepHours === 7.5 && saved.sleepQuality === 4, '触发因素与睡眠应保存');
      assert(saved.note === '今天完成了自测，感觉还不错。', '备注应保存');
      assert(saved.demo === false, '真实记录不应携带示例标记');
      assert($('.hero--done'), '保存后今日英雄卡应切换为已记录');
      assert(text('.hero-score span') === '7', '今日英雄卡应显示最新的 7 分');
      assert(document.querySelector('.toast')?.textContent.includes('觉察已保存'), '保存后应有确认提示');

      await tapAndWait($('.hero-link[data-action="open-checkin-detail"]'));
      assert($('.sheet--checkinDetail'), '应打开觉察详情');
      assert(document.body.textContent.includes('今天完成了自测'), '详情应包含备注');
      await tapAndWait($('[data-action="open-checkin-edit"]'));
      assert($('.sheet--checkin'), '编辑应重新打开向导');
      setInput('#checkinMood', 6);
      await tapAndWait($('[data-action="checkin-next"]'));
      await tapAndWait($('[data-action="checkin-next"]'));
      await tapAndWait($('[data-action="save-checkin"]'));
      state = getState();
      assert(state.checkins.length === 1, '编辑不应新增重复记录');
      assert(state.checkins[0].mood === 6, '编辑应更新整体感受');
      assert(state.checkins[0].createdAt === saved.createdAt, '编辑应保留原始记录时间');
      assert($('.hero--done') && text('.hero-score span') === '6', '编辑后首页应显示 6 分');

      await tapAndWait($('.hero-link'));
      await tapAndWait($('[data-action="delete-checkin"]'));
      assert($('.sheet--confirm'), '删除前应弹出确认层');
      await tapAndWait('[data-action="confirm-ok"]');
      assert(getState().checkins.length === 0, '确认删除后觉察应为空');
      assert($('.hero--empty'), '删除后应回到空状态');

      await tapAndWait($('.hero-cta[data-action="open-checkin-new"]'));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await wait();
      assert(!document.querySelector('#overlay .sheet'), '按 Escape 应关闭最上层弹层');
    },
  },
  {
    name: '想法记录：必填校验、完整保存、详情、时间轴与删除',
    async fn() {
      setMobileWidth(390);
      await startEmpty();
      await go('practice');
      await tapAndWait($('[data-action="open-thought"]'));
      assert($('.sheet--thoughtList'), '应打开想法记录列表');
      assert(document.body.textContent.includes('还没有想法记录'), '空列表应有空状态');
      await tapAndWait($('[data-action="open-thought-new"]'));
      assert($('.sheet--thought'), '应打开想法编辑器');
      await tapAndWait($('[data-action="save-thought"]'));
      assert($('.sheet--thought'), '空表单保存应停留在编辑器');
      assert(document.body.textContent.includes('先写下发生了什么'), '空表单保存应提示缺失字段');
      assert(getState().thoughtRecords.length === 0, '空表单不应保存记录');

      setInput('#thoughtSituation', '提交报告后，收到一句“这里再改改”，一直没有收到进一步回复。');
      setInput('#thoughtAutomatic', '我肯定写得很差，对方是不是觉得我不够专业。');
      await tapAndWait($('[data-action="toggle-thought-emotion"][data-value="nervous"]'));
      await tapAndWait($('[data-action="toggle-thought-emotion"][data-value="worry"]'));
      setInput('#thoughtBefore', 8);
      setInput('#thoughtEvidenceFor', '对方只回了很短的一句，而且过了一个下午还没有反馈。');
      setInput('#thoughtEvidenceAgainst', '对方平时回复都很简短；上次修改后方案顺利通过。');
      setInput('#thoughtBalanced', '需要修改不代表我很差。信息还不够，我可以先问清具体想调整哪里，再决定下一步。');
      setInput('#thoughtAfter', 4);
      setInput('#thoughtNext', '明天上午发一条消息，确认最希望调整的地方。');
      await wait(50);
      assertFits('想法编辑器', '.sheet');
      assert(document.body.textContent.includes('常见的思维陷阱'), '编辑器应提供思维陷阱提示');
      await tapAndWait($('[data-action="save-thought"]'));
      assert($('.sheet--thoughtDetail'), '保存后应进入想法详情');
      let state = getState();
      assert(state.thoughtRecords.length === 1, '应保存一条想法记录');
      const t = state.thoughtRecords[0];
      assert(t.intensityBefore === 8 && t.intensityAfter === 4, '情绪强度前后值应保存');
      assert(t.emotions.includes('nervous') && t.emotions.includes('worry'), '情绪词应保存');
      assert(t.balancedThought.includes('信息还不够'), '平衡想法应保存');
      assert(document.body.textContent.includes('下降了 4 格'), '详情应显示情绪强度变化');
      await wait(40);
      assertFits('想法详情', '.sheet');
      await tapAndWait($('.sheet [data-action="close-overlay"]'));
      await go('records');
      await tapAndWait($('[data-action="set-record-filter"][data-filter="thought"]'));
      assert($$('.tl-card--thought').length === 1, '想法筛选下应出现一条时间轴记录');
      await tapAndWait($('.tl-card--thought'));
      assert($('.sheet--thoughtDetail'), '点击时间轴想法应打开详情');
      await tapAndWait($('[data-action="delete-thought"]'));
      await tapAndWait('[data-action="confirm-ok"]');
      assert(getState().thoughtRecords.length === 0, '删除想法后应为空');
    },
  },
  {
    name: '行为激活：安排、预期评分、完成记录与实际评分',
    async fn() {
      setMobileWidth(390);
      await startEmpty();
      await go('practice');
      await tapAndWait($('[data-action="open-activity"]'));
      assert($('.sheet--activityList'), '应打开行动列表');
      await tapAndWait($('[data-action="open-activity-new"]'));
      assert($('.sheet--activity'), '应打开行动编辑器');
      setInput('#activityTitle', '下楼散步 10 分钟');
      await tapAndWait($('.sheet [data-action="set-activity-category"][data-value="body"]'));
      assert($('.sheet [data-action="set-activity-category"][data-value="body"]').classList.contains('is-selected'), '分类应选中“身体照顾”');
      setInput('#expPleasure', 6);
      setInput('#expMastery', 5);
      await wait(40);
      assertFits('行动编辑器', '.sheet');
      await tapAndWait($('[data-action="save-activity"]'));
      assert($('.sheet--activityList'), '保存安排后应回到行动列表');
      let state = getState();
      assert(state.activities.length === 1 && state.activities[0].status === 'planned', '应保存一项待尝试行动');
      assert(state.activities[0].title === '下楼散步 10 分钟' && state.activities[0].category === 'body', '行动标题与分类应保存');
      assert(state.activities[0].expectedPleasure === 6 && state.activities[0].expectedMastery === 5, '预期评分应保存');
      await tapAndWait($('.activity-item [data-action="open-activity-complete"]'));
      assert($('.sheet--activityComplete'), '应打开完成记录弹层');
      assert(document.body.textContent.includes('完成了，感觉如何'), '完成弹层应有标题');
      setInput('#donePleasure', 7);
      setInput('#doneMastery', 4);
      setInput('#activityNote', '走到第二圈时，肩膀松了一点。');
      await wait(40);
      assertFits('完成记录弹层', '.sheet');
      await tapAndWait($('[data-action="save-activity-complete"]'));
      state = getState();
      assert(state.activities.length === 1 && state.activities[0].status === 'done', '完成后状态应为 done');
      assert(state.activities[0].actualPleasure === 7 && state.activities[0].actualMastery === 4, '实际评分应保存');
      assert(state.activities[0].completedAt, '完成时间应保存');
      assert($('.activity-item--done'), '列表应显示已完成项目');
      await tapAndWait($('.sheet [data-action="close-overlay"]'));
      await go('records');
      await tapAndWait($('[data-action="set-record-filter"][data-filter="activity"]'));
      assert($$('.tl-card--activity').length === 1, '行动筛选下应出现一条时间轴记录');
      assert(text('.tl-card--activity').includes('已完成'), '时间轴应显示已完成状态');
      await tapAndWait($('.tl-card--activity'));
      assert($('.sheet--activityList'), '点击已完成记录应打开行动列表');
      await tapAndWait($('.sheet [data-action="delete-activity"]'));
      await tapAndWait('[data-action="confirm-ok"]');
      assert(getState().activities.length === 0, '删除行动后应为空');
    },
  },
  {
    name: '应对卡、舒缓呼吸计时器与 5-4-3-2-1 着陆练习',
    async fn() {
      setMobileWidth(390);
      await startEmpty();
      await go('practice');
      await tapAndWait($('[data-action="open-cards"]'));
      assert($('.sheet--cards'), '应打开应对卡弹层');
      setInput('#cardText', '这种感觉会过去，我可以先慢下来，做一件很小的事。');
      await tapAndWait($('[data-action="save-card-text"]'));
      let state = getState();
      assert(state.copingCards.length === 1 && state.copingCards[0].text.includes('这种感觉会过去'), '自定义应对卡应保存');
      assert($$('.coping-card').length === 1, '列表中应出现一张应对卡');
      await tapAndWait($('[data-action="add-card-template"][data-index="0"]'));
      state = getState();
      assert(state.copingCards.length === 2, '使用模板应新增一张应对卡');
      await wait(40);
      assertFits('应对卡弹层', '.sheet');
      await tapAndWait($('.coping-card [data-action="delete-card"]'));
      await tapAndWait('[data-action="confirm-ok"]');
      assert(getState().copingCards.length === 1, '删除一张应对卡后应剩一张');
      await tapAndWait($('.sheet [data-action="close-overlay"]'));

      await tapAndWait($('[data-action="open-breath"]'));
      assert($('.sheet--breath'), '应打开舒缓呼吸弹层');
      assert(text('#breathPhase') === '准备好了吗？', '开始前应显示准备文案');
      await tapAndWait($('.sheet-foot [data-action="toggle-breath"]'));
      await wait(420);
      assert(['吸气', '屏息'].includes(text('#breathPhase')), '开始后应进入吸气或屏息阶段');
      assert(text('.sheet-foot [data-action="toggle-breath"]').includes('暂停'), '运行中按钮应显示暂停');
      assert(/scale\(/.test($('#breathOrb').style.transform), '呼吸圆球应有缩放动画');
      await tapAndWait($('.sheet-foot [data-action="toggle-breath"]'));
      assert(text('#breathPhase') === '已暂停', '暂停后应显示已暂停');
      await tapAndWait($('[data-action="reset-breath"]'));
      assert(text('#breathPhase') === '准备好了吗？', '重置后应回到准备状态');
      await tapAndWait($('[data-action="set-breath-duration"][data-seconds="60"]'));
      assert(text('[data-action="set-breath-duration"][data-seconds="60"]').includes('1 分钟'), '时长切换按钮应工作');
      await tapAndWait($('.sheet [data-action="close-overlay"]'));

      await tapAndWait($('[data-action="open-grounding"]'));
      assert($('.sheet--grounding'), '应打开着陆练习');
      assert(text('.grounding-number') === '5', '着陆练习第 1 步应显示数字 5');
      for (const expected of ['4', '3', '2', '1']) {
        await tapAndWait('[data-action="grounding-next"]');
        assert(text('.grounding-number') === expected, `着陆练习应进入数字 ${expected}`);
      }
      await wait(40);
      assertFits('着陆练习最后一步', '.sheet');
      await tapAndWait('[data-action="grounding-next"]');
      assert(!document.querySelector('#overlay .sheet'), '完成着陆练习后应关闭弹层');
      assert(document.body.textContent.includes('把注意力带回了此刻'), '完成着陆练习后应有提示');
    },
  },
  {
    name: '用药管理：添加两个时间、服用 / 跳过 / 清除打卡、删除计划',
    async fn() {
      setMobileWidth(390);
      await startEmpty();
      await go('me');
      await tapAndWait('[data-action="open-med-new"]');
      assert($('.sheet--med'), '应打开用药编辑器');
      setInput('#medName', '测试用药');
      setInput('#medDose', '1 片');
      await tapAndWait('[data-action="add-med-time"]');
      assert($$('.med-time-row input').length === 2, '添加时间后应有两个时间输入');
      setInput('[data-time-index="1"]', '20:00');
      await tapAndWait('[data-action="add-med-time"]');
      assert($$('.med-time-row input').length === 3, '应可添加第三个时间');
      // 新加入的 12:00 排序后位于中间；移除它，保留自定义的 20:00。
      await tapAndWait('[data-action="remove-med-time"][data-index="1"]');
      assert($$('.med-time-row input').length === 2, '移除时间后应剩两个');
      await wait(40);
      assertFits('用药编辑器', '.sheet');
      await tapAndWait('[data-action="save-med"]');
      assert(!document.querySelector('#overlay .sheet'), '保存用药后应关闭弹层');
      let state = getState();
      assert(state.meds.length === 1, '应保存一项用药计划');
      assert(state.meds[0].name === '测试用药' && state.meds[0].dose === '1 片', '药名与剂量应保存');
      assert(state.meds[0].times.join(',') === '08:00,20:00', '时间应排序并保存为 08:00,20:00');
      assert($$('.med-manage-item').length === 1, '我的页应显示用药计划');
      await go('today');
      assert($$('.dose-row').length === 2, '今日页应显示两个用药时段');
      await tapAndWait($('.dose-row .dose-check'));
      state = getState();
      let keys = Object.keys(state.doseLogs);
      assert(keys.length === 1 && state.doseLogs[keys[0]].status === 'taken', '点击圆圈应记录为已服用');
      assert($('.dose-row').classList.contains('is-taken'), '已服用的行应有对应样式');
      await tapAndWait($('.dose-row .dose-check'));
      state = getState();
      assert(Object.keys(state.doseLogs).length === 0, '再次点击应取消服用记录');

      await tapAndWait($('.dose-row .dose-more'));
      assert($('.sheet--dose'), '应打开单次用药记录弹层');
      await wait(40);
      assertFits('单次用药弹层', '.sheet');
      await tapAndWait('[data-action="set-dose"][data-status="taken"]');
      state = getState();
      keys = Object.keys(state.doseLogs);
      assert(keys.length === 1 && state.doseLogs[keys[0]].status === 'taken', '在弹层里应可记录已服用');
      assert(!document.querySelector('#overlay .sheet'), '记录后应关闭单次用药弹层');

      await tapAndWait($$('.dose-row .dose-more')[1]);
      await tapAndWait('[data-action="set-dose"][data-status="skipped"]');
      state = getState();
      assert(Object.values(state.doseLogs).some((l) => l.status === 'skipped'), '应可记录这次跳过');
      assert($$('.dose-row')[1].classList.contains('is-skipped'), '跳过的行应有对应样式');
      await tapAndWait($$('.dose-row .dose-more')[1]);
      await tapAndWait('[data-action="clear-dose"]');
      state = getState();
      assert(Object.keys(state.doseLogs).length === 1, '清除跳过记录后应只剩一条');

      await go('me');
      await tapAndWait('.med-manage-item [data-action="open-med-edit"]');
      assert($('.sheet--med'), '应打开用药编辑弹层');
      await tapAndWait('[data-action="delete-med"]');
      assert($('.sheet--confirm'), '删除用药前应确认');
      await tapAndWait('[data-action="confirm-ok"]');
      state = getState();
      assert(state.meds.length === 0 && Object.keys(state.doseLogs).length === 0, '删除用药计划应同时清除其打卡记录');
    },
  },
  {
    name: '安全页、无第三方资源、示例加载与清空、再次加载示例',
    async fn() {
      setMobileWidth(390);
      await startEmpty();
      await go('me');
      await tapAndWait('[data-action="open-safety"]');
      assert($('.sheet--safety'), '应打开安全与求助弹层');
      const safetyText = document.body.textContent;
      assert(safetyText.includes('120') && safetyText.includes('110') && safetyText.includes('12356'), '安全页应列出紧急联系方式');
      assert(safetyText.includes('不是医疗器械') && safetyText.includes('不要自行停药'), '安全页应说明边界与用药提醒');
      assert($$('.safety-actions a[href^="tel:"]').length === 3, '应有三个可拨打的号码链接');
      await wait(40);
      assertFits('安全与求助', '.sheet');
      await tapAndWait('.sheet [data-action="close-overlay"]');
      const externalResources = performance
        .getEntriesByType('resource')
        .filter((entry) => new URL(entry.name).origin !== location.origin);
      assert(externalResources.length === 0, `页面不应加载第三方资源：${externalResources.map((e) => e.name).join(', ')}`);

      await tapAndWait('[data-action="load-demo"]');
      assert(getState().demo === true, '从我的页加载示例应标记 demo');
      assert($('.hero--done'), '加载示例后应回到今日页');
      await go('me');
      await tapAndWait('[data-action="clear-all"]');
      await tapAndWait('[data-action="confirm-ok"]');
      let state = getState();
      assert(state.checkins.length === 0 && state.meds.length === 0 && state.thoughtRecords.length === 0, '清空全部后应为空');
      assert(state.onboarded === true, '清空后不应重新要求欢迎页');
      assert($('.hero--empty'), '清空后应回到空状态首页');
      await go('me');
      assert($('[data-action="load-demo"]'), '空状态我的页应可再次加载示例');
    },
  },
  {
    name: '360 宽度回归：欢迎页、今日、洞察、练习、我的、觉察身体步骤',
    async fn() {
      setMobileWidth(360);
      await wait(50);
      assertFits('360 欢迎页');
      await startDemo();
      assertFits('360 今日页');
      await go('insights');
      assert($('.trend-chart'), '360 宽度下洞察图仍应存在');
      assertFits('360 洞察页');
      await go('practice');
      assertFits('360 练习页');
      await go('me');
      assertFits('360 我的页');
      await tapAndWait('[data-action="navigate"][data-route="today"]');
      await tapAndWait($('.hero-cta[data-action="open-checkin-new"]'));
      assert($('.sheet--checkin'), '示例状态下应可打开向导预览');
      await wait(40);
      assertFits('360 觉察第 1 步', '.sheet');
      await tapAndWait('[data-action="checkin-next"]');
      await wait(40);
      assertFits('360 觉察第 2 步', '.sheet');
      await tapAndWait('.sheet [data-action="close-overlay"]');
    },
  },
];

function assertFitsOrThrow(label) {
  assertFits(label);
}

function displayResults(progress) {
  const passed = progress.results.filter((r) => r.ok).length;
  const allOk = passed === progress.results.length;
  const lines = [];
  lines.push(`SELFTEST ${allOk ? 'PASS' : 'FAIL'} ${passed}/${progress.results.length}`);
  for (const r of progress.results) {
    lines.push(`${r.ok ? 'PASS' : 'FAIL'} · ${r.name}`);
    if (!r.ok) lines.push(r.error.split('\n').slice(0, 5).join('\n'));
  }
  const pre = document.createElement('pre');
  pre.id = 'selftest-result';
  pre.style.cssText =
    'position:fixed;inset:0;z-index:99999;margin:0;background:#fffdf8;color:#16312a;padding:20px;overflow:auto;white-space:pre-wrap;font:13px/1.6 Consolas,monospace;';
  pre.textContent = lines.join('\n');
  document.body.appendChild(pre);
  document.title = allOk ? 'SELFTEST PASS' : 'SELFTEST FAIL';
}

async function cleanupForFirstRun() {
  localStorage.removeItem(STORAGE_KEY);
  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((registration) => registration.unregister()));
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => caches.delete(key)));
  } catch (error) {
    // 环境不支持 SW / Cache 时忽略。
  }
}

export async function run() {
  let progress = null;
  try {
    progress = JSON.parse(sessionStorage.getItem(PROGRESS_KEY) || 'null');
  } catch (error) {
    progress = null;
  }
  if (!progress) {
    await cleanupForFirstRun();
    progress = { index: 0, results: [] };
    sessionStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    location.reload();
    return;
  }
  if (progress.index >= TESTS.length) {
    sessionStorage.removeItem(PROGRESS_KEY);
    displayResults(progress);
    return;
  }
  currentTestIndex = progress.index;
  mark('begin');
  const test = TESTS[progress.index];
  let error = null;
  try {
    await test.fn();
  } catch (e) {
    error = e && e.stack ? e.stack : String(e);
  }
  progress.results.push({ name: test.name, ok: !error, error: error || '' });
  progress.index += 1;
  sessionStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  localStorage.removeItem(STORAGE_KEY);
  location.reload();
}
