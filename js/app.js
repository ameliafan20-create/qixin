/**
 * 栖心 · 应用交互层
 * 没有框架和构建步骤：状态 → 渲染 → 事件委托。
 */
import * as C from './core.js';
import {
  icon,
  brandMark,
  bodyFigure,
  emotionChipsPreview,
  trendChart,
  sparkline,
  adherenceRing,
  moodFace,
} from './ui.js';

const TABS = [
  { id: 'today', label: '今日', icon: 'home' },
  { id: 'records', label: '记录', icon: 'book' },
  { id: 'insights', label: '洞察', icon: 'chart' },
  { id: 'practice', label: '练习', icon: 'compass' },
  { id: 'me', label: '我的', icon: 'user' },
];

const RECORD_FILTERS = [
  { id: 'checkin', label: '觉察' },
  { id: 'thought', label: '想法' },
  { id: 'activity', label: '行动' },
  { id: 'dose', label: '用药' },
];

function loadState() {
  try {
    const raw = localStorage.getItem(C.STORAGE_KEY);
    if (!raw) return C.createEmptyState();
    return C.normalizeState(JSON.parse(raw));
  } catch (error) {
    return C.createEmptyState();
  }
}

let state = loadState();
let ui = {
  route: 'today',
  overlay: null,
  checkin: null,
  thought: null,
  activity: null,
  activityDone: null,
  cardDraft: { text: '' },
  med: null,
  breath: null,
  grounding: null,
  confirm: null,
};

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const attr = esc;

function persist() {
  try {
    localStorage.setItem(C.STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    showToast('写入本机存储失败，请检查浏览器是否处于无痕模式或存储空间已满。', 'error');
    return false;
  }
}

function hasAnyData() {
  return (
    state.checkins.length > 0 ||
    state.thoughtRecords.length > 0 ||
    state.activities.length > 0 ||
    state.copingCards.length > 0 ||
    state.meds.length > 0 ||
    Object.keys(state.doseLogs || {}).length > 0
  );
}

function truncate(text, length = 80) {
  const value = String(text || '').replace(/\s+/g, ' ').trim();
  return value.length > length ? `${value.slice(0, length)}…` : value;
}

function percent(value, max) {
  if (!max) return 0;
  return Math.max(0, Math.min(100, (value / max) * 100));
}

function nowIso() {
  return new Date().toISOString();
}

function showToast(message, tone = 'default') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  root.innerHTML = '';
  const el = document.createElement('div');
  el.className = `toast toast--${tone}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `<span class="toast-icon">${icon(tone === 'error' ? 'alert' : 'check')}</span><span>${esc(message)}</span>`;
  root.appendChild(el);
  requestAnimationFrame(() => el.classList.add('is-visible'));
  const timer = setTimeout(() => {
    el.classList.remove('is-visible');
    setTimeout(() => el.remove(), 260);
  }, tone === 'error' ? 4200 : 2800);
  el._timer = timer;
}

function demoBanner() {
  if (!state.demo) return '';
  return `<div class="demo-banner" role="status">
    <span class="demo-badge">示例</span>
    <span class="demo-text">以下为体验数据，开始记录时会自动清除</span>
    <button type="button" class="demo-clear" data-action="clear-demo">清除</button>
  </div>`;
}

function greetingFor(now) {
  const hour = now.getHours();
  if (hour < 5) return '夜深了';
  if (hour < 9) return '早上好';
  if (hour < 12) return '上午好';
  if (hour < 14) return '中午好';
  if (hour < 18) return '下午好';
  return '晚上好';
}

function bodyBrief(body, maxItems = 2) {
  if (!body || !body.length) return '';
  return body
    .slice(0, maxItems)
    .map((item) => {
      const region = C.REGION_MAP[item.region]?.label || item.region;
      const symptom = (item.symptoms || [])
        .slice(0, 1)
        .map((id) => C.SYMPTOM_MAP[id]?.label || id)
        .join('');
      return `${region}${symptom ? ` ${symptom}` : ''} ${item.intensity}/10`;
    })
    .join(' · ');
}

function renderNav() {
  const nav = document.getElementById('bottom-nav');
  if (!nav) return;
  nav.innerHTML = `<div class="nav-inner">${TABS.map(
    (tab) =>
      `<button type="button" class="nav-item${ui.route === tab.id ? ' is-active' : ''}" data-action="navigate" data-route="${tab.id}" ${ui.route === tab.id ? 'aria-current="page"' : ''} aria-label="${tab.label}">
        <span class="nav-icon">${icon(tab.icon)}</span><span class="nav-label">${tab.label}</span>
      </button>`,
  ).join('')}</div>`;
}

// ---------------------------------------------------------------------------
// 首次进入
// ---------------------------------------------------------------------------

function renderOnboarding() {
  return `<section class="onboarding">
    <div class="onboarding-top">
      <div class="brand-lockup">${brandMark(42)}<span class="brand-name">栖心</span></div>
      <span class="onboarding-badge">${icon('lock')} 只存本机</span>
    </div>
    <div class="onboarding-art" aria-hidden="true">
      <div class="art-halo"></div>
      <div class="art-ring"></div>
      <div class="art-sun"></div>
      <div class="art-preview">
        <div class="art-preview-top"><span>今日觉察</span><span class="art-pulse"></span></div>
        <div class="art-preview-score"><strong>6</strong><small>/10</small></div>
        <p class="art-preview-word">还算平稳</p>
        <svg viewBox="0 0 226 58" class="art-wave" aria-hidden="true">
          <defs><linearGradient id="artWaveFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9DBBAD" stop-opacity=".5"/><stop offset="1" stop-color="#9DBBAD" stop-opacity="0"/></linearGradient></defs>
          <path d="M2 46 C24 42 31 33 52 36 S82 47 103 36 S134 21 153 28 S188 32 224 12 L224 58 L2 58 Z" fill="url(#artWaveFill)"/>
          <path d="M2 46 C24 42 31 33 52 36 S82 47 103 36 S134 21 153 28 S188 32 224 12" fill="none" stroke="#F5EFE2" stroke-width="2.3" stroke-linecap="round"/>
          <circle cx="224" cy="12" r="4.2" fill="#EAB28D" stroke="#315C4F" stroke-width="1.6"/>
        </svg>
        <div class="art-tags"><span>平静</span><span>疲惫</span><span>+ 身体</span></div>
      </div>
      <div class="art-leaf">${icon('leaf')}</div>
    </div>
    <div class="onboarding-copy">
      <h1 class="onboarding-title">把感受记下来，<br><span>把自己看明白。</span></h1>
      <p class="onboarding-lead">一款受认知行为疗法启发的日常自我觉察工具。记录情绪、身体与用药，慢慢发现属于你的节律。</p>
      <ul class="onboarding-points">
        <li><span class="point-icon">${icon('shield')}</span><span><strong>只属于你</strong><small>无需注册，数据只保存在这台设备</small></span></li>
        <li><span class="point-icon">${icon('chart')}</span><span><strong>看见节律</strong><small>把情绪、身体与用药放在一起回看</small></span></li>
        <li><span class="point-icon">${icon('leaf')}</span><span><strong>练习新视角</strong><small>想法记录、行为激活与应对卡</small></span></li>
      </ul>
      <button type="button" class="btn btn-primary btn-large onboarding-primary" data-action="onboarding-start">开始，慢慢记录 ${icon('chevronRight')}</button>
      <button type="button" class="btn btn-quiet onboarding-demo" data-action="onboarding-demo">先看看示例数据</button>
      <p class="onboarding-disclaimer">栖心不是医疗器械，不提供诊断或治疗，也不能替代医生、药师或心理咨询师。如你正面临紧急危险，请立即联系当地急救或前往急诊。</p>
    </div>
  </section>`;
}

// ---------------------------------------------------------------------------
// 今日
// ---------------------------------------------------------------------------

function heroEmotionTags(ids) {
  return (ids || [])
    .map((id) => {
      const e = C.EMOTION_MAP[id];
      return e ? `<span class="hero-tag">${e.label}</span>` : '';
    })
    .join('');
}

function renderHero(now, todayItems) {
  if (!todayItems.length) {
    return `<section class="hero hero--empty">
      <div class="hero-deco hero-deco-a"></div><div class="hero-deco hero-deco-b"></div>
      <p class="hero-kicker"><span class="hero-dot"></span>今日觉察</p>
      <h2 class="hero-title">此刻，你感觉<br>怎么样？</h2>
      <p class="hero-desc">花一分钟，给情绪和身体各留一个小小的书签。</p>
      <button type="button" class="hero-cta" data-action="open-checkin-new">开始今日觉察 ${icon('chevronRight')}</button>
    </section>`;
  }
  const latest = [...todayItems].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  const bodyText = bodyBrief(latest.body, 2);
  return `<section class="hero hero--done">
    <div class="hero-deco hero-deco-a"></div><div class="hero-deco hero-deco-b"></div>
    <div class="hero-top">
      <p class="hero-kicker"><span class="hero-dot"></span>今日觉察 · 第 ${todayItems.length} 次</p>
      <button type="button" class="hero-link" data-action="open-checkin-detail" data-id="${attr(latest.id)}">查看 ${icon('chevronRight')}</button>
    </div>
    <div class="hero-main">
      <div>
        <p class="hero-label">整体感受</p>
        <div class="hero-score"><span>${latest.mood}</span><small>/10</small></div>
      </div>
      <div class="hero-mood">
        <span class="hero-word">${C.moodWord(latest.mood)}</span>
        ${moodFace(latest.mood)}
      </div>
    </div>
    <div class="hero-tags">${heroEmotionTags(latest.emotions)}${latest.emotions.length ? '' : '<span class="hero-tag hero-tag--muted">没有选择情绪词</span>'}</div>
    <div class="hero-metrics">
      <div><span>焦虑</span><strong>${latest.anxiety}</strong><small>/10</small></div>
      <div><span>精力</span><strong>${latest.energy}</strong><small>/10</small></div>
      <div><span>睡眠</span><strong>${latest.sleepHours === null ? '—' : latest.sleepHours}</strong><small>${latest.sleepHours === null ? '' : '小时'}</small></div>
    </div>
    ${bodyText ? `<p class="hero-body-note"><span></span>${esc(bodyText)}</p>` : ''}
    <div class="hero-actions">
      <button type="button" class="hero-cta hero-cta--compact" data-action="open-checkin-new">再记一次 ${icon('plus')}</button>
    </div>
  </section>`;
}

function renderDoseRow(dose) {
  const status = dose.log?.status || null;
  const statusLabel = status === 'taken' ? '已服' : status === 'skipped' ? '已跳过' : '待记录';
  return `<div class="dose-row${status ? ` is-${status}` : ''}">
    <button type="button" class="dose-check" data-action="toggle-dose" data-key="${attr(dose.key)}" aria-label="${status === 'taken' ? '取消这次已服用记录' : '标记为已服用'}" aria-pressed="${status === 'taken'}">${status === 'taken' ? icon('check') : status === 'skipped' ? icon('minus') : ''}</button>
    <div class="dose-info">
      <span class="dose-time">${dose.time}</span>
      <span class="dose-name">${esc(dose.med.name)}</span>
      ${dose.med.dose ? `<span class="dose-dose">${esc(dose.med.dose)}</span>` : ''}
    </div>
    <span class="dose-status">${statusLabel}</span>
    <button type="button" class="icon-btn dose-more" data-action="open-dose" data-key="${attr(dose.key)}" aria-label="更多用药记录选项">${icon('more')}</button>
  </div>`;
}

function renderTodayMeds(now) {
  if (!state.meds.length) {
    return `<section class="card med-card med-card--empty">
      <div class="med-empty-copy"><span class="soft-icon">${icon('pill')}</span><div><h2 class="card-title">用药也可以一起记</h2><p>把每天的用药计划放进来，记录会更完整。</p></div></div>
      <button type="button" class="btn btn-soft btn-small" data-action="open-med-new">${icon('plus')} 添加用药</button>
    </section>`;
  }
  const doses = C.getTodayDoses(state, now);
  let content = '';
  if (!doses.length) {
    content = `<p class="card-empty">今天没有需要记录的用药。</p>`;
  } else {
    content = `<div class="dose-list">${doses.map(renderDoseRow).join('')}</div>`;
  }
  return `<section class="card med-card">
    <div class="card-head">
      <div><p class="section-kicker">照顾身体</p><h2 class="card-title">今日用药</h2></div>
      <button type="button" class="text-link" data-action="navigate" data-route="me">管理 ${icon('chevronRight')}</button>
    </div>
    ${content}
    <p class="med-footnote">${icon('info')} 这里只做记录，不代替医嘱。不要自行调整或停药。</p>
  </section>`;
}

function suggestionForToday(todayItems) {
  const latest = todayItems.length
    ? [...todayItems].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0]
    : null;
  if (latest) {
    if (latest.anxiety >= 7) {
      return {
        tool: 'breath',
        accent: 'blue',
        icon: 'wind',
        kicker: '给身体一分钟',
        title: '舒缓呼吸',
        copy: '吸气 4 秒 · 屏息 2 秒 · 呼气 6 秒，把注意力带回此刻。',
        cta: '开始呼吸',
      };
    }
    if (latest.mood <= 4) {
      return {
        tool: 'activity-new',
        accent: 'apricot',
        icon: 'walk',
        kicker: '心情低时，先行动一点点',
        title: '安排一件 5 分钟的小事',
        copy: '不等到有动力才开始。一件很小、很具体的事，也算数。',
        cta: '试试行为激活',
      };
    }
    if ((latest.body || []).length && latest.anxiety < 5) {
      return {
        tool: 'grounding',
        accent: 'sage',
        icon: 'hand',
        kicker: '把注意力带回此刻',
        title: '5-4-3-2-1 着陆练习',
        copy: '当身体不舒服或思绪很满，用五种感官回到当下。',
        cta: '开始练习',
      };
    }
    return {
      tool: 'thought-list',
      accent: 'lavender',
      icon: 'layers',
      kicker: '给脑海里的念头一点空间',
      title: '写一条想法记录',
      copy: '把自动冒出来的念头写下来，看看支持与不支持它的事实。',
      cta: '打开练习',
    };
  }
  const dayIndex = new Date().getDate() % 3;
  const gentle = [
    {
      tool: 'breath',
      accent: 'blue',
      icon: 'wind',
      kicker: '给身体一分钟',
      title: '舒缓呼吸',
      copy: '吸气 4 秒 · 屏息 2 秒 · 呼气 6 秒。',
      cta: '开始呼吸',
    },
    {
      tool: 'grounding',
      accent: 'sage',
      icon: 'hand',
      kicker: '把注意力带回此刻',
      title: '5-4-3-2-1 着陆练习',
      copy: '用五种感官，慢慢回到此时此地。',
      cta: '开始练习',
    },
    {
      tool: 'thought-list',
      accent: 'lavender',
      icon: 'layers',
      kicker: '认识一个 CBT 小练习',
      title: '想法记录',
      copy: '想法不是事实。练习看见它，再找一个更平衡的说法。',
      cta: '去看看',
    },
  ];
  return gentle[dayIndex];
}

function renderSuggestion(todayItems) {
  const s = suggestionForToday(todayItems);
  return `<button type="button" class="nudge-card nudge-card--${s.accent}" data-action="open-tool" data-tool="${s.tool}">
    <span class="nudge-icon">${icon(s.icon)}</span>
    <span class="nudge-copy"><span class="nudge-kicker">${s.kicker}</span><strong>${s.title}</strong><small>${s.copy}</small><span class="nudge-cta">${s.cta} ${icon('chevronRight')}</span></span>
  </button>`;
}

function renderWeekPreview(now) {
  const keys = C.rangeKeys(C.dateKey(now), 7);
  const series = C.dailySeries(state.checkins, keys);
  const recorded = series.filter((s) => s.mood !== null);
  if (!recorded.length) return '';
  const avg = C.round1(C.average(recorded.map((s) => s.mood)));
  return `<section class="card week-card">
    <div class="week-copy">
      <p class="section-kicker">这一周</p>
      <h2 class="card-title">你的情绪天气</h2>
      <div class="week-stats">
        <div><strong>${avg}</strong><span>平均整体感受</span></div>
        <div><strong>${recorded.length}<small> 天</small></strong><span>留下记录</span></div>
      </div>
      <button type="button" class="text-link" data-action="navigate" data-route="insights">查看趋势 ${icon('chevronRight')}</button>
    </div>
    <div class="week-spark"><span>7 天走势</span>${sparkline(series)}</div>
  </section>`;
}

function renderToday() {
  const now = new Date();
  const today = C.dateKey(now);
  const todayItems = state.checkins.filter((c) => C.dateKey(new Date(c.createdAt)) === today);
  return `<section class="page today-page">
    <header class="today-head">
      <div>
        <p class="eyebrow">${esc(C.shortDateWithWeekday(today))}</p>
        <h1 class="page-title">${greetingFor(now)}，慢慢来。</h1>
      </div>
      <div class="today-mark" aria-hidden="true">${brandMark(44)}</div>
    </header>
    ${demoBanner()}
    ${renderHero(now, todayItems)}
    ${renderTodayMeds(now)}
    ${renderSuggestion(todayItems)}
    ${renderWeekPreview(now)}
    <p class="home-safety"><button type="button" class="text-link text-link--muted" data-action="open-safety">${icon('shield')} 需要立即帮助？</button></p>
  </section>`;
}

// ---------------------------------------------------------------------------
// 记录时间轴
// ---------------------------------------------------------------------------

function moodPillClass(mood) {
  if (mood <= 3) return 'is-low';
  if (mood <= 6) return 'is-mid';
  return 'is-high';
}

function checkinTimelineCard(c) {
  const time = C.timeHM(c.createdAt);
  const brief = bodyBrief(c.body, 2);
  return `<button type="button" class="tl-card tl-card--checkin" data-action="open-checkin-detail" data-id="${attr(c.id)}">
    <span class="tl-top"><span class="tl-time">${time}</span><span class="mood-pill ${moodPillClass(c.mood)}">${c.mood}/10 · ${C.moodWord(c.mood)}</span></span>
    ${c.emotions.length ? `<span class="tl-tags">${emotionChipsPreview(c.emotions)}</span>` : ''}
    ${c.note ? `<span class="tl-note">${esc(truncate(c.note, 110))}</span>` : `<span class="tl-note tl-note--muted">没有写下文字，只留下了此刻的感受。</span>`}
    ${brief ? `<span class="tl-context">${icon('heart')} ${esc(brief)}</span>` : ''}
    <span class="tl-foot"><span>焦虑 ${c.anxiety} · 精力 ${c.energy}</span><span class="tl-open">查看 ${icon('chevronRight')}</span></span>
  </button>`;
}

function thoughtTimelineCard(t) {
  return `<button type="button" class="tl-card tl-card--thought" data-action="open-thought-detail" data-id="${attr(t.id)}">
    <span class="tl-top"><span class="tl-kind">${icon('layers')} 想法记录</span><span class="tl-time">${C.timeHM(t.createdAt)}</span></span>
    <span class="tl-title">${esc(truncate(t.situation || '（未填写情境）', 68))}</span>
    ${t.balancedThought ? `<span class="tl-quote">“${esc(truncate(t.balancedThought, 96))}”</span>` : `<span class="tl-note tl-note--muted">还没有写下更平衡的说法。</span>`}
    <span class="tl-foot"><span class="shift-chip">情绪强度 ${t.intensityBefore} → ${t.intensityAfter}</span><span class="tl-open">查看 ${icon('chevronRight')}</span></span>
  </button>`;
}

function activityTimelineCard(a) {
  const category = C.ACTIVITY_CATEGORY_MAP[a.category] || C.ACTIVITY_CATEGORY_MAP.other;
  const done = a.status === 'done';
  return `<button type="button" class="tl-card tl-card--activity" data-action="${done ? 'open-activity' : 'open-activity-complete'}" data-id="${attr(a.id)}">
    <span class="tl-top"><span class="tl-kind" style="color:${category.color}">${icon('walk')} ${esc(category.label)}</span><span class="status-pill ${done ? 'is-done' : 'is-planned'}">${done ? '已完成' : '待尝试'}</span></span>
    <span class="tl-title">${esc(a.title || '（未命名行动）')}</span>
    <span class="tl-note">${done ? `实际：愉悦 ${a.actualPleasure ?? '—'}/10 · 掌控 ${a.actualMastery ?? '—'}/10` : `预期：愉悦 ${a.expectedPleasure}/10 · 掌控 ${a.expectedMastery}/10 · ${esc(C.shortDate(a.date))}${a.time ? ` ${a.time}` : ''}`}</span>
    ${done && a.note ? `<span class="tl-quote">“${esc(truncate(a.note, 80))}”</span>` : ''}
    <span class="tl-foot"><span>${done ? `${esc(C.shortDate(C.dateKey(new Date(a.completedAt || a.createdAt))))} 完成` : '点按记录完成后的感受'}</span><span class="tl-open">${done ? '查看全部' : '记录完成'} ${icon('chevronRight')}</span></span>
  </button>`;
}

function doseTimelineCard(event) {
  const taken = event.status === 'taken';
  return `<button type="button" class="tl-card tl-card--dose" data-action="open-dose" data-key="${attr(event.key)}">
    <span class="tl-top"><span class="tl-time">${event.time}</span><span class="status-pill ${taken ? 'is-done' : 'is-skipped'}">${taken ? '已服用' : '已跳过'}</span></span>
    <span class="tl-title">${esc(event.med.name)}${event.med.dose ? ` · ${esc(event.med.dose)}` : ''}</span>
    <span class="tl-foot"><span>用药记录</span><span class="tl-open">修改 ${icon('chevronRight')}</span></span>
  </button>`;
}

function buildEvents(filter) {
  const events = [];
  if (filter === 'checkin') {
    for (const c of state.checkins) {
      events.push({
        key: C.dateKey(new Date(c.createdAt)),
        ts: new Date(c.createdAt).getTime(),
        html: checkinTimelineCard(c),
      });
    }
  } else if (filter === 'thought') {
    for (const t of state.thoughtRecords) {
      events.push({
        key: C.dateKey(new Date(t.createdAt)),
        ts: new Date(t.createdAt).getTime(),
        html: thoughtTimelineCard(t),
      });
    }
  } else if (filter === 'activity') {
    for (const a of state.activities) {
      const key =
        a.status === 'done' && a.completedAt
          ? C.dateKey(new Date(a.completedAt))
          : a.date;
      const at = new Date(`${a.date}T${a.time || '09:00'}:00`).getTime();
      events.push({ key, ts: Number.isFinite(at) ? at : Date.now(), html: activityTimelineCard(a) });
    }
  } else if (filter === 'dose') {
    for (const [key, log] of Object.entries(state.doseLogs || {})) {
      const parsed = C.parseDoseKey(key);
      const med = state.meds.find((m) => m.id === parsed.medId);
      if (!med) continue;
      const at = new Date(log.at).getTime();
      events.push({
        key: parsed.date,
        ts: Number.isFinite(at) ? at : new Date(`${parsed.date}T${parsed.time}:00`).getTime(),
        html: doseTimelineCard({ key, time: parsed.time, status: log.status, med }),
      });
    }
  }
  return events.sort((a, b) => b.ts - a.ts);
}

function emptyTimeline(filter) {
  const copy = {
    checkin: ['还没有觉察记录', '从一次一分钟的记录开始。', 'open-checkin-new', '开始今日觉察'],
    thought: ['还没有想法记录', '把脑海里自动冒出的那句话写下来，就是一个开始。', 'open-thought-new', '写一条想法记录'],
    activity: ['还没有行动安排', '选一件 5 分钟就能开始的小事，先不等到有动力。', 'open-activity-new', '安排一件小事'],
    dose: ['还没有用药记录', '先在「我的」里添加你的用药计划。', 'navigate', '去添加用药'],
  }[filter];
  return `<div class="empty-block">
    <span class="empty-icon">${icon(filter === 'checkin' ? 'book' : filter === 'thought' ? 'layers' : filter === 'activity' ? 'walk' : 'pill')}</span>
    <h2>${copy[0]}</h2><p>${copy[1]}</p>
    <button type="button" class="btn btn-primary btn-small" data-action="${copy[2]}" ${filter === 'dose' ? 'data-route="me"' : ''}>${filter === 'dose' ? '去「我的」' : copy[3]} ${icon('chevronRight')}</button>
  </div>`;
}

function renderRecords() {
  const filter = state.settings.recordsFilter;
  const counts = {
    checkin: state.checkins.length,
    thought: state.thoughtRecords.length,
    activity: state.activities.length,
    dose: Object.keys(state.doseLogs || {}).length,
  };
  const events = buildEvents(filter);
  const groups = [];
  for (const event of events) {
    const last = groups[groups.length - 1];
    if (last && last.key === event.key) last.items.push(event);
    else groups.push({ key: event.key, items: [event] });
  }
  const today = C.dateKey(new Date());
  return `<section class="page records-page">
    <header class="page-head">
      <p class="eyebrow">回看</p>
      <h1 class="page-title">记录</h1>
      <p class="page-sub">每一个被看见的瞬间，都在慢慢拼出你的节律。</p>
    </header>
    ${demoBanner()}
    <div class="filter-scroll" role="tablist" aria-label="记录类型">
      ${RECORD_FILTERS.map(
        (f) =>
          `<button type="button" role="tab" aria-selected="${filter === f.id ? 'true' : 'false'}" class="filter-pill${filter === f.id ? ' is-active' : ''}" data-action="set-record-filter" data-filter="${f.id}">${f.label}<span>${counts[f.id]}</span></button>`,
      ).join('')}
    </div>
    ${
      groups.length
        ? `<div class="timeline">${groups
            .map(
              (group) =>
                `<div class="timeline-group"><h2 class="timeline-day">${esc(C.relativeDayLabel(group.key, today))}<span>${group.items.length} 条</span></h2><div class="timeline-items">${group.items.map((e) => e.html).join('')}</div></div>`,
            )
            .join('')}</div>`
        : emptyTimeline(filter)
    }
  </section>`;
}

// ---------------------------------------------------------------------------
// 洞察
// ---------------------------------------------------------------------------

function fmtAvg(value) {
  return value === null || value === undefined || !Number.isFinite(Number(value)) ? '—' : Number(value).toFixed(1);
}

function renderMedAdherence(now) {
  if (!state.meds.length) {
    return `<section class="card adherence-card adherence-card--empty">
      <div class="card-head"><div><p class="section-kicker">用药</p><h2 class="card-title">用药记录</h2></div></div>
      <p class="card-empty">添加你的用药计划后，这里会显示近 7 天的记录情况。</p>
      <button type="button" class="btn btn-soft btn-small" data-action="open-med-new">${icon('plus')} 添加用药</button>
    </section>`;
  }
  const dayKeys = C.rangeKeys(C.dateKey(now), 7);
  const ad = C.computeAdherence(state.meds, state.doseLogs, dayKeys, now);
  const dots = dayKeys
    .map((key) => {
      const d = ad.byDay[key];
      let dotClass = 'is-empty';
      if (d.scheduled > 0) {
        if (d.taken === d.scheduled) dotClass = 'is-full';
        else if (d.taken > 0) dotClass = 'is-partial';
        else if (d.skipped > 0) dotClass = 'is-skipped';
        else dotClass = 'is-none';
      }
      return `<div class="adherence-day"><span class="adherence-dot ${dotClass}" title="${esc(C.shortDate(key))}：已服 ${d.taken} / 应记 ${d.scheduled}"></span><small>${C.weekdayLabel(key).replace('周', '')}</small></div>`;
    })
    .join('');
  return `<section class="card adherence-card">
    <div class="card-head">
      <div><p class="section-kicker">用药</p><h2 class="card-title">近 7 天用药记录</h2></div>
      <button type="button" class="text-link" data-action="navigate" data-route="me">管理 ${icon('chevronRight')}</button>
    </div>
    <div class="adherence-main">
      <div class="med-ring">
        ${adherenceRing(ad.rate)}
        <div class="med-ring-text"><strong>${C.formatRate(ad.rate)}</strong><span>已记录服用</span></div>
      </div>
      <div class="adherence-side">
        <div class="med-counts">
          <div><strong>${ad.taken}</strong><span>已服用</span></div>
          <div><strong>${ad.skipped}</strong><span>已跳过</span></div>
          <div><strong>${ad.unrecorded}</strong><span>未记录</span></div>
        </div>
        <div class="adherence-days">${dots}</div>
      </div>
    </div>
    ${ad.scheduled === 0 ? `<p class="card-empty card-empty--small">${ad.pending > 0 ? '今天还没有到记录的用药时间。' : '近 7 天没有到期的用药时段。'}</p>` : ''}
    <p class="med-footnote">${icon('info')} 仅统计已到时间、应当记录的时段；未记录不等于漏服。若经常漏服或感觉不适，请咨询医生或药师，不要自行调整或停药。</p>
  </section>`;
}

function renderEmotionStats(inRange) {
  const emotions = C.emotionStats(inRange);
  if (!emotions.length) return '';
  const top = emotions.slice(0, 6);
  const max = top[0].count || 1;
  return `<section class="card emotion-stat-card">
    <div class="card-head"><div><p class="section-kicker">情绪词汇</p><h2 class="card-title">你常这样形容自己</h2></div></div>
    <div class="bar-list">
      ${top
        .map((e) => {
          const g = C.EMOTION_GROUP_MAP[e.group] || C.EMOTION_GROUP_MAP.other;
          return `<div class="bar-row"><div class="bar-label"><span>${esc(e.label)}</span><small>${e.count} 次</small></div><div class="bar-track"><i style="width:${percent(e.count, max)}%;background:${g.color}"></i></div></div>`;
        })
        .join('')}
    </div>
    <p class="card-note">情绪词来自你每次记录时的主动选择。</p>
  </section>`;
}

function renderTriggerStats(inRange) {
  const triggers = C.triggerStats(inRange).slice(0, 5);
  if (!triggers.length) return '';
  return `<section class="card trigger-card">
    <div class="card-head"><div><p class="section-kicker">情境线索</p><h2 class="card-title">什么情境常被记下？</h2></div></div>
    <div class="trigger-list">
      ${triggers
        .map(
          (t) => `<div class="trigger-row">
            <div class="trigger-label"><span>${esc(t.label)}</span><small>${t.count} 次</small></div>
            <div class="trigger-bar-wrap"><div class="trigger-bar"><i style="width:${percent(t.avgMood ?? 0, 10)}%"></i></div><strong>${fmtAvg(t.avgMood)}</strong></div>
          </div>`,
        )
        .join('')}
    </div>
    <p class="card-note">数字是记录到该因素时的平均整体感受（0–10）。样本较少时请谨慎看待；相关不等于因果。</p>
  </section>`;
}

function renderBodyInsights(inRange) {
  const stats = C.bodyStats(inRange);
  const comparison = C.bodyMoodComparison(inRange);
  const parts = [];
  if (comparison.withBodyDays || comparison.withoutBodyDays) {
    const withWidth = comparison.withBodyAvg === null ? 0 : percent(comparison.withBodyAvg, 10);
    const withoutWidth = comparison.withoutBodyAvg === null ? 0 : percent(comparison.withoutBodyAvg, 10);
    parts.push(`<section class="card compare-card">
      <div class="card-head"><div><p class="section-kicker">身心线索</p><h2 class="card-title">身体感受与情绪</h2></div></div>
      <div class="compare-list">
        <div class="compare-row"><div class="compare-label"><span>有身体不适记录</span><small>${comparison.withBodyDays} 天</small></div><div class="compare-bar"><i class="is-apricot" style="width:${withWidth}%"></i></div><strong>${fmtAvg(comparison.withBodyAvg)}</strong></div>
        <div class="compare-row"><div class="compare-label"><span>没有这类记录</span><small>${comparison.withoutBodyDays} 天</small></div><div class="compare-bar"><i class="is-sage" style="width:${withoutWidth}%"></i></div><strong>${fmtAvg(comparison.withoutBodyAvg)}</strong></div>
      </div>
      ${comparison.withBodyDays < 3 || comparison.withoutBodyDays < 3 ? `<p class="card-empty card-empty--small">两类日子都再多记录几天，对照会更有参考价值。</p>` : ''}
      <p class="card-note">这是同一段时间里同时出现的模式，不是因果结论，也不能用来诊断。</p>
    </section>`);
  }
  if (stats.regions.length) {
    const heat = Object.fromEntries(stats.regions.map((r) => [r.id, r.avg]));
    parts.push(`<section class="card body-insight-card">
      <div class="card-head"><div><p class="section-kicker">身体信号</p><h2 class="card-title">不舒服常出现在哪里？</h2></div></div>
      <div class="heat-layout">
        <div class="heat-figures">
          <div class="heat-figure"><span>正面</span>${bodyFigure('front', { heat })}</div>
          <div class="heat-figure"><span>背面</span>${bodyFigure('back', { heat })}</div>
        </div>
        <div class="heat-side">
          <div class="heat-regions">
            ${stats.regions
              .slice(0, 4)
              .map(
                (r) => `<div class="heat-row"><span class="heat-name">${esc(r.label)}</span><span class="heat-meta">${r.count} 次 · 平均 ${fmtAvg(r.avg)}</span></div>`,
              )
              .join('')}
          </div>
          ${stats.symptoms.length ? `<div class="symptom-preview"><span>常记录的感受</span><div class="tag-wrap">${stats.symptoms.slice(0, 4).map((s) => `<span class="tag tag--plain">${esc(s.label)}</span>`).join('')}</div></div>` : ''}
        </div>
      </div>
      <p class="card-note">颜色越深，表示这段时间该部位记录的不适程度越高。若不适持续、加重或影响日常生活，建议及时就医。</p>
    </section>`);
  }
  return parts.join('');
}

function renderInsightCards(inRange) {
  const cards = C.buildInsightCards(inRange);
  if (!cards.length) return '';
  const icons = { body: 'heart', trigger: 'sparkles', emotion: 'leaf' };
  return `<section class="insight-cards">
    <div class="section-title-row"><h2 class="section-title">这段时间的小线索</h2><span class="section-hint">只是观察，不是结论</span></div>
    ${cards
      .map(
        (card) => `<article class="insight-card insight-card--${card.tone}">
          <span class="insight-card-icon">${icon(icons[card.id] || 'sparkles')}</span>
          <div><h3>${esc(card.title)}</h3><p>${esc(card.text)}</p><small>${esc(card.note || '')}</small></div>
        </article>`,
      )
      .join('')}
  </section>`;
}

function renderInsights() {
  const now = new Date();
  const today = C.dateKey(now);
  const range = state.settings.insightRange;
  const keys = C.rangeKeys(today, range);
  const series = C.dailySeries(state.checkins, keys);
  const inRange = C.checkinsInRange(state.checkins, keys[0], today);
  const hasData = inRange.length > 0;
  const moodAvg = C.round1(C.average(series.map((s) => s.mood)));
  const anxietyAvg = C.round1(C.average(series.map((s) => s.anxiety)));
  const daysRecorded = series.filter((s) => s.count > 0).length;
  const prevKeys = C.rangeKeys(C.addDays(keys[0], -1), range);
  const prevSeries = C.dailySeries(state.checkins, prevKeys);
  const prevMood = C.round1(C.average(prevSeries.map((s) => s.mood)));
  const delta = moodAvg !== null && prevMood !== null ? C.round1(moodAvg - prevMood) : null;
  const deltaClass = delta === null ? 'is-flat' : delta > 0.05 ? 'is-up' : delta < -0.05 ? 'is-down' : 'is-flat';
  const deltaLabel =
    delta === null
      ? `较前 ${range} 天 —`
      : `较前 ${range} 天 ${delta > 0 ? '+' : ''}${delta.toFixed(1)}`;
  return `<section class="page insights-page">
    <header class="page-head">
      <p class="eyebrow">回望</p>
      <h1 class="page-title">洞察</h1>
      <p class="page-sub">不急着解释一切，只是看看这段时间发生了什么。</p>
    </header>
    ${demoBanner()}
    <div class="segmented" role="group" aria-label="洞察时间范围">
      ${[7, 30].map((d) => `<button type="button" class="${range === d ? 'is-active' : ''}" data-action="set-insight-range" data-range="${d}" aria-pressed="${range === d}">近 ${d} 天</button>`).join('')}
    </div>
    ${
      hasData
        ? `<div class="stat-grid">
            <div class="stat-card"><span class="stat-label">平均整体感受</span><strong>${fmtAvg(moodAvg)}</strong><span class="stat-delta ${deltaClass}">${delta !== null ? icon(delta >= 0 ? 'arrowUp' : 'arrowDown') : ''}${deltaLabel}</span></div>
            <div class="stat-card"><span class="stat-label">平均焦虑</span><strong>${fmtAvg(anxietyAvg)}</strong><span class="stat-delta is-flat">0–10，越低越平稳</span></div>
            <div class="stat-card"><span class="stat-label">留下记录</span><strong>${daysRecorded}<small> 天</small></strong><span class="stat-delta is-flat">共 ${inRange.length} 次觉察</span></div>
          </div>
          <section class="card trend-card">
            <div class="card-head">
              <div><p class="section-kicker">每日趋势</p><h2 class="card-title">情绪天气图</h2></div>
              <div class="chart-legend"><span><i class="legend-dot legend-dot--mood"></i>整体感受</span><span><i class="legend-dot legend-dot--anxiety"></i>焦虑</span></div>
            </div>
            ${trendChart(series, range)}
            <p class="card-note">同一个圆点表示当天所有觉察的平均值。没有记录的日子不会补成 0 分。</p>
          </section>
          ${renderInsightCards(inRange)}
          ${renderBodyInsights(inRange)}
          ${renderEmotionStats(inRange)}
          ${renderTriggerStats(inRange)}`
        : `<div class="empty-block insight-empty">
            <span class="empty-icon">${icon('chart')}</span>
            <h2>还没有可回看的记录</h2>
            <p>在「今日」记下一次觉察。几天之后，这里会慢慢出现属于你的趋势与线索。</p>
            <button type="button" class="btn btn-primary btn-small" data-action="open-checkin-new">去记录一次 ${icon('chevronRight')}</button>
          </div>`
    }
    ${renderMedAdherence(now)}
  </section>`;
}

// ---------------------------------------------------------------------------
// 练习
// ---------------------------------------------------------------------------

function renderPractice() {
  const doneActivities = state.activities.filter((a) => a.status === 'done').length;
  return `<section class="page practice-page">
    <header class="page-head">
      <p class="eyebrow">练习</p>
      <h1 class="page-title">给想法和行动<br>一点新的可能。</h1>
      <p class="page-sub">不是要“想开点”，而是练习看见想法、照顾需要、迈出一小步。</p>
    </header>
    ${demoBanner()}
    <section class="cbt-map">
      <div class="cbt-map-top"><span class="cbt-badge">CBT 小地图</span><span class="cbt-map-note">想法、情绪、身体与行动会互相影响</span></div>
      <div class="cycle-flow" aria-label="认知行为疗法的小模型：情境影响想法，想法影响情绪、身体和行动">
        <span>情境</span><i>${icon('chevronRight')}</i><span>想法</span><i>${icon('chevronRight')}</i><span>情绪 · 身体</span><i>${icon('chevronRight')}</i><span>行动</span>
      </div>
      <p>我们无法控制所有情境，却可以练习看见自动冒出的念头，照顾身体，并选择接下来的一小步。</p>
    </section>
    <div class="tool-grid">
      <button type="button" class="tool-card tool-card--wide tool-card--thought" data-action="open-thought">
        <span class="tool-card-top"><span class="tool-icon">${icon('layers')}</span><span class="tool-arrow">${icon('chevronRight')}</span></span>
        <span class="tool-kicker">CBT · 认知重评</span>
        <h2>想法记录</h2>
        <p>把自动冒出的念头写下来，像侦探一样看看支持与不支持它的事实，再找一个更平衡的说法。</p>
        <span class="tool-meta">${state.thoughtRecords.length} 条记录 · 查看 / 新建 ${icon('chevronRight')}</span>
      </button>
      <button type="button" class="tool-card tool-card--activity" data-action="open-activity">
        <span class="tool-card-top"><span class="tool-icon">${icon('walk')}</span><span class="tool-arrow">${icon('chevronRight')}</span></span>
        <span class="tool-kicker">行为激活</span>
        <h2>一小步</h2>
        <p>不等有动力才开始。安排一件很小、很具体的事，记录它带来的真实感受。</p>
        <span class="tool-meta">${doneActivities} 件完成 · 已安排 ${state.activities.length} 件</span>
      </button>
      <button type="button" class="tool-card tool-card--breath" data-action="open-breath">
        <span class="tool-card-top"><span class="tool-icon">${icon('wind')}</span><span class="tool-arrow">${icon('chevronRight')}</span></span>
        <span class="tool-kicker">身体调节</span>
        <h2>舒缓呼吸</h2>
        <p>4 秒吸气、2 秒停顿、6 秒呼气，让呼气和注意力慢慢变长。</p>
        <span class="tool-meta">约 1–5 分钟</span>
      </button>
      <button type="button" class="tool-card tool-card--cards" data-action="open-cards">
        <span class="tool-card-top"><span class="tool-icon">${icon('message')}</span><span class="tool-arrow">${icon('chevronRight')}</span></span>
        <span class="tool-kicker">预先准备</span>
        <h2>应对卡</h2>
        <p>把平静时相信的话写下来，留给以后需要它的自己。</p>
        <span class="tool-meta">${state.copingCards.length} 张卡片</span>
      </button>
      <button type="button" class="tool-card tool-card--grounding" data-action="open-grounding">
        <span class="tool-card-top"><span class="tool-icon">${icon('hand')}</span><span class="tool-arrow">${icon('chevronRight')}</span></span>
        <span class="tool-kicker">回到当下</span>
        <h2>5-4-3-2-1 着陆</h2>
        <p>当思绪很满或身体不舒服，用五种感官把自己带回此时此地。</p>
        <span class="tool-meta">五步 · 约 3 分钟</span>
      </button>
    </div>
    <div class="practice-note">${icon('shield')}<p>这些是自我觉察和情绪调节的自助练习，不是心理治疗。若情绪持续影响睡眠、工作或关系，或你有伤害自己的想法，请尽快联系精神科 / 心理科、注册心理咨询师，或当地紧急援助。</p></div>
  </section>`;
}

// ---------------------------------------------------------------------------
// 我的 / 设置
// ---------------------------------------------------------------------------

function renderMedManageItem(med) {
  return `<div class="med-manage-item">
    <span class="med-manage-icon">${icon('pill')}</span>
    <div class="med-manage-body">
      <h3>${esc(med.name)}${med.dose ? `<span>${esc(med.dose)}</span>` : ''}</h3>
      <div class="med-time-row">${med.times.map((t) => `<span class="time-chip">${icon('clock')}${t}</span>`).join('')}</div>
      ${med.note ? `<p class="med-note">${esc(truncate(med.note, 60))}</p>` : ''}
    </div>
    <button type="button" class="icon-btn" data-action="open-med-edit" data-id="${attr(med.id)}" aria-label="编辑 ${attr(med.name)}">${icon('edit')}</button>
  </div>`;
}

function settingsRow(action, iconName, title, subtitle, options = {}) {
  return `<button type="button" class="settings-row${options.danger ? ' is-danger' : ''}" data-action="${action}" ${options.attrs || ''}>
    <span class="settings-icon">${icon(iconName)}</span>
    <span class="settings-text"><strong>${title}</strong><small>${subtitle}</small></span>
    ${icon('chevronRight', 'settings-chevron')}
  </button>`;
}

function renderMe() {
  const canTryDemo = !state.demo && !hasAnyData();
  return `<section class="page me-page">
    <header class="page-head">
      <p class="eyebrow">本机空间</p>
      <h1 class="page-title">我的</h1>
    </header>
    ${demoBanner()}
    <section class="profile-card">
      <div class="profile-top">
        ${brandMark(54)}
        <div><p class="section-kicker">本地模式</p><h2>你的记录，只在这台设备</h2><p>无需账号，不上传到云端。</p></div>
      </div>
      <div class="profile-stats">
        <div><strong>${C.recordingDays(state.checkins)}</strong><span>觉察天数</span></div>
        <div><strong>${state.checkins.length}</strong><span>觉察次数</span></div>
        <div><strong>${state.thoughtRecords.length}</strong><span>想法记录</span></div>
      </div>
    </section>

    <section class="me-section">
      <div class="section-title-row"><h2 class="section-title">用药管理</h2><button type="button" class="text-link" data-action="open-med-new">${icon('plus')} 添加</button></div>
      ${state.meds.length ? `<div class="med-manage-list">${state.meds.map(renderMedManageItem).join('')}</div>` : `<div class="mini-empty"><span>${icon('pill')}</span><p>还没有添加用药计划。可以把每天固定服用的药物放进来。</p></div>`}
      <div class="settings-card settings-card--tight">
        ${settingsRow('export-ics', 'calendar', '导出用药提醒到日历', '生成每日重复的 .ics 日历文件')}
      </div>
      <p class="settings-footnote">提醒由系统日历发出。请按医生或药师指导服用，不要自行调整或停药。</p>
    </section>

    <section class="me-section">
      <div class="section-title-row"><h2 class="section-title">数据与备份</h2><span class="section-hint">都在本机完成</span></div>
      <div class="settings-card">
        ${settingsRow('export-json', 'download', '导出完整备份', 'JSON 文件，可重新导入恢复全部记录')}
        ${settingsRow('export-csv', 'book', '导出觉察表（CSV）', '方便自己用表格查看，或与专业人员沟通')}
        ${settingsRow('import-json', 'upload', '导入备份', '用之前导出的 JSON 文件恢复或迁移')}
        ${canTryDemo ? settingsRow('load-demo', 'sparkles', '体验示例数据', '看看有数据时的趋势图和练习') : ''}
        ${hasAnyData() ? settingsRow('clear-all', 'trash', '清空全部数据', '删除后无法恢复，请先导出备份', { danger: true }) : ''}
      </div>
      <p class="settings-footnote">${icon('lock')} 在 iPhone 上，主屏幕图标与 Safari 可能各自使用独立的本地存储；更换设备、删除应用或清除网站数据前，请先导出备份。</p>
    </section>

    <button type="button" class="safety-card" data-action="open-safety">
      <span class="safety-icon">${icon('shield')}</span>
      <span><strong>需要立即帮助？</strong><small>危机时的求助路径、紧急联系方式与安全提醒</small></span>
      ${icon('chevronRight')}
    </button>

    <section class="about-card">
      <div class="about-head">${brandMark(32)}<strong>栖心</strong><span>v${C.APP_VERSION}</span></div>
      <p>一款受认知行为疗法（CBT）启发的自助觉察工具。它可以帮助你记录和回看，但不是医疗器械，不提供诊断、心理治疗或用药建议，不能替代医生、药师或心理咨询师。</p>
      <p class="about-warm">愿你对自己的感受，多一点好奇，少一点责备。</p>
    </section>
  </section>`;
}

// ---------------------------------------------------------------------------
// 弹层：框架与小组件
// ---------------------------------------------------------------------------

const TALL_SHEETS = new Set([
  'checkin',
  'thought',
  'thoughtList',
  'thoughtDetail',
  'checkinDetail',
  'activity',
  'activityList',
  'activityComplete',
  'cards',
  'med',
  'safety',
]);

function sheetHeader(title, options = {}) {
  const back = options.back
    ? `<button type="button" class="icon-btn" data-action="${options.back}" aria-label="返回">${icon('chevronLeft')}</button>`
    : `<span class="icon-btn-placeholder" aria-hidden="true"></span>`;
  return `<div class="sheet-head">
    ${back}
    <div class="sheet-heading"><h2 id="sheetTitle">${title}</h2>${options.sub ? `<p>${options.sub}</p>` : ''}</div>
    <button type="button" class="icon-btn" data-action="close-overlay" aria-label="关闭">${icon('x')}</button>
  </div>`;
}

function renderOverlay() {
  const root = document.getElementById('overlay');
  if (!root) return;
  if (!ui.overlay) {
    root.classList.remove('is-open');
    root.innerHTML = '';
    document.body.classList.remove('overlay-open');
    return;
  }
  const type = ui.overlay.type;
  let content = '';
  switch (type) {
    case 'confirm':
      content = renderConfirmOverlay();
      break;
    case 'checkin':
      content = renderCheckinOverlay();
      break;
    case 'checkinDetail':
      content = renderCheckinDetailOverlay();
      break;
    case 'thoughtList':
      content = renderThoughtListOverlay();
      break;
    case 'thought':
      content = renderThoughtEditorOverlay();
      break;
    case 'thoughtDetail':
      content = renderThoughtDetailOverlay();
      break;
    case 'activityList':
      content = renderActivityListOverlay();
      break;
    case 'activity':
      content = renderActivityEditorOverlay();
      break;
    case 'activityComplete':
      content = renderActivityCompleteOverlay();
      break;
    case 'cards':
      content = renderCardsOverlay();
      break;
    case 'breath':
      content = renderBreathOverlay();
      break;
    case 'grounding':
      content = renderGroundingOverlay();
      break;
    case 'dose':
      content = renderDoseOverlay();
      break;
    case 'med':
      content = renderMedOverlay();
      break;
    case 'safety':
      content = renderSafetyOverlay();
      break;
    default:
      content = '<div class="sheet-body"><p>页面走丢了。</p><button class="btn btn-primary" data-action="close-overlay">返回</button></div>';
  }
  root.classList.add('is-open');
  document.body.classList.add('overlay-open');
  root.innerHTML = `<div class="overlay-backdrop" data-action="backdrop-close" aria-hidden="true"></div><div class="sheet${TALL_SHEETS.has(type) ? ' sheet--tall' : ''} sheet--${type}" role="dialog" aria-modal="true" aria-labelledby="${type === 'confirm' || type === 'breath' || type === 'grounding' ? 'confirmTitle' : 'sheetTitle'}" tabindex="-1">${content}</div>`;
  const sheet = root.querySelector('.sheet');
  if (sheet) sheet.focus({ preventScroll: true });
}

function renderConfirmOverlay() {
  const c = ui.confirm;
  if (!c) return '';
  return `<div class="confirm-body">
    <span class="confirm-icon${c.danger ? ' is-danger' : ''}">${icon(c.danger ? 'trash' : 'info')}</span>
    <h2 id="confirmTitle">${esc(c.title)}</h2>
    <p>${esc(c.message)}</p>
  </div>
  <div class="confirm-actions">
    <button type="button" class="btn btn-quiet" data-action="confirm-cancel">${esc(c.cancelLabel || '取消')}</button>
    <button type="button" class="btn ${c.danger ? 'btn-danger' : 'btn-primary'}" data-action="confirm-ok">${esc(c.confirmLabel || '确定')}</button>
  </div>`;
}

function showConfirm(options) {
  ui.confirm = { ...options, returnTo: ui.overlay };
  ui.overlay = { type: 'confirm' };
  renderOverlay();
}

// ---------------------------------------------------------------------------
// 觉察记录：三步向导
// ---------------------------------------------------------------------------

function newCheckinDraft() {
  return {
    mode: 'new',
    id: null,
    step: 1,
    mood: 5,
    energy: 5,
    anxiety: 3,
    emotions: [],
    body: [],
    triggers: [],
    sleepHours: null,
    sleepQuality: null,
    note: '',
    view: 'front',
    createdAt: null,
  };
}

function checkinDraftFromRecord(record) {
  return {
    mode: 'edit',
    id: record.id,
    step: 1,
    mood: record.mood,
    energy: record.energy,
    anxiety: record.anxiety,
    emotions: [...record.emotions],
    body: record.body.map((b) => ({ ...b, symptoms: [...b.symptoms] })),
    triggers: [...record.triggers],
    sleepHours: record.sleepHours,
    sleepQuality: record.sleepQuality,
    note: record.note || '',
    view: 'front',
    createdAt: record.createdAt,
  };
}

function wizardProgress(step) {
  const labels = ['感受', '身体', '情境'];
  return `<div class="wizard-progress" aria-label="第 ${step} 步，共 3 步">
    ${labels
      .map((label, index) => {
        const n = index + 1;
        const cls = n < step ? 'is-done' : n === step ? 'is-current' : '';
        return `<div class="wizard-step ${cls}"><span>${n < step ? icon('check') : n}</span><small>${label}</small></div>${n < labels.length ? `<i class="wizard-line ${n < step ? 'is-done' : ''}"></i>` : ''}`;
      })
      .join('')}
  </div>`;
}

function emotionPicker(selected, action, max = 3) {
  return `<div class="emotion-picker">${C.EMOTION_GROUPS.map((group) => {
    const items = C.EMOTIONS.filter((e) => e.group === group.id);
    return `<div class="emotion-group">
      <div class="emotion-group-title"><i style="background:${group.color}"></i>${group.label}</div>
      <div class="chip-wrap">${items
        .map((e) => {
          const on = selected.includes(e.id);
          return `<button type="button" class="emotion-chip${on ? ' is-selected' : ''}" style="--chip-color:${group.color};--chip-soft:${group.soft}" data-action="${action}" data-value="${e.id}" aria-pressed="${on}" ${on || selected.length < max ? '' : 'data-full="true"'}>${e.label}</button>`;
        })
        .join('')}</div>
    </div>`;
  }).join('')}</div>`;
}

function rangeTrackStyle(value, min = 0, max = 10) {
  const pct = ((Number(value) - min) / (max - min)) * 100;
  return `--pct:${Math.max(0, Math.min(100, pct))}%`;
}

function renderCheckinStepMood(d) {
  return `<div class="form-section">
    <h3 class="form-title">此刻，你的感受是？</h3>
    <p class="form-help">先不判断，只是命名。滑动找到最接近的数字。</p>
    <div class="range-card range-card--mood">
      <div class="range-head"><label for="checkinMood">整体感受</label><output class="range-value" data-range-out="mood" for="checkinMood">${d.mood}</output></div>
      <input id="checkinMood" type="range" min="0" max="10" step="1" value="${d.mood}" data-model="mood" data-out="mood" style="${rangeTrackStyle(d.mood)}" aria-valuetext="${C.moodWord(d.mood)}">
      <div class="range-ends"><span>很难受</span><span class="range-word" data-mood-word>${C.moodWord(d.mood)}</span><span>很舒服</span></div>
    </div>
    <div class="range-grid">
      <div class="range-card">
        <div class="range-head"><label for="checkinEnergy">精力</label><output class="range-value" data-range-out="energy" for="checkinEnergy">${d.energy}</output></div>
        <input id="checkinEnergy" type="range" min="0" max="10" step="1" value="${d.energy}" data-model="energy" style="${rangeTrackStyle(d.energy)}">
        <div class="range-ends"><span>耗尽</span><span>充沛</span></div>
      </div>
      <div class="range-card">
        <div class="range-head"><label for="checkinAnxiety">焦虑</label><output class="range-value" data-range-out="anxiety" for="checkinAnxiety">${d.anxiety}</output></div>
        <input id="checkinAnxiety" type="range" min="0" max="10" step="1" value="${d.anxiety}" data-model="anxiety" style="${rangeTrackStyle(d.anxiety)}">
        <div class="range-ends"><span>没有</span><span>非常强烈</span></div>
      </div>
    </div>
  </div>
  <div class="form-section">
    <div class="form-title-row"><h3 class="form-title">给情绪起个名字</h3><span class="selection-count">${d.emotions.length} / 3</span></div>
    <p class="form-help">选出最贴近此刻的词，最多 3 个。没有完全贴切的，也没关系。</p>
    ${emotionPicker(d.emotions, 'toggle-checkin-emotion')}
  </div>`;
}

function renderCheckinBodyDetail(item) {
  const region = C.REGION_MAP[item.region];
  const outKey = `body-${item.region}`;
  return `<div class="body-detail" data-body-detail="${item.region}">
    <div class="body-detail-head"><h4>${region.label}</h4><button type="button" class="icon-btn icon-btn--small" data-action="remove-body-region" data-region="${item.region}" aria-label="移除${region.label}">${icon('x')}</button></div>
    <p class="mini-label">具体感受 <span>可多选</span></p>
    <div class="chip-wrap">${C.SYMPTOMS.map((s) => {
      const on = item.symptoms.includes(s.id);
      return `<button type="button" class="choice-chip choice-chip--small${on ? ' is-selected' : ''}" data-action="toggle-body-symptom" data-region="${item.region}" data-value="${s.id}" aria-pressed="${on}">${s.label}</button>`;
    }).join('')}</div>
    <div class="range-head range-head--small"><label for="intensity-${item.region}">不适程度</label><output class="range-value range-value--small" data-range-out="${outKey}" for="intensity-${item.region}">${item.intensity}</output></div>
    <input id="intensity-${item.region}" class="range-small" type="range" min="1" max="10" step="1" value="${item.intensity}" data-model="body-intensity" data-region="${item.region}" data-out="${outKey}" style="${rangeTrackStyle(item.intensity, 1, 10)}">
    <div class="range-ends"><span>轻微</span><span>非常明显</span></div>
  </div>`;
}

function renderCheckinStepBody(d) {
  const selected = d.body.map((b) => b.region);
  return `<div class="form-section">
    <h3 class="form-title">身体有没有在说话？</h3>
    <p class="form-help">点按不舒服的位置；没有不适也可以直接点“下一步”。</p>
    <div class="body-map-card">
      <div class="segmented segmented--small body-view-toggle" role="group" aria-label="身体示意图视角">
        <button type="button" class="${d.view === 'front' ? 'is-active' : ''}" data-action="checkin-body-view" data-view="front" aria-pressed="${d.view === 'front'}">正面</button>
        <button type="button" class="${d.view === 'back' ? 'is-active' : ''}" data-action="checkin-body-view" data-view="back" aria-pressed="${d.view === 'back'}">背面</button>
      </div>
      <div class="body-map-wrap">${bodyFigure(d.view, { selected, interactive: true })}</div>
      <p class="body-map-hint">${d.body.length ? `已标记 ${d.body.length} 个部位 · 可轻点取消` : '轻点身体区域进行标记'}</p>
    </div>
    ${d.body.length ? `<div class="body-detail-list">${d.body.map(renderCheckinBodyDetail).join('')}</div>` : ''}
  </div>`;
}

function renderCheckinStepContext(d) {
  return `<div class="form-section">
    <div class="form-title-row"><h3 class="form-title">是什么情境？</h3><span class="optional-tag">选填</span></div>
    <p class="form-help">想一想：在这份感受出现前后，发生了什么？</p>
    <div class="chip-wrap trigger-picker">${C.TRIGGERS.map((t) => {
      const on = d.triggers.includes(t.id);
      return `<button type="button" class="choice-chip${on ? ' is-selected' : ''}" data-action="toggle-checkin-trigger" data-value="${t.id}" aria-pressed="${on}">${t.label}</button>`;
    }).join('')}</div>
  </div>
  <div class="form-section">
    <h3 class="form-title">昨晚的睡眠</h3>
    <div class="sleep-grid">
      <div class="field"><label class="field-label" for="checkinSleepHours">睡了多久 <span>小时</span></label><input id="checkinSleepHours" class="text-input" type="number" inputmode="decimal" min="0" max="24" step="0.5" placeholder="例如 7.5" value="${d.sleepHours ?? ''}" data-model="sleepHours" data-numeric="1"></div>
      <div class="field"><span class="field-label">睡得怎么样</span><div class="quality-row">${C.SLEEP_QUALITY_LABELS.map((label, index) => `<button type="button" class="quality-btn${d.sleepQuality === index + 1 ? ' is-selected' : ''}" data-action="toggle-sleep-quality" data-value="${index + 1}" aria-pressed="${d.sleepQuality === index + 1}" aria-label="${label}"><i></i><small>${label}</small></button>`).join('')}</div></div>
    </div>
  </div>
  <div class="form-section">
    <label class="field-label" for="checkinNote">想记下的话 <span>选填</span></label>
    <textarea id="checkinNote" class="text-area" maxlength="2000" rows="4" data-model="note" placeholder="发生了什么？此刻脑海里闪过什么念头？">${esc(d.note)}</textarea>
    <p class="form-nudge">${icon('sparkles')} 写事实和原话，比写“我不该这样”更有帮助。</p>
  </div>`;
}

function renderCheckinOverlay() {
  const d = ui.checkin;
  if (!d) return '';
  const titles = ['感受', '身体', '情境'];
  const title = d.mode === 'edit' ? '编辑觉察' : '今日觉察';
  const body =
    d.step === 1 ? renderCheckinStepMood(d) : d.step === 2 ? renderCheckinStepBody(d) : renderCheckinStepContext(d);
  let foot = '';
  if (d.step === 1) {
    foot = `<button type="button" class="btn btn-primary btn-block" data-action="checkin-next">下一步 · 身体 ${icon('chevronRight')}</button>`;
  } else if (d.step === 2) {
    foot = `<button type="button" class="btn btn-ghost" data-action="checkin-prev">${icon('chevronLeft')} 上一步</button><button type="button" class="btn btn-primary btn-grow" data-action="checkin-next">下一步 · 情境 ${icon('chevronRight')}</button>`;
  } else {
    foot = `<button type="button" class="btn btn-ghost" data-action="checkin-prev">${icon('chevronLeft')} 上一步</button><button type="button" class="btn btn-primary btn-grow" data-action="save-checkin">${icon('check')} 保存这次觉察</button>`;
  }
  return `${sheetHeader(title, { sub: `第 ${d.step} / 3 步 · ${titles[d.step - 1]}`, back: d.step > 1 ? 'checkin-prev' : null })}
    <div class="sheet-body">${wizardProgress(d.step)}${body}</div>
    <div class="sheet-foot sheet-foot--checkin">${foot}</div>`;
}

function renderCheckinDetailOverlay() {
  const c = state.checkins.find((item) => item.id === ui.overlay?.id);
  if (!c) return `${sheetHeader('觉察记录')}<div class="sheet-body"><p class="card-empty">这条记录已经不在了。</p></div>`;
  const at = new Date(c.createdAt);
  const sleepText =
    c.sleepHours === null && c.sleepQuality === null
      ? '<span class="detail-empty">这次没有记录睡眠。</span>'
      : `<div class="detail-inline-facts">
          ${c.sleepHours !== null ? `<span>${icon('moon')} 睡了 <strong>${c.sleepHours}</strong> 小时</span>` : ''}
          ${c.sleepQuality !== null ? `<span>主观质量 <strong>${C.SLEEP_QUALITY_LABELS[c.sleepQuality - 1] || c.sleepQuality}</strong></span>` : ''}
        </div>`;
  return `${sheetHeader('觉察记录', { sub: `${C.shortDateWithWeekday(C.dateKey(at))} · ${C.timeHM(at)}` })}
    <div class="sheet-body detail-body">
      <div class="detail-hero">
        <div class="detail-hero-main"><span>整体感受</span><div class="detail-score">${c.mood}<small>/10</small></div><p>${C.moodWord(c.mood)}</p></div>
        <div class="detail-hero-side">
          <div><span>焦虑</span><strong>${c.anxiety}</strong></div>
          <div><span>精力</span><strong>${c.energy}</strong></div>
        </div>
      </div>
      <section class="detail-section"><h3>情绪</h3>${c.emotions.length ? `<div class="tag-wrap">${emotionChipsPreview(c.emotions)}</div>` : '<p class="detail-empty">没有选择情绪词。</p>'}</section>
      <section class="detail-section"><h3>身体感受</h3>${
        c.body.length
          ? `<div class="detail-body-list">${c.body
              .map((b) => `<div class="detail-body-row"><div><strong>${esc(C.REGION_MAP[b.region]?.label || b.region)}</strong><span>${(b.symptoms || []).map((s) => esc(C.SYMPTOM_MAP[s]?.label || s)).join('、') || '未注明具体感受'}</span></div><span class="score-chip">${b.intensity}/10</span></div>`)
              .join('')}</div>`
          : '<p class="detail-empty">这次没有记录身体不适。</p>'
      }</section>
      <section class="detail-section"><h3>触发情境</h3>${c.triggers.length ? `<div class="tag-wrap">${c.triggers.map((id) => `<span class="tag tag--plain">${esc(C.TRIGGER_MAP[id]?.label || id)}</span>`).join('')}</div>` : '<p class="detail-empty">没有选择具体情境。</p>'}</section>
      <section class="detail-section"><h3>睡眠</h3>${sleepText}</section>
      <section class="detail-section"><h3>想记下的话</h3>${c.note ? `<p class="detail-note">${esc(c.note)}</p>` : '<p class="detail-empty">这次没有写下文字。</p>'}</section>
    </div>
    <div class="sheet-foot sheet-foot--split">
      <button type="button" class="btn btn-ghost" data-action="open-checkin-edit" data-id="${attr(c.id)}">${icon('edit')} 编辑</button>
      <button type="button" class="btn btn-danger-ghost" data-action="delete-checkin" data-id="${attr(c.id)}">${icon('trash')} 删除</button>
    </div>`;
}

// ---------------------------------------------------------------------------
// 想法记录
// ---------------------------------------------------------------------------

function newThoughtDraft() {
  return {
    mode: 'new',
    id: null,
    situation: '',
    automaticThought: '',
    emotions: [],
    intensityBefore: 7,
    evidenceFor: '',
    evidenceAgainst: '',
    balancedThought: '',
    intensityAfter: 4,
    nextStep: '',
    createdAt: null,
  };
}

function thoughtDraftFromRecord(record) {
  return {
    mode: 'edit',
    id: record.id,
    situation: record.situation || '',
    automaticThought: record.automaticThought || '',
    emotions: [...record.emotions],
    intensityBefore: record.intensityBefore,
    evidenceFor: record.evidenceFor || '',
    evidenceAgainst: record.evidenceAgainst || '',
    balancedThought: record.balancedThought || '',
    intensityAfter: record.intensityAfter,
    nextStep: record.nextStep || '',
    createdAt: record.createdAt,
  };
}

function renderThoughtListOverlay() {
  const records = [...state.thoughtRecords].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return `${sheetHeader('想法记录', { sub: '看见念头，是改变的第一步' })}
    <div class="sheet-body">
      <div class="sheet-intro"><span class="sheet-intro-icon">${icon('layers')}</span><p>五栏练习：发生了什么 → 自动思维 → 支持 / 不支持的证据 → 更平衡的说法 → 情绪变化。不用写得完美，真实就够了。</p></div>
      ${
        records.length
          ? `<div class="thought-list">${records
              .map(
                (t) => `<button type="button" class="thought-list-card" data-action="open-thought-detail" data-id="${attr(t.id)}">
                  <span class="tl-top"><span class="tl-time">${esc(C.shortDateWithWeekday(C.dateKey(new Date(t.createdAt))))}</span><span class="shift-chip">${t.intensityBefore} → ${t.intensityAfter}</span></span>
                  <strong>${esc(truncate(t.situation || '（未填写情境）', 68))}</strong>
                  ${t.balancedThought ? `<span class="tl-quote">“${esc(truncate(t.balancedThought, 86))}”</span>` : ''}
                </button>`,
              )
              .join('')}</div>`
          : `<div class="empty-block empty-block--compact"><span class="empty-icon">${icon('layers')}</span><h2>还没有想法记录</h2><p>挑一件最近让你心里起伏的小事，从“发生了什么”开始。</p></div>`
      }
    </div>
    <div class="sheet-foot"><button type="button" class="btn btn-primary btn-block" data-action="open-thought-new">${icon('plus')} 写一条想法记录</button></div>`;
}

function renderThoughtEditorOverlay() {
  const d = ui.thought;
  if (!d) return '';
  return `${sheetHeader(d.mode === 'edit' ? '编辑想法记录' : '想法记录', { sub: '像侦探一样，收集全部事实', back: 'open-thought' })}
    <div class="sheet-body thought-form">
      <div class="form-section">
        <label class="form-title" for="thoughtSituation">1 · 发生了什么？</label>
        <p class="form-help">只写镜头能拍到的事实和原话，例如：“会上发言被打断，之后一直没再说话。”</p>
        <textarea id="thoughtSituation" class="text-area" rows="3" maxlength="1000" data-model="situation" placeholder="时间、地点、发生了什么……">${esc(d.situation)}</textarea>
      </div>
      <div class="form-section">
        <label class="form-title" for="thoughtAutomatic">2 · 当时脑海里闪过什么？</label>
        <p class="form-help">自动思维常常是第一反应。试着用第一人称写下原话。</p>
        <textarea id="thoughtAutomatic" class="text-area" rows="3" maxlength="1000" data-model="automaticThought" placeholder="例如：我肯定搞砸了，大家都会觉得我很差。">${esc(d.automaticThought)}</textarea>
        <div class="form-title-row form-title-row--top"><h3 class="form-title form-title--small">当时的情绪</h3><span class="selection-count">${d.emotions.length} / 3</span></div>
        <div class="thought-emotions">${emotionPicker(d.emotions, 'toggle-thought-emotion')}</div>
        <div class="range-card range-card--mood range-card--flat">
          <div class="range-head"><label for="thoughtBefore">想到这件事时，情绪有多强？</label><output class="range-value" data-range-out="intensityBefore" for="thoughtBefore">${d.intensityBefore}</output></div>
          <input id="thoughtBefore" type="range" min="0" max="10" step="1" value="${d.intensityBefore}" data-model="intensityBefore" style="${rangeTrackStyle(d.intensityBefore)}">
          <div class="range-ends"><span>几乎没有</span><span>非常强烈</span></div>
        </div>
        <details class="cbt-details">
          <summary>${icon('sparkles')} 卡住了？看看常见的思维陷阱 ${icon('chevronDown', 'details-chevron')}</summary>
          <div class="hint-grid">${C.COGNITIVE_HINTS.map((h) => `<div class="hint-item"><strong>${h.name}</strong><p>${h.desc}</p></div>`).join('')}</div>
          <p class="card-note">这些不是给人贴标签，只是帮你更容易辨认“想法”和“事实”的区别。</p>
        </details>
      </div>
      <div class="form-section">
        <h3 class="form-title">3 · 寻找证据</h3>
        <p class="form-help">不急着反驳自己。只是把支持它、和不支持它的事实，都放到桌面上。</p>
        <label class="field-label" for="thoughtEvidenceFor">支持这个想法的事实</label>
        <textarea id="thoughtEvidenceFor" class="text-area" rows="3" maxlength="1500" data-model="evidenceFor" placeholder="有哪些具体事实或经历，让这个想法看起来可信？">${esc(d.evidenceFor)}</textarea>
        <label class="field-label field-label--gap" for="thoughtEvidenceAgainst">不支持它的事实</label>
        <textarea id="thoughtEvidenceAgainst" class="text-area" rows="3" maxlength="1500" data-model="evidenceAgainst" placeholder="我做到了什么？对方是否说过或做过别的事？过去类似的事后来怎样了？">${esc(d.evidenceAgainst)}</textarea>
      </div>
      <div class="form-section form-section--tinted">
        <h3 class="form-title">4 · 换一个更平衡的说法</h3>
        <p class="form-help">不是强迫自己积极，而是更贴近全部事实。保留真实，也留一点余地。</p>
        <textarea id="thoughtBalanced" class="text-area text-area--quote" rows="4" maxlength="1500" data-model="balancedThought" placeholder="例如：这次确实有需要修改的地方，但不代表我很差。我可以先问清楚，再一点点调整。">${esc(d.balancedThought)}</textarea>
        <details class="cbt-details cbt-details--inside">
          <summary>需要一点灵感？${icon('chevronDown', 'details-chevron')}</summary>
          <ul class="prompt-list">${C.THOUGHT_PROMPTS.map((p) => `<li>${p}</li>`).join('')}</ul>
        </details>
        <div class="range-card range-card--mood range-card--flat">
          <div class="range-head"><label for="thoughtAfter">现在再看这件事，情绪有多强？</label><output class="range-value" data-range-out="intensityAfter" for="thoughtAfter">${d.intensityAfter}</output></div>
          <input id="thoughtAfter" type="range" min="0" max="10" step="1" value="${d.intensityAfter}" data-model="intensityAfter" style="${rangeTrackStyle(d.intensityAfter)}">
          <div class="range-ends"><span>几乎没有</span><span>非常强烈</span></div>
        </div>
        <p class="form-nudge">${icon('info')} 情绪没有下降也很常见。愿意换一个角度看，本身就是在练习。</p>
      </div>
      <div class="form-section">
        <label class="form-title" for="thoughtNext">5 · 接下来，我可以做的一小步</label>
        <p class="form-help">选填。小而具体，是现在或不久后真的做得到的。</p>
        <input id="thoughtNext" class="text-input" type="text" maxlength="300" data-model="nextStep" placeholder="例如：明天上午发消息，确认对方最希望调整的地方。" value="${attr(d.nextStep)}">
      </div>
    </div>
    <div class="sheet-foot sheet-foot--checkin">
      <button type="button" class="btn btn-ghost" data-action="open-thought">先不保存</button>
      <button type="button" class="btn btn-primary btn-grow" data-action="save-thought">${icon('check')} 保存想法记录</button>
    </div>`;
}

function renderThoughtDetailOverlay() {
  const t = state.thoughtRecords.find((item) => item.id === ui.overlay?.id);
  if (!t) return `${sheetHeader('想法记录', { back: 'open-thought' })}<div class="sheet-body"><p class="card-empty">这条记录已经不在了。</p></div>`;
  const diff = t.intensityBefore - t.intensityAfter;
  return `${sheetHeader('想法记录', { sub: `${C.shortDateWithWeekday(C.dateKey(new Date(t.createdAt)))} · ${C.timeHM(t.createdAt)}`, back: 'open-thought' })}
    <div class="sheet-body detail-body">
      <section class="detail-section"><h3>发生了什么</h3><p class="detail-note">${esc(t.situation || '（没有记录）')}</p></section>
      <section class="detail-section"><h3>自动思维</h3><p class="detail-quote-bubble">“${esc(t.automaticThought || '（没有记录）')}”</p>
        ${t.emotions.length ? `<div class="tag-wrap detail-tags">${emotionChipsPreview(t.emotions)}</div>` : ''}
      </section>
      <div class="intensity-pair">
        <div><span>当时的情绪强度</span><strong>${t.intensityBefore}<small>/10</small></strong></div>
        <div class="intensity-arrow">${icon('chevronRight')}</div>
        <div class="is-after"><span>重新回看后</span><strong>${t.intensityAfter}<small>/10</small></strong></div>
      </div>
      ${diff !== 0 ? `<p class="intensity-caption">${diff > 0 ? `这次练习后，情绪强度下降了 ${diff} 格。` : `这次练习后，情绪强度上升了 ${Math.abs(diff)} 格。也很值得被看见。`}</p>` : '<p class="intensity-caption">这次前后强度一样。改变不总是一次完成的。</p>'}
      <section class="detail-section">
        <h3>两边的证据</h3>
        <div class="evidence-grid">
          <div class="evidence-card evidence-card--for"><span>支持这个想法</span><p>${esc(t.evidenceFor || '这一步还没有写下内容。')}</p></div>
          <div class="evidence-card evidence-card--against"><span>不支持它的事实</span><p>${esc(t.evidenceAgainst || '这一步还没有写下内容。')}</p></div>
        </div>
      </section>
      <section class="balanced-block"><span>${icon('leaf')} 更平衡的想法</span><p>“${esc(t.balancedThought || '（没有记录）')}”</p></section>
      ${t.nextStep ? `<section class="next-step-block"><span>接下来的一小步</span><p>${esc(t.nextStep)}</p></section>` : ''}
    </div>
    <div class="sheet-foot sheet-foot--split">
      <button type="button" class="btn btn-ghost" data-action="edit-thought" data-id="${attr(t.id)}">${icon('edit')} 编辑</button>
      <button type="button" class="btn btn-danger-ghost" data-action="delete-thought" data-id="${attr(t.id)}">${icon('trash')} 删除</button>
    </div>`;
}

// ---------------------------------------------------------------------------
// 行为激活
// ---------------------------------------------------------------------------

function newActivityDraft() {
  return {
    mode: 'new',
    id: null,
    title: '',
    category: 'pleasant',
    date: C.dateKey(new Date()),
    time: '',
    expectedPleasure: 5,
    expectedMastery: 5,
  };
}

function activityDraftFromRecord(a) {
  return {
    mode: 'edit',
    id: a.id,
    title: a.title || '',
    category: a.category || 'pleasant',
    date: a.date,
    time: a.time || '',
    expectedPleasure: a.expectedPleasure,
    expectedMastery: a.expectedMastery,
  };
}

function renderActivityListOverlay() {
  const now = new Date();
  const today = C.dateKey(now);
  const planned = state.activities
    .filter((a) => a.status !== 'done')
    .sort((a, b) => `${a.date} ${a.time || '99:99'}`.localeCompare(`${b.date} ${b.time || '99:99'}`));
  const done = state.activities
    .filter((a) => a.status === 'done')
    .sort((a, b) => new Date(b.completedAt || b.createdAt) - new Date(a.completedAt || a.createdAt));
  const plannedHtml = planned
    .map((a) => {
      const category = C.ACTIVITY_CATEGORY_MAP[a.category] || C.ACTIVITY_CATEGORY_MAP.other;
      return `<article class="activity-item">
        <div class="activity-item-head"><span class="tag" style="color:${category.color};background:${category.soft}">${esc(category.label)}</span><span class="activity-when">${esc(C.relativeDayLabel(a.date, today))}${a.time ? ` · ${a.time}` : ''}</span></div>
        <h3>${esc(a.title || '（未命名行动）')}</h3>
        <p class="activity-expect">预期：愉悦 ${a.expectedPleasure}/10 · 掌控感 ${a.expectedMastery}/10</p>
        <div class="activity-item-actions">
          <button type="button" class="btn btn-primary btn-small" data-action="open-activity-complete" data-id="${attr(a.id)}">${icon('check')} 我完成了</button>
          <span class="activity-action-spacer"></span>
          <button type="button" class="icon-btn icon-btn--small" data-action="open-activity-edit" data-id="${attr(a.id)}" aria-label="编辑这项安排">${icon('edit')}</button>
          <button type="button" class="icon-btn icon-btn--small" data-action="delete-activity" data-id="${attr(a.id)}" aria-label="删除这项安排">${icon('trash')}</button>
        </div>
      </article>`;
    })
    .join('');
  const doneHtml = done
    .map((a) => {
      const category = C.ACTIVITY_CATEGORY_MAP[a.category] || C.ACTIVITY_CATEGORY_MAP.other;
      return `<article class="activity-item activity-item--done">
        <div class="activity-item-head"><span class="tag" style="color:${category.color};background:${category.soft}">${esc(category.label)}</span><span class="activity-when">${a.completedAt ? `${esc(C.shortDate(C.dateKey(new Date(a.completedAt))))} 完成` : '已完成'}</span></div>
        <h3>${esc(a.title || '（未命名行动）')}</h3>
        <div class="activity-result">
          <div><span>实际愉悦</span><strong>${a.actualPleasure ?? '—'}<small>/10</small></strong></div>
          <div><span>实际掌控感</span><strong>${a.actualMastery ?? '—'}<small>/10</small></strong></div>
        </div>
        ${a.note ? `<p class="activity-note">“${esc(a.note)}”</p>` : ''}
        <div class="activity-item-actions activity-item-actions--end"><button type="button" class="icon-btn icon-btn--small" data-action="delete-activity" data-id="${attr(a.id)}" aria-label="删除这条行动记录">${icon('trash')}</button></div>
      </article>`;
    })
    .join('');
  return `${sheetHeader('行为激活', { sub: '不等动力，先迈一小步' })}
    <div class="sheet-body">
      <div class="sheet-intro"><span class="sheet-intro-icon">${icon('walk')}</span><p>低落时，我们常会等“想做”的感觉回来。行为激活换一个顺序：先安排很小、很具体的行动，再观察它真实带来的感受。没有变好也没关系，完成本身就值得记下。</p></div>
      ${planned.length || done.length ? '' : `<div class="empty-block empty-block--compact"><span class="empty-icon">${icon('walk')}</span><h2>从一件小事开始</h2><p>可以只是倒一杯水、晒 5 分钟太阳，或给一个人发条消息。</p></div>`}
      ${planned.length ? `<h3 class="list-section-title">接下来想试试 <span>${planned.length}</span></h3><div class="activity-list">${plannedHtml}</div>` : ''}
      ${done.length ? `<h3 class="list-section-title">已经完成 <span>${done.length}</span></h3><div class="activity-list">${doneHtml}</div>` : ''}
    </div>
    <div class="sheet-foot"><button type="button" class="btn btn-primary btn-block" data-action="open-activity-new">${icon('plus')} 安排一件小事</button></div>`;
}

function renderActivityEditorOverlay() {
  const d = ui.activity;
  if (!d) return '';
  return `${sheetHeader(d.mode === 'edit' ? '编辑行动安排' : '安排一件小事', { sub: '具体、可做到，比“应该做”更重要', back: 'open-activity' })}
    <div class="sheet-body">
      <div class="form-section">
        <label class="form-title" for="activityTitle">我想尝试什么？</label>
        <input id="activityTitle" class="text-input" type="text" maxlength="120" data-model="title" placeholder="例如：下楼走 10 分钟 / 给朋友发一条消息" value="${attr(d.title)}">
        <p class="form-help">可以从 5–15 分钟就能开始的小事想起。不用等“想做”再开始。</p>
      </div>
      <div class="form-section">
        <span class="field-label">它更偏向哪一类？</span>
        <div class="chip-wrap">${C.ACTIVITY_CATEGORIES.map((c) => `<button type="button" class="choice-chip${d.category === c.id ? ' is-selected' : ''}" style="--selected-color:${c.color}" data-action="set-activity-category" data-value="${c.id}" aria-pressed="${d.category === c.id}">${esc(c.label)}</button>`).join('')}</div>
        <p class="form-help">愉悦类带来享受，掌控类带来“我做到了”的感觉，也可以两者都有。</p>
      </div>
      <div class="form-section">
        <div class="form-grid-2">
          <div class="field"><label class="field-label" for="activityDate">计划日期</label><input id="activityDate" class="text-input" type="date" data-model="date" value="${attr(d.date)}"></div>
          <div class="field"><label class="field-label" for="activityTime">时间 <span>可选</span></label><input id="activityTime" class="text-input" type="time" data-model="time" value="${attr(d.time)}"></div>
        </div>
      </div>
      <div class="form-section">
        <div class="range-card range-card--mood range-card--flat">
          <div class="range-head"><label for="expPleasure">期待它带来多少愉悦？</label><output class="range-value" data-range-out="expectedPleasure" for="expPleasure">${d.expectedPleasure}</output></div>
          <input id="expPleasure" type="range" min="0" max="10" step="1" value="${d.expectedPleasure}" data-model="expectedPleasure" style="${rangeTrackStyle(d.expectedPleasure)}">
          <div class="range-ends"><span>没有</span><span>很多</span></div>
        </div>
        <div class="range-card range-card--mood range-card--flat">
          <div class="range-head"><label for="expMastery">期待它带来多少掌控感？</label><output class="range-value" data-range-out="expectedMastery" for="expMastery">${d.expectedMastery}</output></div>
          <input id="expMastery" type="range" min="0" max="10" step="1" value="${d.expectedMastery}" data-model="expectedMastery" style="${rangeTrackStyle(d.expectedMastery)}">
          <div class="range-ends"><span>没有</span><span>很多</span></div>
        </div>
      </div>
      <p class="form-nudge">${icon('sparkles')} 做完后再来记录“实际感受”。实际和期待不同，也很正常。</p>
    </div>
    <div class="sheet-foot sheet-foot--checkin">
      <button type="button" class="btn btn-ghost" data-action="open-activity">先不保存</button>
      <button type="button" class="btn btn-primary btn-grow" data-action="save-activity">${icon('check')} 保存安排</button>
    </div>`;
}

function renderActivityCompleteOverlay() {
  const d = ui.activityDone;
  if (!d) return '';
  const category = C.ACTIVITY_CATEGORY_MAP[d.category] || C.ACTIVITY_CATEGORY_MAP.other;
  return `${sheetHeader('完成了，感觉如何？', { sub: '记录真实感受，不需要评价好坏', back: 'open-activity' })}
    <div class="sheet-body">
      <div class="complete-title-card">
        <span class="tag" style="color:${category.color};background:${category.soft}">${esc(category.label)}</span>
        <h3>${esc(d.title)}</h3>
        <p>计划：${esc(C.shortDate(d.date))}${d.time ? ` · ${d.time}` : ''} ｜ 预期愉悦 ${d.expectedPleasure} · 掌控 ${d.expectedMastery}</p>
      </div>
      <div class="form-section">
        <div class="range-card range-card--mood range-card--flat">
          <div class="range-head"><label for="donePleasure">做的时候 / 做完后，感觉有多愉悦？</label><output class="range-value" data-range-out="actualPleasure" for="donePleasure">${d.actualPleasure}</output></div>
          <input id="donePleasure" type="range" min="0" max="10" step="1" value="${d.actualPleasure}" data-model="actualPleasure" style="${rangeTrackStyle(d.actualPleasure)}">
          <div class="range-ends"><span>没有</span><span>很多</span></div>
        </div>
        <div class="range-card range-card--mood range-card--flat">
          <div class="range-head"><label for="doneMastery">有多少“我做到了”的掌控感？</label><output class="range-value" data-range-out="actualMastery" for="doneMastery">${d.actualMastery}</output></div>
          <input id="doneMastery" type="range" min="0" max="10" step="1" value="${d.actualMastery}" data-model="actualMastery" style="${rangeTrackStyle(d.actualMastery)}">
          <div class="range-ends"><span>没有</span><span>很多</span></div>
        </div>
      </div>
      <div class="form-section">
        <label class="field-label" for="activityNote">想记下的一句话 <span>选填</span></label>
        <textarea id="activityNote" class="text-area" rows="3" maxlength="1000" data-model="note" placeholder="过程中注意到了什么？哪一刻稍微轻松一点？">${esc(d.note)}</textarea>
      </div>
      <p class="form-nudge">${icon('leaf')} 哪怕实际感受和预期一样、或更低，也不代表你做得不好。愿意尝试，已经在练习了。</p>
    </div>
    <div class="sheet-foot sheet-foot--checkin">
      <button type="button" class="btn btn-ghost" data-action="open-activity">先不记录</button>
      <button type="button" class="btn btn-primary btn-grow" data-action="save-activity-complete">${icon('check')} 保存这次尝试</button>
    </div>`;
}

// ---------------------------------------------------------------------------
// 应对卡 / 呼吸 / 着陆
// ---------------------------------------------------------------------------

function renderCardsOverlay() {
  const cards = [...state.copingCards].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return `${sheetHeader('应对卡', { sub: '把平静时相信的话，留给需要它的自己' })}
    <div class="sheet-body">
      <div class="composer">
        <label class="field-label" for="cardText">写一张给自己的卡</label>
        <textarea id="cardText" class="text-area" rows="3" maxlength="300" data-model="text" placeholder="例如：这种感觉会过去，我可以先慢下来，做一件很小的事。">${esc(ui.cardDraft.text)}</textarea>
        <div class="composer-foot"><small>短一点、像对自己说话，更容易在需要时想起来。</small><button type="button" class="btn btn-primary btn-small" data-action="save-card-text">${icon('plus')} 添加卡片</button></div>
      </div>
      ${
        cards.length
          ? `<div class="coping-list">${cards
              .map(
                (card) => `<div class="coping-card"><p>${esc(card.text)}</p><button type="button" class="icon-btn icon-btn--small" data-action="delete-card" data-id="${attr(card.id)}" aria-label="删除这张应对卡">${icon('x')}</button></div>`,
              )
              .join('')}</div>`
          : `<p class="card-empty card-empty--small">还没有自己的应对卡。可以先从下面的模板开始。</p>`
      }
      <div class="template-section">
        <h3>没有灵感？从模板开始</h3>
        ${C.COPING_TEMPLATES.map((text, index) => `<button type="button" class="template-btn" data-action="add-card-template" data-index="${index}"><span>${esc(text)}</span>${icon('plus')}</button>`).join('')}
        <p class="card-note">模板里的空格，可以改成对你真正有帮助的小事。</p>
      </div>
    </div>`;
}

function createBreathState(target = 180) {
  return { running: false, elapsed: 0, startedAt: null, target, finished: false, timer: null };
}

function breathPhaseInfo(elapsed) {
  const cycle = 12;
  const t = ((elapsed % cycle) + cycle) % cycle;
  if (t < 4) return { phase: '吸气', count: Math.max(1, Math.ceil(4 - t)), scale: 1.13, transition: 4 };
  if (t < 6) return { phase: '屏息', count: Math.max(1, Math.ceil(6 - t)), scale: 1.13, transition: 0.2 };
  return { phase: '呼气', count: Math.max(1, Math.ceil(12 - t)), scale: 0.8, transition: 6 };
}

function formatSeconds(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${C.pad2(Math.floor(s / 60))}:${C.pad2(s % 60)}`;
}

function renderBreathOverlay() {
  const b = ui.breath;
  if (!b) return '';
  const info = b.running ? breathPhaseInfo(b.elapsed) : null;
  let phaseText = '准备好了吗？';
  let countText = '跟随圆圈';
  let scale = 0.9;
  let duration = 0.6;
  if (b.finished) {
    phaseText = '完成了';
    countText = '很好';
    scale = 0.94;
  } else if (b.running && info) {
    phaseText = info.phase;
    countText = info.count;
    scale = info.scale;
    duration = info.transition;
  } else if (b.elapsed > 0) {
    phaseText = '已暂停';
    countText = '按自己的节奏';
  }
  const durations = [
    [60, '1 分钟'],
    [180, '3 分钟'],
    [300, '5 分钟'],
  ];
  let foot = '';
  if (b.finished) {
    foot = `<button type="button" class="btn btn-ghost" data-action="reset-breath">再来一次</button><button type="button" class="btn btn-primary btn-grow" data-action="close-overlay">完成 ${icon('check')}</button>`;
  } else if (b.running) {
    foot = `<button type="button" class="btn btn-ghost" data-action="reset-breath">重新开始</button><button type="button" class="btn btn-primary btn-grow" data-action="toggle-breath">暂停</button>`;
  } else if (b.elapsed > 0) {
    foot = `<button type="button" class="btn btn-ghost" data-action="reset-breath">重新开始</button><button type="button" class="btn btn-primary btn-grow" data-action="toggle-breath">继续 ${icon('chevronRight')}</button>`;
  } else {
    foot = `<button type="button" class="btn btn-primary btn-block" data-action="toggle-breath">准备好，开始呼吸 ${icon('chevronRight')}</button>`;
  }
  return `${sheetHeader('舒缓呼吸', { sub: '4 秒吸气 · 2 秒屏息 · 6 秒呼气' })}
    <div class="sheet-body breath-body">
      <div class="breath-stage">
        <div class="breath-halo"></div>
        <div class="breath-ring"></div>
        <div class="breath-orb" id="breathOrb" style="transform:scale(${scale});transition-duration:${duration}s"><span id="breathPhase">${phaseText}</span><small id="breathCount">${countText}</small></div>
      </div>
      <div class="breath-status"><span id="breathRemain">${formatSeconds(b.target - b.elapsed)}</span><span>本次 ${Math.round(b.target / 60)} 分钟</span></div>
      ${
        b.finished
          ? `<p class="breath-desc breath-done">${icon('leaf')} 你已经把这一小段时间留给了自己。带着这份感觉，回到接下来要做的事。</p>`
          : `<p class="breath-desc">不需要把呼吸变得“很标准”。如果走神了，只要轻轻把注意力带回下一次呼气。</p>`
      }
      <div class="duration-switch" role="group" aria-label="练习时长">
        ${durations.map(([sec, label]) => `<button type="button" class="${b.target === sec ? 'is-active' : ''}" data-action="set-breath-duration" data-seconds="${sec}" aria-pressed="${b.target === sec}">${label}</button>`).join('')}
      </div>
      <p class="breath-caution">如果感到头晕或不适，请回到自然呼吸。呼吸练习不是必须完成的任务。</p>
    </div>
    <div class="sheet-foot sheet-foot--checkin">${foot}</div>`;
}

const GROUNDING_STEPS = [
  { n: '5', verb: '看见', iconName: 'sun', hint: '环顾四周，在心里慢慢说出 5 样你能看见的东西。台灯、杯子、窗外的树，都可以。' },
  { n: '4', verb: '触摸', iconName: 'hand', hint: '感受 4 种触感：脚踩在地面的感觉、衣服的布料、桌面的温度……' },
  { n: '3', verb: '听见', iconName: 'wind', hint: '留意 3 种声音。也许是空调声、远处的车声，或你自己的呼吸声。' },
  { n: '2', verb: '闻到', iconName: 'leaf', hint: '找到 2 种气味；如果此刻闻不到，就想起 2 种让你安心的气味。' },
  { n: '1', verb: '尝到', iconName: 'heart', hint: '留意 1 种味道。也可以慢慢喝一口水，感受它的温度与口感。' },
];

function renderGroundingOverlay() {
  const g = ui.grounding || { step: 0 };
  const step = GROUNDING_STEPS[g.step];
  const isLast = g.step === GROUNDING_STEPS.length - 1;
  return `${sheetHeader('5-4-3-2-1 着陆练习', { sub: '用五种感官，慢慢回到此时此地' })}
    <div class="sheet-body grounding-body">
      <div class="grounding-dots" aria-label="第 ${g.step + 1} 步，共 5 步">${GROUNDING_STEPS.map((_, i) => `<span class="${i < g.step ? 'is-done' : i === g.step ? 'is-current' : ''}"></span>`).join('')}</div>
      <div class="grounding-number">${step.n}</div>
      <p class="grounding-verb">${icon(step.iconName)} ${step.verb}</p>
      <p class="grounding-hint">${step.hint}</p>
      <p class="grounding-small">不用着急，也不用做得完美。只需要把注意力放到当下这一小步。</p>
    </div>
    <div class="sheet-foot sheet-foot--checkin">
      ${g.step > 0 ? `<button type="button" class="btn btn-ghost" data-action="grounding-prev">${icon('chevronLeft')} 上一步</button>` : ''}
      <button type="button" class="btn btn-primary btn-grow" data-action="grounding-next">${isLast ? '完成' : `下一步 · ${GROUNDING_STEPS[g.step + 1].verb} ${icon('chevronRight')}`}</button>
    </div>`;
}

// ---------------------------------------------------------------------------
// 用药计划与单次用药
// ---------------------------------------------------------------------------

function newMedDraft() {
  return { mode: 'new', id: null, name: '', dose: '', times: ['08:00'], note: '' };
}

function medDraftFromRecord(med) {
  return {
    mode: 'edit',
    id: med.id,
    name: med.name,
    dose: med.dose || '',
    times: [...med.times],
    note: med.note || '',
  };
}

function renderMedOverlay() {
  const d = ui.med;
  if (!d) return '';
  const isEdit = d.mode === 'edit';
  return `${sheetHeader(isEdit ? '编辑用药' : '添加用药', { sub: '请按医生或药师的指导设置', back: null })}
    <div class="sheet-body">
      <div class="form-section">
        <label class="form-title" for="medName">药物名称</label>
        <input id="medName" class="text-input" type="text" maxlength="100" data-model="name" placeholder="例如：维生素 D3" value="${attr(d.name)}">
        <p class="form-help">写你容易辨认的名称即可。如果你愿意，也可以加上医生交代的备注。</p>
      </div>
      <div class="form-section">
        <label class="field-label" for="medDose">每次剂量 <span>选填</span></label>
        <input id="medDose" class="text-input" type="text" maxlength="60" data-model="dose" placeholder="例如：1 片 / 半片 / 5 mg" value="${attr(d.dose)}">
      </div>
      <div class="form-section">
        <div class="form-title-row"><span class="field-label">每天的服药时间</span><span class="optional-tag">${d.times.length} 个时间</span></div>
        <div class="med-time-list">
          ${d.times.map((t, index) => `<div class="med-time-row"><input type="time" data-time-index="${index}" value="${attr(t)}" aria-label="第 ${index + 1} 个服药时间">${d.times.length > 1 ? `<button type="button" class="icon-btn icon-btn--small" data-action="remove-med-time" data-index="${index}" aria-label="移除这个时间">${icon('x')}</button>` : `<span class="icon-btn-placeholder icon-btn-placeholder--small"></span>`}</div>`).join('')}
        </div>
        <button type="button" class="btn btn-dashed btn-small" data-action="add-med-time">${icon('plus')} 再添加一个时间</button>
        <p class="form-help">按每天重复记录。提醒需要另外导出到系统日历，应用内不会自动推送。</p>
      </div>
      <div class="form-section">
        <label class="field-label" for="medNote">备注 <span>选填</span></label>
        <textarea id="medNote" class="text-area" rows="2" maxlength="300" data-model="note" placeholder="例如：随餐 / 医生特别交代">${esc(d.note)}</textarea>
      </div>
      <p class="form-nudge">${icon('shield')} 栖心只帮助你记录，不会给出停药、换药或加减剂量的建议。如有疑问或不适，请联系医生或药师。</p>
    </div>
    <div class="sheet-foot sheet-foot--split">
      ${isEdit ? `<button type="button" class="btn btn-danger-ghost" data-action="delete-med">${icon('trash')} 删除</button><button type="button" class="btn btn-primary btn-grow" data-action="save-med">保存修改</button>` : `<button type="button" class="btn btn-ghost" data-action="close-overlay">取消</button><button type="button" class="btn btn-primary btn-grow" data-action="save-med">${icon('check')} 添加用药</button>`}
    </div>`;
}

function renderDoseOverlay() {
  const key = ui.overlay?.key;
  const parsed = C.parseDoseKey(key || '');
  const med = state.meds.find((m) => m.id === parsed.medId);
  if (!med) {
    return `${sheetHeader('用药记录')}<div class="sheet-body"><p class="card-empty">这项用药计划已不存在，可能已被删除或修改。</p><div class="sheet-foot"><button type="button" class="btn btn-primary btn-block" data-action="close-overlay">知道了</button></div></div>`;
  }
  const status = state.doseLogs?.[key]?.status || null;
  return `${sheetHeader('用药记录', { sub: `${esc(C.shortDateWithWeekday(parsed.date))} · ${parsed.time}` })}
    <div class="sheet-body">
      <div class="dose-sheet-card">
        <span class="dose-sheet-icon">${icon('pill')}</span>
        <div><p class="dose-sheet-time">${parsed.time} 的用药</p><h3>${esc(med.name)}</h3>${med.dose ? `<p>${esc(med.dose)}</p>` : ''}</div>
      </div>
      <p class="field-label dose-choose-label">这次想记录为</p>
      <div class="dose-options">
        <button type="button" class="dose-option${status === 'taken' ? ' is-active is-taken' : ''}" data-action="set-dose" data-status="taken"><span class="dose-option-icon">${icon('check')}</span><span><strong>已服用</strong><small>记下这次已经服用了</small></span></button>
        <button type="button" class="dose-option${status === 'skipped' ? ' is-active is-skipped' : ''}" data-action="set-dose" data-status="skipped"><span class="dose-option-icon">${icon('minus')}</span><span><strong>这次跳过</strong><small>记下这次没有服用</small></span></button>
      </div>
      ${status ? `<button type="button" class="text-link dose-clear-link" data-action="clear-dose">${icon('refresh')} 清除这次记录</button>` : ''}
      <p class="med-footnote">${icon('info')} 如果这次是漏服或不确定是否服过，不要自行补服双倍剂量或调整方案，请先咨询医生或药师。</p>
    </div>`;
}

// ---------------------------------------------------------------------------
// 安全与求助
// ---------------------------------------------------------------------------

function renderSafetyOverlay() {
  return `${sheetHeader('安全与求助', { sub: '如果你正处于危险中，请先联系现实中的人' })}
    <div class="sheet-body safety-body">
      <section class="safety-alert">
        <span class="safety-alert-icon">${icon('alert')}</span>
        <div>
          <h3>如果你有伤害自己或他人的想法、计划，或正面临危险</h3>
          <ul>
            <li>不要独处，先联系一位你信任的人陪在身边。</li>
            <li>远离可能用来伤害自己或他人的物品，或离开危险环境。</li>
            <li>立即拨打当地急救电话，或前往最近的急诊。如果无法保证安全，请拨打报警电话。</li>
          </ul>
        </div>
      </section>
      <div class="safety-actions">
        <a class="btn btn-danger" href="tel:120">中国大陆 · 急救 120</a>
        <a class="btn btn-outline" href="tel:110">报警 110</a>
        <a class="btn btn-outline" href="tel:12356">心理援助热线 12356</a>
      </div>
      <p class="safety-note">以上为中国大陆常用号码，服务与开通情况以当地实际为准。如果你在其他国家或地区，请拨打当地的紧急服务电话或前往最近的急诊。栖心无法监测你的状态，也不能替你联系任何人。</p>
      <section class="safety-section">
        <h3>${icon('heart')} 如果不是紧急危险，但持续感到困扰</h3>
        <p>可以考虑预约精神科 / 心理科，或联系有资质的心理咨询师进行评估。把最近的情绪、睡眠、身体不适和用药记录带给专业人员，可能有助于沟通。</p>
      </section>
      <section class="safety-section">
        <h3>${icon('pill')} 关于用药</h3>
        <p>不要自行停药、换药或调整剂量。如果出现严重或让你担心的不适，请及时联系开药医生、药师或就医。本应用中的“跳过”“未记录”只是记录状态，不代表医疗建议。</p>
      </section>
      <section class="safety-section">
        <h3>${icon('info')} 栖心能做什么、不能做什么</h3>
        <p>栖心是一个本地运行的自助觉察工具，受认知行为疗法启发，帮助你记录情绪、身体感受、睡眠和用药，并练习一些情绪调节方法。它不是心理治疗，不提供诊断，不替代专业意见，也不是紧急援助服务。</p>
      </section>
    </div>
    <div class="sheet-foot"><button type="button" class="btn btn-primary btn-block" data-action="close-overlay">我明白了</button></div>`;
}

// ---------------------------------------------------------------------------
// 根渲染
// ---------------------------------------------------------------------------

function renderApp() {
  const view = document.getElementById('view');
  const nav = document.getElementById('bottom-nav');
  if (!view) return;
  if (!state.onboarded) {
    document.body.classList.add('onboarding-mode');
    if (nav) nav.hidden = true;
    view.innerHTML = renderOnboarding();
    return;
  }
  document.body.classList.remove('onboarding-mode');
  if (nav) nav.hidden = false;
  let html = '';
  switch (ui.route) {
    case 'records':
      html = renderRecords();
      break;
    case 'insights':
      html = renderInsights();
      break;
    case 'practice':
      html = renderPractice();
      break;
    case 'me':
      html = renderMe();
      break;
    case 'today':
    default:
      html = renderToday();
  }
  view.innerHTML = html;
  renderNav();
}

function renderAll() {
  renderApp();
  renderOverlay();
}

function navigate(route) {
  if (!TABS.some((t) => t.id === route)) return;
  ui.route = route;
  renderApp();
  window.scrollTo(0, 0);
}

function stopTimer(breath) {
  if (breath?.timer) {
    clearInterval(breath.timer);
    breath.timer = null;
  }
}

function closeOverlay() {
  if (ui.breath) stopTimer(ui.breath);
  ui.overlay = null;
  ui.confirm = null;
  renderOverlay();
}

function cancelConfirm() {
  const c = ui.confirm;
  ui.confirm = null;
  ui.overlay = c?.returnTo || null;
  renderOverlay();
}

function acceptConfirm() {
  const c = ui.confirm;
  if (!c) return;
  ui.confirm = null;
  ui.overlay = null;
  try {
    if (typeof c.onConfirm === 'function') c.onConfirm();
  } catch (error) {
    console.error(error);
    showToast('操作没有完成，请再试一次。', 'error');
    renderAll();
  }
}

function syncDemoFlag() {
  if (!state.demo) return;
  const hasDemo =
    state.checkins.some((x) => x.demo) ||
    state.thoughtRecords.some((x) => x.demo) ||
    state.activities.some((x) => x.demo) ||
    state.copingCards.some((x) => x.demo) ||
    state.meds.some((x) => x.demo);
  if (!hasDemo) state.demo = false;
}

function focusField(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

// ---------------------------------------------------------------------------
// 保存与修改数据
// ---------------------------------------------------------------------------

function saveCheckin() {
  const d = ui.checkin;
  if (!d) return;
  let sleepHours = d.sleepHours;
  if (sleepHours !== null && sleepHours !== '') {
    const n = Number(sleepHours);
    if (!Number.isFinite(n) || n < 0 || n > 24) {
      showToast('睡眠时长请填写 0–24 之间的小时数。', 'error');
      focusField('checkinSleepHours');
      return;
    }
    sleepHours = C.round1(n);
  } else {
    sleepHours = null;
  }
  const demoBefore = state.demo;
  if (demoBefore) C.clearDemoData(state);
  const now = nowIso();
  const existing = !demoBefore && d.mode === 'edit' ? state.checkins.find((c) => c.id === d.id) : null;
  const record = {
    id: existing?.id || C.uid('c'),
    createdAt: d.mode === 'edit' && d.createdAt ? d.createdAt : now,
    updatedAt: now,
    mood: Number(d.mood),
    energy: Number(d.energy),
    anxiety: Number(d.anxiety),
    emotions: [...d.emotions].slice(0, 3),
    body: d.body.map((b) => ({ region: b.region, symptoms: [...b.symptoms], intensity: Number(b.intensity) })),
    triggers: [...d.triggers],
    sleepHours,
    sleepQuality: d.sleepQuality,
    note: String(d.note || '').trim().slice(0, 2000),
    demo: false,
  };
  if (existing) Object.assign(existing, record);
  else state.checkins.push(record);
  persist();
  ui.overlay = null;
  ui.checkin = null;
  renderAll();
  window.scrollTo(0, 0);
  showToast(demoBefore ? '示例已清除，这次觉察已保存。' : existing ? '已更新这条觉察记录。' : '已记下这次觉察。谢谢你愿意看见自己。');
}

function saveThought() {
  const d = ui.thought;
  if (!d) return;
  if (!d.situation.trim()) {
    showToast('先写下发生了什么，哪怕只有一句。', 'error');
    focusField('thoughtSituation');
    return;
  }
  if (!d.automaticThought.trim()) {
    showToast('写下当时脑海里冒出的那句话。', 'error');
    focusField('thoughtAutomatic');
    return;
  }
  if (!d.balancedThought.trim()) {
    showToast('试着写一个更平衡的说法，不用完美。', 'error');
    focusField('thoughtBalanced');
    return;
  }
  const demoBefore = state.demo;
  if (demoBefore) C.clearDemoData(state);
  const now = nowIso();
  const existing = !demoBefore && d.mode === 'edit' ? state.thoughtRecords.find((t) => t.id === d.id) : null;
  const record = {
    id: existing?.id || C.uid('t'),
    createdAt: existing?.createdAt || d.createdAt || now,
    updatedAt: now,
    situation: d.situation.trim().slice(0, 1000),
    automaticThought: d.automaticThought.trim().slice(0, 1000),
    emotions: [...d.emotions].slice(0, 3),
    intensityBefore: Number(d.intensityBefore),
    evidenceFor: d.evidenceFor.trim().slice(0, 1500),
    evidenceAgainst: d.evidenceAgainst.trim().slice(0, 1500),
    balancedThought: d.balancedThought.trim().slice(0, 1500),
    intensityAfter: Number(d.intensityAfter),
    nextStep: d.nextStep.trim().slice(0, 300),
    demo: false,
  };
  if (existing) Object.assign(existing, record);
  else state.thoughtRecords.push(record);
  persist();
  ui.thought = null;
  ui.overlay = { type: 'thoughtDetail', id: record.id };
  renderAll();
  showToast(demoBefore ? '示例已清除，想法记录已保存。' : '想法记录已保存。新的视角，需要慢慢练习。');
}

function saveActivity() {
  const d = ui.activity;
  if (!d) return;
  const title = d.title.trim();
  if (!title) {
    showToast('先写下你想尝试的一件小事。', 'error');
    focusField('activityTitle');
    return;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date || '')) {
    showToast('请选择一个计划日期。', 'error');
    focusField('activityDate');
    return;
  }
  const demoBefore = state.demo;
  if (demoBefore) C.clearDemoData(state);
  const existing = !demoBefore && d.mode === 'edit' ? state.activities.find((a) => a.id === d.id) : null;
  if (existing) {
    Object.assign(existing, {
      title: title.slice(0, 120),
      category: d.category,
      date: d.date,
      time: C.isValidTimeOptional(d.time) ? d.time || '' : '',
      expectedPleasure: Number(d.expectedPleasure),
      expectedMastery: Number(d.expectedMastery),
    });
  } else {
    state.activities.push({
      id: C.uid('a'),
      createdAt: nowIso(),
      date: d.date,
      time: d.time || '',
      title: title.slice(0, 120),
      category: d.category,
      expectedPleasure: Number(d.expectedPleasure),
      expectedMastery: Number(d.expectedMastery),
      status: 'planned',
      actualPleasure: null,
      actualMastery: null,
      note: '',
      completedAt: null,
      demo: false,
    });
  }
  persist();
  ui.activity = null;
  ui.overlay = { type: 'activityList' };
  renderAll();
  showToast(demoBefore ? '示例已清除，已保存你的行动安排。' : '已保存行动安排。');
}

function saveActivityComplete() {
  const d = ui.activityDone;
  if (!d) return;
  const demoBefore = state.demo;
  if (demoBefore) C.clearDemoData(state);
  const now = nowIso();
  const existing = !demoBefore ? state.activities.find((a) => a.id === d.sourceId) : null;
  const values = {
    title: d.title.slice(0, 120),
    category: d.category,
    date: d.date,
    time: d.time || '',
    expectedPleasure: Number(d.expectedPleasure),
    expectedMastery: Number(d.expectedMastery),
    status: 'done',
    actualPleasure: Number(d.actualPleasure),
    actualMastery: Number(d.actualMastery),
    note: String(d.note || '').trim().slice(0, 1000),
    completedAt: now,
    demo: false,
  };
  if (existing) Object.assign(existing, values);
  else state.activities.push({ id: C.uid('a'), createdAt: d.createdAt || now, ...values });
  persist();
  ui.activityDone = null;
  ui.overlay = { type: 'activityList' };
  renderAll();
  showToast(demoBefore ? '示例已清除，已保存你的这次尝试。' : '记下了。完成了这一小步。');
}

function saveCard(text) {
  const clean = String(text || '').trim();
  if (!clean) {
    showToast('先写下一句话，再添加到卡片。', 'error');
    return;
  }
  const demoBefore = state.demo;
  if (demoBefore) C.clearDemoData(state);
  state.copingCards.push({ id: C.uid('k'), text: clean.slice(0, 300), createdAt: nowIso(), demo: false });
  ui.cardDraft = { text: '' };
  persist();
  ui.overlay = { type: 'cards' };
  renderAll();
  showToast(demoBefore ? '示例已清除，你的应对卡已加入。' : '应对卡已加入。');
}

function saveMed() {
  const d = ui.med;
  if (!d) return;
  const name = d.name.trim();
  if (!name) {
    showToast('请填写药物名称。', 'error');
    focusField('medName');
    return;
  }
  const times = [...new Set(d.times.filter((t) => C.isValidTime(t)))].sort((a, b) => C.hmToMinutes(a) - C.hmToMinutes(b));
  if (!times.length) {
    showToast('请至少保留一个有效的服药时间。', 'error');
    return;
  }
  const demoBefore = state.demo;
  if (demoBefore) C.clearDemoData(state);
  const existing = !demoBefore && d.mode === 'edit' ? state.meds.find((m) => m.id === d.id) : null;
  if (existing) {
    Object.assign(existing, { name: name.slice(0, 100), dose: d.dose.trim().slice(0, 60), times, note: d.note.trim().slice(0, 300) });
  } else {
    state.meds.push({
      id: C.uid('m'),
      name: name.slice(0, 100),
      dose: d.dose.trim().slice(0, 60),
      times,
      active: true,
      startDate: C.dateKey(new Date()),
      note: d.note.trim().slice(0, 300),
      createdAt: nowIso(),
      demo: false,
    });
  }
  persist();
  ui.med = null;
  ui.overlay = null;
  renderAll();
  showToast(demoBefore ? '示例已清除，已添加你的用药计划。' : '用药计划已保存。');
}

function recordDose(key, status) {
  if (state.demo) {
    showToast('示例用药仅供预览。清除示例并添加自己的药物后，才能记录。');
    return;
  }
  const med = state.meds.find((m) => m.id === C.parseDoseKey(key).medId);
  if (!med) {
    showToast('这项用药计划已不存在。', 'error');
    return;
  }
  if (!state.doseLogs) state.doseLogs = {};
  if (status === null) delete state.doseLogs[key];
  else state.doseLogs[key] = { status, at: nowIso() };
  persist();
  ui.overlay = null;
  renderAll();
  showToast(status === 'taken' ? '已记录为已服用。' : status === 'skipped' ? '已记录为这次跳过。' : '已清除这次用药记录。');
}

function toggleDose(key) {
  if (state.demo) {
    showToast('示例用药仅供预览。清除示例并添加自己的药物后，才能记录。');
    return;
  }
  if (!state.doseLogs) state.doseLogs = {};
  const isTaken = state.doseLogs[key]?.status === 'taken';
  if (isTaken) delete state.doseLogs[key];
  else state.doseLogs[key] = { status: 'taken', at: nowIso() };
  persist();
  renderApp();
  showToast(isTaken ? '已取消这次服用记录。' : '已记录为已服用。');
}

function deleteCheckin(id) {
  showConfirm({
    title: '删除这条觉察记录？',
    message: '删除后无法恢复。',
    confirmLabel: '删除',
    danger: true,
    onConfirm: () => {
      state.checkins = state.checkins.filter((c) => c.id !== id);
      syncDemoFlag();
      persist();
      ui.overlay = null;
      renderAll();
      showToast('已删除这条觉察记录。');
    },
  });
}

function deleteThought(id) {
  showConfirm({
    title: '删除这条想法记录？',
    message: '删除后无法恢复。',
    confirmLabel: '删除',
    danger: true,
    onConfirm: () => {
      state.thoughtRecords = state.thoughtRecords.filter((t) => t.id !== id);
      syncDemoFlag();
      persist();
      ui.overlay = null;
      renderAll();
      showToast('已删除这条想法记录。');
    },
  });
}

function deleteActivity(id) {
  showConfirm({
    title: '删除这项行动？',
    message: '这项安排和它的完成记录都会被删除，无法恢复。',
    confirmLabel: '删除',
    danger: true,
    onConfirm: () => {
      state.activities = state.activities.filter((a) => a.id !== id);
      syncDemoFlag();
      persist();
      ui.overlay = { type: 'activityList' };
      renderAll();
      showToast('已删除这项行动。');
    },
  });
}

function deleteCard(id) {
  showConfirm({
    title: '删除这张应对卡？',
    message: '删除后无法恢复。',
    confirmLabel: '删除',
    danger: true,
    onConfirm: () => {
      state.copingCards = state.copingCards.filter((k) => k.id !== id);
      syncDemoFlag();
      persist();
      ui.overlay = { type: 'cards' };
      renderAll();
      showToast('已删除这张应对卡。');
    },
  });
}

function deleteMed(id) {
  const med = state.meds.find((m) => m.id === id);
  showConfirm({
    title: '删除这项用药计划？',
    message: `将删除「${med?.name || '这项用药'}」及它在本应用里的历史打卡记录，不会影响你的实际用药。删除后无法恢复。`,
    confirmLabel: '删除',
    danger: true,
    onConfirm: () => {
      state.meds = state.meds.filter((m) => m.id !== id);
      for (const key of Object.keys(state.doseLogs || {})) {
        if (C.parseDoseKey(key).medId === id) delete state.doseLogs[key];
      }
      syncDemoFlag();
      persist();
      ui.med = null;
      ui.overlay = null;
      renderAll();
      showToast('已删除这项用药计划。');
    },
  });
}

async function deliverFile(name, content, mime) {
  try {
    if (typeof File !== 'undefined' && navigator.canShare) {
      const file = new File([content], name, { type: mime });
      if (navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: name });
          return;
        } catch (error) {
          if (error && error.name === 'AbortError') return;
        }
      }
    }
  } catch (error) {
    // 某些浏览器会限制 canShare，继续使用普通下载。
  }
  try {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    showToast('文件已生成，请查看浏览器的“下载”或“文件”。');
  } catch (error) {
    showToast('导出失败，请换一个浏览器再试。', 'error');
  }
}

async function exportBackup() {
  const backup = { ...state, exportedAt: nowIso() };
  await deliverFile(`栖心-数据备份-${C.fileFriendlyDate()}.json`, JSON.stringify(backup, null, 2), 'application/json');
}

async function exportCSV() {
  if (!state.checkins.length) {
    showToast('还没有觉察记录可以导出。');
    return;
  }
  await deliverFile(`栖心-觉察记录-${C.fileFriendlyDate()}.csv`, C.checkinsToCSV(state.checkins), 'text/csv;charset=utf-8');
}

async function exportICS() {
  if (state.demo) {
    showToast('示例用药仅供预览。清除示例并添加自己的药物后，再导出提醒。');
    return;
  }
  const active = state.meds.filter((m) => m.active !== false && m.times?.length);
  if (!active.length) {
    showToast('先添加至少一项用药计划，再导出提醒。');
    return;
  }
  await deliverFile(`栖心-用药提醒-${C.fileFriendlyDate()}.ics`, C.buildMedicationICS(active, new Date()), 'text/calendar;charset=utf-8');
}

async function handleImportFile(event) {
  const input = event.target;
  const file = input.files && input.files[0];
  try {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('备份文件过大（超过 5 MB），无法导入。', 'error');
      return;
    }
    let raw;
    try {
      raw = JSON.parse(await file.text());
    } catch (error) {
      showToast('这不是有效的 JSON 备份文件。', 'error');
      return;
    }
    const checked = C.validateBackup(raw);
    if (!checked.ok) {
      showToast(checked.error || '备份文件格式不正确。', 'error');
      return;
    }
    const next = checked.state;
    showConfirm({
      title: '导入这份备份？',
      message: `将用备份替换当前设备上的所有记录（${next.checkins.length} 次觉察、${next.thoughtRecords.length} 条想法、${next.activities.length} 项行动、${next.meds.length} 项用药）。如果当前有重要记录，建议先导出备份。`,
      confirmLabel: '导入并替换',
      danger: true,
      onConfirm: () => {
        state = next;
        state.onboarded = true;
        persist();
        ui.route = 'today';
        ui.overlay = null;
        renderAll();
        window.scrollTo(0, 0);
        showToast('备份已导入。');
      },
    });
  } finally {
    input.value = '';
  }
}

// ---------------------------------------------------------------------------
// 呼吸计时器
// ---------------------------------------------------------------------------

function breathTick() {
  const b = ui.breath;
  if (!b || !b.running) return;
  const elapsed = (Date.now() - b.startedAt) / 1000;
  if (elapsed >= b.target) {
    b.elapsed = b.target;
    b.running = false;
    b.finished = true;
    stopTimer(b);
    if (ui.overlay?.type === 'breath') renderOverlay();
    return;
  }
  b.elapsed = elapsed;
  if (ui.overlay?.type !== 'breath') return;
  const info = breathPhaseInfo(elapsed);
  const orb = document.getElementById('breathOrb');
  const phaseEl = document.getElementById('breathPhase');
  const countEl = document.getElementById('breathCount');
  const remainEl = document.getElementById('breathRemain');
  if (orb) {
    orb.style.transitionDuration = `${info.transition}s`;
    orb.style.transform = `scale(${info.scale})`;
  }
  if (phaseEl) phaseEl.textContent = info.phase;
  if (countEl) countEl.textContent = String(info.count);
  if (remainEl) remainEl.textContent = formatSeconds(b.target - elapsed);
}

function toggleBreath() {
  const b = ui.breath;
  if (!b) return;
  if (b.running) {
    b.elapsed = (Date.now() - b.startedAt) / 1000;
    b.running = false;
    stopTimer(b);
    renderOverlay();
    return;
  }
  if (b.finished || b.elapsed >= b.target) {
    b.elapsed = 0;
    b.finished = false;
  }
  b.startedAt = Date.now() - b.elapsed * 1000;
  b.running = true;
  stopTimer(b);
  b.timer = setInterval(breathTick, 160);
  renderOverlay();
  breathTick();
}

function resetBreath() {
  const b = ui.breath;
  if (!b) return;
  stopTimer(b);
  b.elapsed = 0;
  b.running = false;
  b.finished = false;
  b.startedAt = null;
  renderOverlay();
}

function selectBreathDuration(seconds) {
  const b = ui.breath;
  if (!b) return;
  stopTimer(b);
  ui.breath = createBreathState(seconds);
  renderOverlay();
}

// ---------------------------------------------------------------------------
// 动作分发
// ---------------------------------------------------------------------------

function doAction(action, el) {
  const id = el.dataset.id;
  const value = el.dataset.value;
  switch (action) {
    case 'navigate':
      navigate(el.dataset.route);
      return;
    case 'onboarding-start':
      state.onboarded = true;
      ui.route = 'today';
      persist();
      renderApp();
      return;
    case 'onboarding-demo':
      state = C.createDemoData(new Date());
      ui.route = 'today';
      persist();
      renderAll();
      showToast('已载入示例数据。它只用于体验，随时可以清除。');
      return;
    case 'close-overlay':
      closeOverlay();
      return;
    case 'backdrop-close':
      if (ui.overlay?.type === 'confirm') cancelConfirm();
      else closeOverlay();
      return;
    case 'confirm-ok':
      acceptConfirm();
      return;
    case 'confirm-cancel':
      cancelConfirm();
      return;

    case 'open-checkin-new':
      ui.checkin = newCheckinDraft();
      ui.overlay = { type: 'checkin' };
      renderOverlay();
      return;
    case 'open-checkin-detail':
      ui.overlay = { type: 'checkinDetail', id };
      renderOverlay();
      return;
    case 'open-checkin-edit': {
      const record = state.checkins.find((c) => c.id === id);
      if (!record) return;
      ui.checkin = checkinDraftFromRecord(record);
      ui.overlay = { type: 'checkin' };
      renderOverlay();
      return;
    }
    case 'checkin-next':
      if (ui.checkin) ui.checkin.step = Math.min(3, ui.checkin.step + 1);
      renderOverlay();
      return;
    case 'checkin-prev':
      if (ui.checkin) ui.checkin.step = Math.max(1, ui.checkin.step - 1);
      renderOverlay();
      return;
    case 'toggle-checkin-emotion':
    case 'toggle-thought-emotion': {
      const draft = action === 'toggle-checkin-emotion' ? ui.checkin : ui.thought;
      if (!draft || !C.EMOTION_MAP[value]) return;
      const index = draft.emotions.indexOf(value);
      if (index >= 0) draft.emotions.splice(index, 1);
      else if (draft.emotions.length >= 3) showToast('最多选 3 个最贴近此刻的情绪词。');
      else draft.emotions.push(value);
      renderOverlay();
      return;
    }
    case 'toggle-body-region': {
      const d = ui.checkin;
      if (!d) return;
      const region = el.dataset.region;
      if (!C.REGION_MAP[region]) return;
      const index = d.body.findIndex((b) => b.region === region);
      if (index >= 0) d.body.splice(index, 1);
      else d.body.push({ region, symptoms: [], intensity: 4 });
      renderOverlay();
      return;
    }
    case 'checkin-body-view':
      if (ui.checkin) ui.checkin.view = el.dataset.view === 'back' ? 'back' : 'front';
      renderOverlay();
      return;
    case 'toggle-body-symptom': {
      const d = ui.checkin;
      if (!d) return;
      const item = d.body.find((b) => b.region === el.dataset.region);
      if (!item || !C.SYMPTOM_MAP[value]) return;
      const index = item.symptoms.indexOf(value);
      if (index >= 0) item.symptoms.splice(index, 1);
      else item.symptoms.push(value);
      renderOverlay();
      return;
    }
    case 'remove-body-region':
      if (ui.checkin) ui.checkin.body = ui.checkin.body.filter((b) => b.region !== el.dataset.region);
      renderOverlay();
      return;
    case 'toggle-checkin-trigger':
      if (ui.checkin && C.TRIGGER_MAP[value]) {
        const index = ui.checkin.triggers.indexOf(value);
        if (index >= 0) ui.checkin.triggers.splice(index, 1);
        else ui.checkin.triggers.push(value);
      }
      renderOverlay();
      return;
    case 'toggle-sleep-quality':
      if (ui.checkin) ui.checkin.sleepQuality = ui.checkin.sleepQuality === Number(value) ? null : Number(value);
      renderOverlay();
      return;
    case 'save-checkin':
      saveCheckin();
      return;
    case 'delete-checkin':
      deleteCheckin(id);
      return;

    case 'open-thought':
      ui.overlay = { type: 'thoughtList' };
      renderOverlay();
      return;
    case 'open-thought-new':
      ui.thought = newThoughtDraft();
      ui.overlay = { type: 'thought' };
      renderOverlay();
      return;
    case 'open-thought-detail':
      ui.overlay = { type: 'thoughtDetail', id };
      renderOverlay();
      return;
    case 'edit-thought': {
      const t = state.thoughtRecords.find((item) => item.id === id);
      if (!t) return;
      ui.thought = thoughtDraftFromRecord(t);
      ui.overlay = { type: 'thought' };
      renderOverlay();
      return;
    }
    case 'save-thought':
      saveThought();
      return;
    case 'delete-thought':
      deleteThought(id);
      return;

    case 'open-activity':
      ui.overlay = { type: 'activityList' };
      renderOverlay();
      return;
    case 'open-activity-new':
      ui.activity = newActivityDraft();
      ui.overlay = { type: 'activity' };
      renderOverlay();
      return;
    case 'open-activity-edit': {
      const a = state.activities.find((item) => item.id === id);
      if (!a) return;
      ui.activity = activityDraftFromRecord(a);
      ui.overlay = { type: 'activity' };
      renderOverlay();
      return;
    }
    case 'set-activity-category':
      if (ui.activity && C.ACTIVITY_CATEGORY_MAP[value]) ui.activity.category = value;
      renderOverlay();
      return;
    case 'save-activity':
      saveActivity();
      return;
    case 'open-activity-complete': {
      const a = state.activities.find((item) => item.id === id);
      if (!a) return;
      ui.activityDone = {
        sourceId: a.id,
        title: a.title || '（未命名行动）',
        category: a.category,
        date: a.date,
        time: a.time || '',
        expectedPleasure: a.expectedPleasure,
        expectedMastery: a.expectedMastery,
        actualPleasure: a.actualPleasure ?? a.expectedPleasure,
        actualMastery: a.actualMastery ?? a.expectedMastery,
        note: a.note || '',
        createdAt: a.createdAt,
      };
      ui.overlay = { type: 'activityComplete' };
      renderOverlay();
      return;
    }
    case 'save-activity-complete':
      saveActivityComplete();
      return;
    case 'delete-activity':
      deleteActivity(id);
      return;

    case 'open-cards':
      ui.cardDraft = { text: '' };
      ui.overlay = { type: 'cards' };
      renderOverlay();
      return;
    case 'save-card-text':
      saveCard(ui.cardDraft.text);
      return;
    case 'add-card-template': {
      const template = C.COPING_TEMPLATES[Number(el.dataset.index)];
      if (template) saveCard(template);
      return;
    }
    case 'delete-card':
      deleteCard(id);
      return;

    case 'open-breath':
      if (ui.breath) stopTimer(ui.breath);
      ui.breath = createBreathState(180);
      ui.overlay = { type: 'breath' };
      renderOverlay();
      return;
    case 'toggle-breath':
      toggleBreath();
      return;
    case 'reset-breath':
      resetBreath();
      return;
    case 'set-breath-duration':
      selectBreathDuration(Number(el.dataset.seconds));
      return;
    case 'open-grounding':
      ui.grounding = { step: 0 };
      ui.overlay = { type: 'grounding' };
      renderOverlay();
      return;
    case 'grounding-prev':
      if (ui.grounding) ui.grounding.step = Math.max(0, ui.grounding.step - 1);
      renderOverlay();
      return;
    case 'grounding-next':
      if (!ui.grounding) return;
      if (ui.grounding.step >= GROUNDING_STEPS.length - 1) {
        ui.grounding = null;
        ui.overlay = null;
        renderOverlay();
        showToast('你已经把注意力带回了此刻。');
      } else {
        ui.grounding.step += 1;
        renderOverlay();
      }
      return;

    case 'open-med-new':
      ui.med = newMedDraft();
      ui.overlay = { type: 'med' };
      renderOverlay();
      return;
    case 'open-med-edit': {
      const med = state.meds.find((m) => m.id === id);
      if (!med) return;
      ui.med = medDraftFromRecord(med);
      ui.overlay = { type: 'med' };
      renderOverlay();
      return;
    }
    case 'add-med-time': {
      if (!ui.med) return;
      if (ui.med.times.length >= 6) {
        showToast('每日服药时间最多添加 6 个。');
        return;
      }
      const candidate =
        ['12:00', '20:00', '18:00', '21:00', '09:00', '07:00', '22:00'].find((t) => !ui.med.times.includes(t)) || '08:30';
      ui.med.times.push(candidate);
      ui.med.times.sort((a, b) => C.hmToMinutes(a) - C.hmToMinutes(b));
      renderOverlay();
      return;
    }
    case 'remove-med-time': {
      if (!ui.med) return;
      const index = Number(el.dataset.index);
      if (ui.med.times.length <= 1) return;
      ui.med.times.splice(index, 1);
      renderOverlay();
      return;
    }
    case 'save-med':
      saveMed();
      return;
    case 'delete-med':
      deleteMed(ui.med?.id);
      return;

    case 'toggle-dose':
      toggleDose(el.dataset.key);
      return;
    case 'open-dose':
      if (state.demo) {
        showToast('示例用药仅供预览。清除示例并添加自己的药物后，才能记录。');
        return;
      }
      ui.overlay = { type: 'dose', key: el.dataset.key };
      renderOverlay();
      return;
    case 'set-dose':
      recordDose(ui.overlay?.key, el.dataset.status === 'skipped' ? 'skipped' : 'taken');
      return;
    case 'clear-dose':
      recordDose(ui.overlay?.key, null);
      return;

    case 'set-record-filter':
      if (RECORD_FILTERS.some((f) => f.id === el.dataset.filter)) {
        state.settings.recordsFilter = el.dataset.filter;
        persist();
        renderApp();
        window.scrollTo(0, 0);
      }
      return;
    case 'set-insight-range':
      state.settings.insightRange = Number(el.dataset.range) === 7 ? 7 : 30;
      persist();
      renderApp();
      return;

    case 'clear-demo':
      showConfirm({
        title: '清除示例数据？',
        message: '会移除当前所有示例内容。之后你可以在「我的」重新体验示例数据。',
        confirmLabel: '清除示例',
        onConfirm: () => {
          C.clearDemoData(state);
          persist();
          ui.overlay = null;
          renderAll();
          showToast('示例数据已清除。现在，这里是只属于你的空间。');
        },
      });
      return;
    case 'load-demo': {
      const activate = () => {
        state = C.createDemoData(new Date());
        ui.route = 'today';
        ui.overlay = null;
        persist();
        renderAll();
        window.scrollTo(0, 0);
        showToast('已载入示例数据。它只用于体验，随时可以清除。');
      };
      if (hasAnyData()) {
        showConfirm({
          title: '用示例数据替换当前内容？',
          message: '示例数据会替换这台设备上现有的全部记录。若当前记录重要，请先取消并导出备份。',
          confirmLabel: '替换为示例',
          danger: true,
          onConfirm: activate,
        });
      } else {
        activate();
      }
      return;
    }
    case 'clear-all':
      showConfirm({
        title: '清空全部数据？',
        message: '这会删除这台设备上的所有觉察、想法、行动、应对卡和用药记录，无法恢复。如果只是不想再看到示例，请使用「清除示例」。',
        confirmLabel: '确认清空',
        danger: true,
        onConfirm: () => {
          state = C.createEmptyState();
          state.onboarded = true;
          ui.route = 'today';
          ui.overlay = null;
          ui.checkin = null;
          ui.thought = null;
          ui.activity = null;
          ui.activityDone = null;
          ui.cardDraft = { text: '' };
          ui.med = null;
          ui.confirm = null;
          persist();
          renderAll();
          window.scrollTo(0, 0);
          showToast('已清空这台设备上的所有记录。');
        },
      });
      return;
    case 'export-json':
      exportBackup();
      return;
    case 'export-csv':
      exportCSV();
      return;
    case 'export-ics':
      exportICS();
      return;
    case 'import-json':
      document.getElementById('importFile')?.click();
      return;
    case 'open-safety':
      ui.overlay = { type: 'safety' };
      renderOverlay();
      return;
    case 'open-tool': {
      const tool = el.dataset.tool;
      if (tool === 'breath') doAction('open-breath', el);
      else if (tool === 'grounding') doAction('open-grounding', el);
      else if (tool === 'activity-new') doAction('open-activity-new', el);
      else if (tool === 'thought-list') doAction('open-thought', el);
      else if (tool === 'cards') doAction('open-cards', el);
      return;
    }
    default:
      return;
  }
}

// ---------------------------------------------------------------------------
// 事件委托与输入同步
// ---------------------------------------------------------------------------

function activeDraft() {
  switch (ui.overlay?.type) {
    case 'checkin':
      return ui.checkin;
    case 'thought':
      return ui.thought;
    case 'activity':
      return ui.activity;
    case 'activityComplete':
      return ui.activityDone;
    case 'cards':
      return ui.cardDraft;
    case 'med':
      return ui.med;
    default:
      return null;
  }
}

function updateRangeUI(el) {
  const min = Number(el.min || 0);
  const max = Number(el.max || 10);
  const pct = max === min ? 0 : ((Number(el.value) - min) / (max - min)) * 100;
  el.style.setProperty('--pct', `${Math.max(0, Math.min(100, pct))}%`);
  const key = el.dataset.out || el.dataset.model;
  if (key) {
    const out = document.querySelector(`[data-range-out="${key}"]`);
    if (out) out.textContent = el.value;
  }
}

function handleInput(e) {
  const el = e.target;
  if (!el || !el.matches || !el.matches('input, textarea')) return;
  if (el.matches('[data-time-index]')) {
    if (ui.overlay?.type === 'med' && ui.med) {
      const index = Number(el.dataset.timeIndex);
      if (Number.isInteger(index) && index >= 0 && index < ui.med.times.length) ui.med.times[index] = el.value;
    }
    return;
  }
  const field = el.dataset.model;
  if (!field) return;
  const draft = activeDraft();
  if (!draft) return;
  if (field === 'body-intensity') {
    const item = ui.checkin?.body.find((b) => b.region === el.dataset.region);
    if (item) {
      item.intensity = Number(el.value);
      updateRangeUI(el);
    }
    return;
  }
  let next;
  if (el.type === 'range') {
    next = Number(el.value);
  } else if (el.dataset.numeric) {
    next = el.value === '' ? null : Number(el.value);
    if (next !== null && !Number.isFinite(next)) next = null;
  } else {
    next = el.value;
  }
  draft[field] = next;
  if (el.type === 'range') updateRangeUI(el);
  if (ui.overlay?.type === 'checkin' && field === 'mood') {
    const word = document.querySelector('[data-mood-word]');
    if (word) word.textContent = C.moodWord(next);
    el.setAttribute('aria-valuetext', C.moodWord(next));
  }
}

function handleChange(e) {
  const el = e.target;
  if (!el || !el.matches) return;
  if (el.id === 'importFile') return;
  if (el.matches('[data-time-index], [data-model]')) handleInput(e);
}

function handleClick(e) {
  const el = e.target.closest ? e.target.closest('[data-action]') : null;
  if (!el) return;
  const action = el.dataset.action;
  if (!action) return;
  e.preventDefault();
  try {
    doAction(action, el);
  } catch (error) {
    console.error(error);
    showToast('出了点小问题，请再试一次。', 'error');
  }
}

function handleKeydown(e) {
  if (e.key === 'Escape' && ui.overlay) {
    e.preventDefault();
    if (ui.overlay.type === 'confirm') cancelConfirm();
    else closeOverlay();
    return;
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target?.matches) {
    const target = e.target.closest ? e.target.closest('[role="button"][data-action]') : null;
    if (target && target.tagName.toLowerCase() !== 'button' && target.tagName.toLowerCase() !== 'a') {
      e.preventDefault();
      target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    }
  }
}

function init() {
  renderApp();
  renderOverlay();
  document.addEventListener('click', handleClick);
  document.addEventListener('input', handleInput);
  document.addEventListener('change', handleChange);
  document.addEventListener('keydown', handleKeydown);
  const importInput = document.getElementById('importFile');
  if (importInput) importInput.addEventListener('change', handleImportFile);
  window.addEventListener('beforeunload', () => {
    if (ui.breath) stopTimer(ui.breath);
  });
  if ('serviceWorker' in navigator && !new URLSearchParams(window.location.search).has('selftest')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}

init();

// 开发/验收用：只有在地址后加 ?selftest=1 时才会加载浏览器自测脚本。
if (new URLSearchParams(window.location.search).has('selftest')) {
  import('../tests/browser-smoke.js')
    .then((module) => module.run())
    .catch((error) => {
      console.error(error);
      const pre = document.createElement('pre');
      pre.id = 'selftest-result';
      pre.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff;color:#300;padding:20px;overflow:auto;white-space:pre-wrap;font:13px monospace;';
      pre.textContent = `SELFTEST LOAD FAILED\n${error && error.stack ? error.stack : error}`;
      document.body.appendChild(pre);
    });
}
