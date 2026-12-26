/**
 * 栖心 · 核心数据层
 * 这里只放纯函数：常量、数据校验、分析、示例数据与导出。
 * 不依赖 DOM，因此可以直接用 Node.js 做单元测试。
 */

export const APP_VERSION = '1.0.0';
export const STORAGE_KEY = 'qixin-state-v1';

export const EMOTION_GROUPS = [
  { id: 'low', label: '低落', color: '#56768C', soft: '#E6EDF1' },
  { id: 'anxious', label: '焦虑', color: '#956828', soft: '#F5EAD6' },
  { id: 'angry', label: '生气', color: '#A45644', soft: '#F8E5DE' },
  { id: 'tired', label: '疲惫', color: '#746590', soft: '#EEEAF4' },
  { id: 'calm', label: '平稳', color: '#407564', soft: '#E1EEE8' },
  { id: 'joy', label: '愉悦', color: '#916223', soft: '#F7EBD5' },
];

export const EMOTIONS = [
  { id: 'sad', label: '难过', group: 'low' },
  { id: 'lost', label: '失落', group: 'low' },
  { id: 'lonely', label: '孤独', group: 'low' },
  { id: 'wronged', label: '委屈', group: 'low' },
  { id: 'helpless', label: '无助', group: 'low' },
  { id: 'nervous', label: '紧张', group: 'anxious' },
  { id: 'worry', label: '担心', group: 'anxious' },
  { id: 'afraid', label: '害怕', group: 'anxious' },
  { id: 'uneasy', label: '不安', group: 'anxious' },
  { id: 'panicky', label: '慌乱', group: 'anxious' },
  { id: 'angry', label: '生气', group: 'angry' },
  { id: 'irritable', label: '烦躁', group: 'angry' },
  { id: 'dissatisfied', label: '不满', group: 'angry' },
  { id: 'disgusted', label: '厌恶', group: 'angry' },
  { id: 'tired', label: '疲惫', group: 'tired' },
  { id: 'numb', label: '麻木', group: 'tired' },
  { id: 'powerless', label: '无力', group: 'tired' },
  { id: 'confused', label: '迷茫', group: 'tired' },
  { id: 'calm', label: '平静', group: 'calm' },
  { id: 'relaxed', label: '放松', group: 'calm' },
  { id: 'safe', label: '安心', group: 'calm' },
  { id: 'hopeful', label: '有希望', group: 'calm' },
  { id: 'happy', label: '开心', group: 'joy' },
  { id: 'content', label: '满足', group: 'joy' },
  { id: 'grateful', label: '感激', group: 'joy' },
  { id: 'proud', label: '自豪', group: 'joy' },
  { id: 'energetic', label: '有活力', group: 'joy' },
];

export const EMOTION_MAP = Object.fromEntries(EMOTIONS.map((e) => [e.id, e]));
export const EMOTION_GROUP_MAP = Object.fromEntries(EMOTION_GROUPS.map((g) => [g.id, g]));

export const TRIGGERS = [
  { id: 'work', label: '工作 / 学习' },
  { id: 'relationships', label: '人际关系' },
  { id: 'family', label: '家庭' },
  { id: 'health', label: '健康' },
  { id: 'sleep', label: '睡眠' },
  { id: 'money', label: '经济' },
  { id: 'environment', label: '环境 / 天气' },
  { id: 'solitude', label: '独处' },
  { id: 'body', label: '身体不适' },
  { id: 'no_clear', label: '说不清 / 没有明确原因' },
];
export const TRIGGER_MAP = Object.fromEntries(TRIGGERS.map((t) => [t.id, t]));

export const REGIONS = [
  { id: 'head', label: '头面部', view: 'both' },
  { id: 'neck', label: '颈部', view: 'both' },
  { id: 'shoulders', label: '肩部', view: 'both' },
  { id: 'chest', label: '胸部', view: 'front' },
  { id: 'upper_back', label: '上背', view: 'back' },
  { id: 'abdomen', label: '腹部', view: 'front' },
  { id: 'lower_back', label: '腰背部', view: 'back' },
  { id: 'arms', label: '手臂与手', view: 'both' },
  { id: 'legs', label: '腿部与足', view: 'both' },
];
export const REGION_MAP = Object.fromEntries(REGIONS.map((r) => [r.id, r]));

export const SYMPTOMS = [
  { id: 'pain', label: '疼痛' },
  { id: 'ache', label: '酸胀' },
  { id: 'tight', label: '紧绷' },
  { id: 'numb', label: '麻木' },
  { id: 'fatigue', label: '乏力' },
  { id: 'dizzy', label: '头晕' },
  { id: 'palpitations', label: '心悸' },
  { id: 'nausea', label: '恶心' },
  { id: 'itch', label: '瘙痒' },
  { id: 'other', label: '其他' },
];
export const SYMPTOM_MAP = Object.fromEntries(SYMPTOMS.map((s) => [s.id, s]));

export const ACTIVITY_CATEGORIES = [
  { id: 'pleasant', label: '愉悦小事', color: '#C98A63', soft: '#F8E8DC' },
  { id: 'mastery', label: '掌控感', color: '#5F8779', soft: '#E2EEE8' },
  { id: 'body', label: '身体照顾', color: '#7A8FA5', soft: '#E6EDF3' },
  { id: 'social', label: '与人联结', color: '#B27A70', soft: '#F4E4E0' },
  { id: 'rest', label: '休息恢复', color: '#8A7CA2', soft: '#EDE8F3' },
  { id: 'other', label: '其他', color: '#7C8781', soft: '#ECEFEC' },
];
export const ACTIVITY_CATEGORY_MAP = Object.fromEntries(
  ACTIVITY_CATEGORIES.map((c) => [c.id, c]),
);

export const COGNITIVE_HINTS = [
  {
    name: '非黑即白',
    desc: '只看到“完全成功”或“彻底失败”，忽略了中间地带。',
  },
  {
    name: '灾难化',
    desc: '把一个可能的坏结果，直接跳到“最糟、最无法承受”的结局。',
  },
  {
    name: '读心术',
    desc: '在缺少证据时，认定别人正在负面地看待自己。',
  },
  {
    name: '预测未来',
    desc: '把担心当成已经发生的事实：“肯定会被拒绝”。',
  },
  {
    name: '以偏概全',
    desc: '用一次经历推断全部：“这次没做好，我总是做不好”。',
  },
  {
    name: '应该句式',
    desc: '用“应该、必须、绝不能”要求自己或他人，很少留下弹性。',
  },
  {
    name: '情绪化推理',
    desc: '因为感觉很糟，就认定事情一定也很糟：“我感到内疚，所以我一定有错”。',
  },
  {
    name: '选择性注意',
    desc: '只注意到不符合期待的部分，忽略已经做到或发生的其他信息。',
  },
];

export const THOUGHT_PROMPTS = [
  '支持这个想法的事实有哪些？反对它的事实又有哪些？',
  '如果是好朋友遇到同样的事，我会怎么对他说？',
  '最坏、最好、最可能出现的情况分别是什么？',
  '即使担心的事真的发生，我可以怎样应对？',
  '这个想法是在保护我什么？换一种更贴近事实的说法会是什么？',
];

export const COPING_TEMPLATES = [
  '我现在感到＿＿＿，但这只是一种感受。它会出现，也会起落，不等于事实。',
  '我可以先做一件很小的、照顾自己的事：＿＿＿。不需要一次解决所有问题。',
  '先专注于接下来的 10 分钟。我可以慢慢呼气，再决定下一步。',
  '想法不是命令。我可以注意到它，然后选择对自己有帮助的行动。',
];

export const MOOD_WORDS = [
  { min: 0, max: 1, label: '很难受' },
  { min: 2, max: 3, label: '有些低落' },
  { min: 4, max: 5, label: '有些起伏' },
  { min: 6, max: 7, label: '还算平稳' },
  { min: 8, max: 9, label: '比较舒展' },
  { min: 10, max: 10, label: '很舒服' },
];

export function moodWord(score) {
  const n = Number(score);
  return (MOOD_WORDS.find((w) => n >= w.min && n <= w.max) || MOOD_WORDS[3]).label;
}

export const SLEEP_QUALITY_LABELS = ['很差', '偏差', '一般', '不错', '很好'];

// ---------------------------------------------------------------------------
// 基础工具
// ---------------------------------------------------------------------------

export function uid(prefix = 'id') {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${random}`;
}

export function clamp(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

export function round1(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? Math.round(n * 10) / 10 : null;
}

export function average(values) {
  const nums = (values || [])
    .filter((v) => v !== null && v !== undefined && v !== '')
    .map(Number)
    .filter((n) => Number.isFinite(n));
  if (!nums.length) return null;
  return nums.reduce((sum, n) => sum + n, 0) / nums.length;
}

export function pad2(n) {
  return String(n).padStart(2, '0');
}

export function dateKey(value = new Date()) {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return dateKey(new Date());
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function parseKey(key) {
  const [y, m, d] = String(key).split('-').map(Number);
  return new Date(y || 1970, (m || 1) - 1, d || 1);
}

export function addDays(key, amount) {
  const d = parseKey(key);
  d.setDate(d.getDate() + amount);
  return dateKey(d);
}

export function rangeKeys(endKey, days) {
  const out = [];
  for (let i = days - 1; i >= 0; i -= 1) out.push(addDays(endKey, -i));
  return out;
}

export function weekdayLabel(key) {
  return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][parseKey(key).getDay()];
}

export function shortDate(key) {
  const d = parseKey(key);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

export function shortDateWithWeekday(key) {
  return `${shortDate(key)} · ${weekdayLabel(key)}`;
}

export function timeHM(value) {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

export function hmToMinutes(hm) {
  const [h, m] = String(hm).split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

export function isValidTime(hm) {
  if (!/^\d{2}:\d{2}$/.test(String(hm))) return false;
  const [h, m] = hm.split(':').map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

export function localDateTime(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${dateKey(d)} ${timeHM(d)}`;
}

export function relativeDayLabel(key, todayKey) {
  if (key === todayKey) return '今天';
  if (key === addDays(todayKey, -1)) return '昨天';
  if (key === addDays(todayKey, 1)) return '明天';
  const d = parseKey(key);
  const today = parseKey(todayKey);
  const sameYear = d.getFullYear() === today.getFullYear();
  return `${sameYear ? '' : `${d.getFullYear()}年`}${d.getMonth() + 1}月${d.getDate()}日 ${weekdayLabel(key)}`;
}

export function daysBetweenKeys(a, b) {
  const start = parseKey(a);
  const end = parseKey(b);
  return Math.round((end.getTime() - start.getTime()) / 86400000);
}

// ---------------------------------------------------------------------------
// 默认状态与导入校验
// ---------------------------------------------------------------------------

export function createEmptyState() {
  return {
    version: 1,
    onboarded: false,
    demo: false,
    checkins: [],
    thoughtRecords: [],
    activities: [],
    copingCards: [],
    meds: [],
    doseLogs: {},
    settings: { insightRange: 30, recordsFilter: 'checkin' },
  };
}

const str = (value, max = 5000) => (typeof value === 'string' ? value.slice(0, max) : '');
const num = (value, min, max, fallback) => {
  if (value === null || value === undefined || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};
const int = (value, min, max, fallback) => Math.round(num(value, min, max, fallback));
const knownArray = (value, map) =>
  Array.isArray(value) ? [...new Set(value.filter((v) => typeof v === 'string' && map[v]))] : [];

function validIso(value) {
  if (typeof value !== 'string') return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function sanitizeCheckin(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const createdAt = validIso(raw.createdAt) || validIso(raw.updatedAt);
  if (!createdAt) return null;
  const body = Array.isArray(raw.body)
    ? raw.body
        .filter((b) => b && typeof b === 'object' && REGION_MAP[b.region])
        .map((b) => ({
          region: b.region,
          symptoms: knownArray(b.symptoms, SYMPTOM_MAP),
          intensity: int(b.intensity, 0, 10, 4),
        }))
    : [];
  // 同一个部位只保留一次（取较新的数据）
  const uniqueBody = [];
  const seen = new Set();
  for (const item of body) {
    if (seen.has(item.region)) continue;
    seen.add(item.region);
    uniqueBody.push(item);
  }
  const sleepRaw = raw.sleepHours;
  const sleepHours =
    sleepRaw === null || sleepRaw === undefined || sleepRaw === ''
      ? null
      : round1Safe(num(sleepRaw, 0, 24, null));
  const sleepQuality =
    raw.sleepQuality === null || raw.sleepQuality === undefined || raw.sleepQuality === ''
      ? null
      : int(raw.sleepQuality, 1, 5, null);
  return {
    id: str(raw.id, 100) || uid('c'),
    createdAt,
    updatedAt: validIso(raw.updatedAt) || createdAt,
    mood: int(raw.mood, 0, 10, 5),
    energy: int(raw.energy, 0, 10, 5),
    anxiety: int(raw.anxiety, 0, 10, 0),
    emotions: knownArray(raw.emotions, EMOTION_MAP).slice(0, 3),
    body: uniqueBody.slice(0, 12),
    triggers: knownArray(raw.triggers, TRIGGER_MAP),
    sleepHours,
    sleepQuality,
    note: str(raw.note, 3000),
    demo: Boolean(raw.demo),
  };
}

function round1Safe(value) {
  return Number.isFinite(value) ? Math.round(value * 10) / 10 : null;
}

function sanitizeThought(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const createdAt = validIso(raw.createdAt) || new Date().toISOString();
  return {
    id: str(raw.id, 100) || uid('t'),
    createdAt,
    updatedAt: validIso(raw.updatedAt) || createdAt,
    situation: str(raw.situation, 2000),
    automaticThought: str(raw.automaticThought, 2000),
    emotions: knownArray(raw.emotions, EMOTION_MAP).slice(0, 3),
    intensityBefore: int(raw.intensityBefore, 0, 10, 6),
    evidenceFor: str(raw.evidenceFor, 3000),
    evidenceAgainst: str(raw.evidenceAgainst, 3000),
    balancedThought: str(raw.balancedThought, 3000),
    intensityAfter: int(raw.intensityAfter, 0, 10, 4),
    nextStep: str(raw.nextStep, 500),
    demo: Boolean(raw.demo),
  };
}

function sanitizeActivity(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const createdAt = validIso(raw.createdAt) || new Date().toISOString();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(raw.date || '') ? raw.date : dateKey(new Date(createdAt));
  return {
    id: str(raw.id, 100) || uid('a'),
    createdAt,
    date,
    time: isValidTimeOptional(raw.time) ? raw.time : '',
    title: str(raw.title, 300),
    category: ACTIVITY_CATEGORY_MAP[raw.category] ? raw.category : 'other',
    expectedPleasure: int(raw.expectedPleasure, 0, 10, 5),
    expectedMastery: int(raw.expectedMastery, 0, 10, 5),
    status: raw.status === 'done' ? 'done' : 'planned',
    actualPleasure:
      raw.actualPleasure === null || raw.actualPleasure === undefined
        ? null
        : int(raw.actualPleasure, 0, 10, 5),
    actualMastery:
      raw.actualMastery === null || raw.actualMastery === undefined
        ? null
        : int(raw.actualMastery, 0, 10, 5),
    note: str(raw.note, 1500),
    completedAt: validIso(raw.completedAt),
    demo: Boolean(raw.demo),
  };
}

function isValidTimeOptional(value) {
  return value === '' || value === null || value === undefined || isValidTime(value);
}

function sanitizeCard(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const text = str(raw.text, 1000).trim();
  if (!text) return null;
  const createdAt = validIso(raw.createdAt) || new Date().toISOString();
  return { id: str(raw.id, 100) || uid('k'), text, createdAt, demo: Boolean(raw.demo) };
}

function sanitizeMed(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const times = Array.isArray(raw.times)
    ? [...new Set(raw.times.filter((t) => isValidTime(t)))].sort(
        (a, b) => hmToMinutes(a) - hmToMinutes(b),
      )
    : [];
  if (!times.length) return null;
  const name = str(raw.name, 200).trim();
  if (!name) return null;
  const createdAt = validIso(raw.createdAt) || new Date().toISOString();
  const startDate = /^\d{4}-\d{2}-\d{2}$/.test(raw.startDate || '')
    ? raw.startDate
    : dateKey(new Date(createdAt));
  return {
    id: str(raw.id, 100) || uid('m'),
    name,
    dose: str(raw.dose, 100).trim(),
    times,
    active: raw.active !== false,
    startDate,
    note: str(raw.note, 500),
    createdAt,
    demo: Boolean(raw.demo),
  };
}

function sanitizeDoseLogs(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [key, value] of Object.entries(raw)) {
    if (!value || typeof value !== 'object') continue;
    if (value.status !== 'taken' && value.status !== 'skipped') continue;
    const at = validIso(value.at);
    if (!at) continue;
    const parts = key.split('|');
    if (parts.length !== 3 || !/^\d{4}-\d{2}-\d{2}$/.test(parts[0]) || !isValidTime(parts[2])) continue;
    out[key] = { status: value.status, at };
  }
  return out;
}

export function normalizeState(raw) {
  const base = createEmptyState();
  if (!raw || typeof raw !== 'object') return base;
  return {
    version: 1,
    onboarded: Boolean(raw.onboarded),
    demo: Boolean(raw.demo),
    checkins: Array.isArray(raw.checkins)
      ? raw.checkins.map(sanitizeCheckin).filter(Boolean)
      : [],
    thoughtRecords: Array.isArray(raw.thoughtRecords)
      ? raw.thoughtRecords.map(sanitizeThought).filter(Boolean)
      : [],
    activities: Array.isArray(raw.activities)
      ? raw.activities.map(sanitizeActivity).filter(Boolean)
      : [],
    copingCards: Array.isArray(raw.copingCards)
      ? raw.copingCards.map(sanitizeCard).filter(Boolean)
      : [],
    meds: Array.isArray(raw.meds) ? raw.meds.map(sanitizeMed).filter(Boolean) : [],
    doseLogs: sanitizeDoseLogs(raw.doseLogs),
    settings: {
      insightRange: raw.settings?.insightRange === 7 ? 7 : 30,
      recordsFilter: ['checkin', 'thought', 'activity', 'dose'].includes(
        raw.settings?.recordsFilter,
      )
        ? raw.settings.recordsFilter
        : 'checkin',
    },
  };
}

export function validateBackup(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: '备份文件格式不正确。' };
  }
  const requiredArrays = ['checkins', 'thoughtRecords', 'activities', 'copingCards', 'meds'];
  for (const field of requiredArrays) {
    if (!Array.isArray(raw[field])) return { ok: false, error: `备份缺少有效字段：${field}` };
  }
  if (raw.doseLogs !== undefined && (typeof raw.doseLogs !== 'object' || Array.isArray(raw.doseLogs) || raw.doseLogs === null)) {
    return { ok: false, error: '备份中的用药记录格式不正确。' };
  }
  if (raw.version !== undefined && raw.version !== 1) {
    return { ok: false, error: '暂不支持这个备份版本。' };
  }
  return { ok: true, state: normalizeState(raw) };
}

// ---------------------------------------------------------------------------
// 用药计划与依从性
// ---------------------------------------------------------------------------

export function doseKey(date, medId, time) {
  return `${date}|${medId}|${time}`;
}

export function parseDoseKey(key) {
  const [date, medId, time] = String(key).split('|');
  return { date, medId, time };
}

export function medsForDate(meds, date) {
  return (meds || []).filter(
    (m) =>
      m &&
      m.active !== false &&
      /^\d{4}-\d{2}-\d{2}$/.test(m.startDate || '') &&
      m.startDate <= date &&
      Array.isArray(m.times) &&
      m.times.length,
  );
}

export function getScheduledDoses(meds, date) {
  const out = [];
  for (const med of medsForDate(meds, date)) {
    for (const time of [...med.times].sort((a, b) => hmToMinutes(a) - hmToMinutes(b))) {
      out.push({ key: doseKey(date, med.id, time), date, medId: med.id, time, med });
    }
  }
  return out.sort((a, b) => hmToMinutes(a.time) - hmToMinutes(b.time));
}

export function getTodayDoses(state, now = new Date()) {
  const key = dateKey(now);
  return getScheduledDoses(state.meds, key).map((dose) => ({
    ...dose,
    log: state.doseLogs?.[dose.key] || null,
  }));
}

export function computeAdherence(meds, doseLogs, keys, now = new Date()) {
  const todayKey = dateKey(now);
  const nowHM = timeHM(now);
  let scheduled = 0;
  let taken = 0;
  let skipped = 0;
  let pending = 0;
  const byDay = {};
  for (const key of keys) {
    const day = { scheduled: 0, taken: 0, skipped: 0, pending: 0, rate: null };
    for (const dose of getScheduledDoses(meds, key)) {
      const log = doseLogs?.[dose.key] || null;
      if (key > todayKey) {
        day.pending += 1;
        continue;
      }
      if (key === todayKey && hmToMinutes(dose.time) > hmToMinutes(nowHM)) {
        day.pending += 1;
        pending += 1;
        continue;
      }
      day.scheduled += 1;
      scheduled += 1;
      if (log?.status === 'taken') {
        day.taken += 1;
        taken += 1;
      } else if (log?.status === 'skipped') {
        day.skipped += 1;
        skipped += 1;
      }
    }
    day.rate = day.scheduled ? day.taken / day.scheduled : null;
    byDay[key] = day;
  }
  return {
    scheduled,
    taken,
    skipped,
    pending,
    unrecorded: Math.max(0, scheduled - taken - skipped),
    rate: scheduled ? taken / scheduled : null,
    byDay,
  };
}

export function formatRate(rate) {
  if (rate === null || rate === undefined || !Number.isFinite(rate)) return '—';
  return `${Math.round(rate * 100)}%`;
}

// ---------------------------------------------------------------------------
// 数据聚合与洞察
// ---------------------------------------------------------------------------

export function groupCheckinsByDate(checkins) {
  const map = new Map();
  for (const c of checkins || []) {
    const key = dateKey(new Date(c.createdAt));
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(c);
  }
  return map;
}

export function entryBodyIntensity(entry) {
  if (!entry?.body?.length) return null;
  return Math.max(...entry.body.map((b) => Number(b.intensity) || 0));
}

export function dailySeries(checkins, keys) {
  const grouped = groupCheckinsByDate(checkins);
  return keys.map((key) => {
    const items = grouped.get(key) || [];
    const painValues = items.map(entryBodyIntensity).filter((v) => v !== null);
    return {
      key,
      count: items.length,
      mood: round1(average(items.map((i) => i.mood))),
      anxiety: round1(average(items.map((i) => i.anxiety))),
      energy: round1(average(items.map((i) => i.energy))),
      body: painValues.length ? round1(average(painValues)) : null,
    };
  });
}

export function checkinsInRange(checkins, startKey, endKey) {
  return (checkins || []).filter((c) => {
    const key = dateKey(new Date(c.createdAt));
    return key >= startKey && key <= endKey;
  });
}

export function emotionStats(checkins) {
  const counts = new Map();
  for (const c of checkins || []) {
    for (const id of c.emotions || []) counts.set(id, (counts.get(id) || 0) + 1);
  }
  return [...counts.entries()]
    .map(([id, count]) => ({ id, count, ...EMOTION_MAP[id] }))
    .filter((i) => i.label)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'zh-Hans-CN'));
}

export function bodyStats(checkins) {
  const regions = new Map();
  const symptoms = new Map();
  for (const c of checkins || []) {
    for (const b of c.body || []) {
      if (!REGION_MAP[b.region]) continue;
      const prev = regions.get(b.region) || { id: b.region, count: 0, total: 0, max: 0 };
      prev.count += 1;
      prev.total += Number(b.intensity) || 0;
      prev.max = Math.max(prev.max, Number(b.intensity) || 0);
      regions.set(b.region, prev);
      for (const s of b.symptoms || []) {
        if (SYMPTOM_MAP[s]) symptoms.set(s, (symptoms.get(s) || 0) + 1);
      }
    }
  }
  const regionList = [...regions.values()]
    .map((r) => ({
      ...r,
      ...REGION_MAP[r.id],
      avg: round1(r.total / r.count),
      total: undefined,
    }))
    .sort((a, b) => b.count - a.count || b.avg - a.avg);
  const symptomList = [...symptoms.entries()]
    .map(([id, count]) => ({ id, count, label: SYMPTOM_MAP[id].label }))
    .sort((a, b) => b.count - a.count);
  return { regions: regionList, symptoms: symptomList };
}

export function triggerStats(checkins, rangeCheckins = checkins) {
  const all = (checkins || []).filter((c) => Number.isFinite(c.mood));
  const overall = average(all.map((c) => c.mood));
  return TRIGGERS.map((trigger) => {
    const withTrigger = all.filter((c) => (c.triggers || []).includes(trigger.id));
    const without = all.filter((c) => !(c.triggers || []).includes(trigger.id));
    const avgWith = average(withTrigger.map((c) => c.mood));
    const avgWithout = average(without.map((c) => c.mood));
    return {
      ...trigger,
      count: withTrigger.length,
      avgMood: round1(avgWith),
      gap: avgWith !== null && avgWithout !== null ? round1(avgWith - avgWithout) : null,
    };
  })
    .filter((t) => t.count > 0)
    .sort((a, b) => b.count - a.count || Math.abs(b.gap ?? 0) - Math.abs(a.gap ?? 0));
}

export function bodyMoodComparison(checkins) {
  const grouped = groupCheckinsByDate(checkins);
  const withBody = [];
  const withoutBody = [];
  for (const items of grouped.values()) {
    const moods = items.map((i) => i.mood).filter(Number.isFinite);
    if (!moods.length) continue;
    const avg = average(moods);
    const hasBody = items.some((i) => (i.body || []).length > 0);
    (hasBody ? withBody : withoutBody).push(avg);
  }
  return {
    withBodyDays: withBody.length,
    withoutBodyDays: withoutBody.length,
    withBodyAvg: round1(average(withBody)),
    withoutBodyAvg: round1(average(withoutBody)),
    daysWithBody: withBody.length,
    daysWithoutBody: withoutBody.length,
  };
}

export function buildInsightCards(checkins) {
  const cards = [];
  const n = checkins.length;
  if (n < 2) return cards;

  const comparison = bodyMoodComparison(checkins);
  if (comparison.withBodyDays >= 3 && comparison.withoutBodyDays >= 3) {
    const gap = round1(comparison.withoutBodyAvg - comparison.withBodyAvg);
    if (Math.abs(gap) >= 0.5) {
      cards.push({
        id: 'body',
        tone: 'sage',
        title: '身体和情绪，常常一起起伏',
        text:
          gap > 0
            ? `有身体不适记录的日子，整体感受平均为 ${comparison.withBodyAvg}；没有这类记录的日子为 ${comparison.withoutBodyAvg}。两者相差约 ${Math.abs(gap)} 分。`
            : `有意思的是，有身体不适记录的日子，整体感受平均反而更高（${comparison.withBodyAvg} 对 ${comparison.withoutBodyAvg}）。可以继续观察，不必急着下结论。`,
        note: '这是同一段时间里同时出现的模式，不是因果结论。',
      });
    }
  }

  const triggers = triggerStats(checkins).filter(
    (t) => !['body', 'no_clear'].includes(t.id) && t.count >= 3 && t.gap !== null,
  );
  triggers.sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap));
  const strong = triggers.find((t) => Math.abs(t.gap) >= 0.8);
  if (strong) {
    cards.push({
      id: 'trigger',
      tone: 'apricot',
      title: '一个值得留意的情境线索',
      text:
        strong.gap < 0
          ? `记录到「${strong.label}」的日子，整体感受平均为 ${strong.avgMood}（${strong.count} 次）；没有记录这个因素时更高。下次它出现前，也许可以先为自己留一点缓冲。`
          : `记录到「${strong.label}」的日子，整体感受平均为 ${strong.avgMood}（${strong.count} 次），比没有记录到它的日子更舒展一些。`,
      note: '这里只描述相关，并不能说明是它造成了情绪变化。',
    });
  }

  const emotions = emotionStats(checkins);
  if (emotions.length) {
    const top = emotions[0];
    if (top.group === 'anxious' || top.group === 'low' || top.group === 'tired' || top.group === 'angry') {
      const suggestion =
        top.group === 'tired' || top.group === 'low'
          ? '低能量时，行为激活里的一件 5 分钟小事，可能比等“有动力”更可行。'
          : top.group === 'anxious'
            ? '可以试试在想法记录里，把担心的念头和此刻能做的事分开。'
            : '可以试试把“当时发生了什么、我脑海里闪过什么”写进想法记录。';
      cards.push({
        id: 'emotion',
        tone: 'lavender',
        title: `「${top.label}」出现得最多`,
        text: `在这段时间里，你标记了 ${top.count} 次「${top.label}」。${suggestion}`,
        note: '情绪是信号，不是需要被消灭的敌人。',
      });
    } else {
      cards.push({
        id: 'emotion',
        tone: 'lavender',
        title: `「${top.label}」也值得被记住`,
        text: `在这段时间里，你标记了 ${top.count} 次「${top.label}」。把这些时刻写进应对卡，下次需要时更容易想起来。`,
        note: '看见平稳，也是在练习看见自己。',
      });
    }
  }
  return cards.slice(0, 3);
}

export function recordingDays(checkins) {
  return new Set((checkins || []).map((c) => dateKey(new Date(c.createdAt)))).size;
}

// ---------------------------------------------------------------------------
// 示例数据
// ---------------------------------------------------------------------------

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function demoTime(now, daysAgo, hour, minute = 0) {
  const key = dateKey(now);
  if (daysAgo === 0) return new Date(now.getTime());
  return new Date(parseKey(addDays(key, -daysAgo)).getTime() + hour * 3600000 + minute * 60000);
}

export function createDemoData(now = new Date()) {
  const state = createEmptyState();
  state.onboarded = true;
  state.demo = true;
  state.settings.insightRange = 30;
  const rng = mulberry32(20260417);
  const today = dateKey(now);
  const skippedDays = new Set([5, 16]);
  const bodyDays = new Set([2, 4, 7, 9, 12, 14, 17, 19, 21, 0]);
  const workDays = new Set([3, 6, 8, 11, 14, 16, 19, 22]);
  const bodyChoices = [
    [{ region: 'head', symptoms: ['tight', 'dizzy'], intensity: 4 }],
    [{ region: 'shoulders', symptoms: ['tight', 'ache'], intensity: 5 }],
    [{ region: 'neck', symptoms: ['tight', 'pain'], intensity: 4 }],
    [{ region: 'head', symptoms: ['ache', 'tight'], intensity: 4 }, { region: 'shoulders', symptoms: ['tight'], intensity: 3 }],
    [{ region: 'abdomen', symptoms: ['nausea', 'ache'], intensity: 4 }],
    [{ region: 'lower_back', symptoms: ['ache', 'pain'], intensity: 4 }],
  ];
  const notes = {
    low: [
      '今天提不起劲，下午在窗边坐了一会儿。事情没有想象中那么急。',
      '有些低落，不太想说话。晚上洗了个热水澡，好一点。',
      '脑子里事情很多，做到一件就算一件吧。',
    ],
    high: [
      '傍晚出去走了一圈，风很舒服。',
      '把拖了几天的小事做完了，心里松了一点。',
      '和朋友聊了会儿天，感觉被接住了。',
      '今天有一件小小顺利的事，记下来。',
    ],
    mid: [
      '普通的一天。有点累，但也没什么特别糟的事。',
      '开会前有点紧张，开始之后就好了些。',
      '在忙和休息之间来回切换，提醒自己慢一点。',
    ],
  };
  for (let daysAgo = 23; daysAgo >= 0; daysAgo -= 1) {
    if (skippedDays.has(daysAgo)) continue;
    const key = addDays(today, -daysAgo);
    const wave = Math.sin((23 - daysAgo) / 3.4) * 0.65;
    let mood = 6.2 + wave + (rng() - 0.5) * 1.8;
    let anxiety = 3.9 - wave + (rng() - 0.5) * 1.8;
    let energy = mood + (rng() - 0.5) * 1.8;
    const hasBody = bodyDays.has(daysAgo);
    const hasWork = workDays.has(daysAgo);
    if (hasBody) {
      mood -= 1.8;
      anxiety += 1.2;
      energy -= 0.8;
    }
    if (hasWork) {
      mood -= 1.1;
      anxiety += 0.9;
    }
    mood = Math.round(clamp(mood, 1, 10));
    anxiety = Math.round(clamp(anxiety, 0, 10));
    energy = Math.round(clamp(energy, 0, 10));
    const sleepHours = round1(clamp(7.1 - (hasWork ? 0.5 : 0) - (rng() - 0.5) * 1.4, 4.8, 8.5));
    const sleepQuality = clamp(Math.round(3.4 + (sleepHours - 7) * 0.7 + (rng() - 0.5)), 1, 5);
    let emotions;
    if (mood <= 4) {
      emotions = hasBody ? ['tired', 'worry'] : ['sad', 'tired'];
    } else if (mood >= 7) {
      emotions = rng() > 0.45 ? ['hopeful', 'energetic'] : ['happy', 'content'];
    } else if (anxiety >= 6) {
      emotions = ['nervous', 'worry'];
    } else {
      emotions = ['tired', 'calm'];
    }
    if (sleepHours < 6.3 && !emotions.includes('tired')) emotions[1] = 'tired';
    const triggers = [];
    if (hasWork) triggers.push('work');
    if (hasBody) triggers.push('body');
    if (sleepHours < 6.3) triggers.push('sleep');
    if (!triggers.length) triggers.push(hasBody ? 'health' : 'no_clear');
    const body = hasBody
      ? bodyChoices[Math.floor(rng() * bodyChoices.length)].map((b) => ({ ...b, symptoms: [...b.symptoms] }))
      : [];
    const notePool = mood <= 4 ? notes.low : mood >= 7 ? notes.high : notes.mid;
    const createdAt = daysAgo === 0 ? now : demoTime(now, daysAgo, 20, 40);
    state.checkins.push({
      id: uid('demo_c'),
      createdAt: createdAt.toISOString(),
      updatedAt: createdAt.toISOString(),
      mood,
      energy,
      anxiety,
      emotions,
      body,
      triggers,
      sleepHours,
      sleepQuality,
      note: notePool[Math.floor(rng() * notePool.length)],
      demo: true,
    });
  }

  const medMorning = {
    id: 'demo_med_morning',
    name: '示例 · 晨间用药',
    dose: '1 片',
    times: ['08:00'],
    active: true,
    startDate: addDays(today, -23),
    note: '这是示例药物，用来展示记录方式。',
    createdAt: demoTime(now, 23, 8).toISOString(),
    demo: true,
  };
  const medEvening = {
    id: 'demo_med_evening',
    name: '示例 · 睡前用药',
    dose: '半片',
    times: ['22:00'],
    active: true,
    startDate: addDays(today, -23),
    note: '这是示例药物。请按医生或药师指导服用。',
    createdAt: demoTime(now, 23, 8, 5).toISOString(),
    demo: true,
  };
  state.meds.push(medMorning, medEvening);
  const nowHM = timeHM(now);
  for (let daysAgo = 23; daysAgo >= 0; daysAgo -= 1) {
    const key = addDays(today, -daysAgo);
    for (const med of [medMorning, medEvening]) {
      for (const time of med.times) {
        if (daysAgo === 0 && hmToMinutes(time) > hmToMinutes(nowHM)) continue;
        const roll = rng();
        if (daysAgo !== 0 && roll < 0.035) continue; // 没有记录的剂量
        if (roll > 0.96) {
          state.doseLogs[doseKey(key, med.id, time)] = {
            status: 'skipped',
            at: demoTime(now, daysAgo, Math.min(23, Math.floor(hmToMinutes(time) / 60) + 2)).toISOString(),
          };
        } else {
          state.doseLogs[doseKey(key, med.id, time)] = {
            status: 'taken',
            at: demoTime(now, daysAgo, Math.min(23, Math.floor(hmToMinutes(time) / 60)), Math.min(59, hmToMinutes(time) % 60 + 4)).toISOString(),
          };
        }
      }
    }
  }

  state.thoughtRecords.push({
    id: 'demo_thought',
    createdAt: demoTime(now, 2, 21, 15).toISOString(),
    updatedAt: demoTime(now, 2, 21, 15).toISOString(),
    situation: '提交报告后，收到一句“这里再改改”，一直没有收到进一步回复。',
    automaticThought: '我肯定写得很差，对方是不是觉得我不够专业。',
    emotions: ['nervous', 'lost'],
    intensityBefore: 8,
    evidenceFor: '对方只回了很短的一句，而且过了一个下午还没有反馈。',
    evidenceAgainst: '对方平时回复都很简短；上次修改后方案顺利通过了；我确实花时间核对过数据。',
    balancedThought: '需要修改不代表我很差。现在信息不够，我可以先问清具体想调整哪里，再决定下一步。',
    intensityAfter: 4,
    nextStep: '明天上午发一条消息，确认对方最希望调整的一个地方。',
    demo: true,
  });

  const completedAt = demoTime(now, 1, 17, 30).toISOString();
  state.activities.push(
    {
      id: 'demo_activity_1',
      createdAt: demoTime(now, 2, 10).toISOString(),
      date: addDays(today, -1),
      time: '16:30',
      title: '下楼散步 15 分钟',
      category: 'body',
      expectedPleasure: 5,
      expectedMastery: 5,
      status: 'done',
      actualPleasure: 6,
      actualMastery: 5,
      note: '走到第二圈时，肩膀松了一点。',
      completedAt,
      demo: true,
    },
    {
      id: 'demo_activity_2',
      createdAt: now.toISOString(),
      date: addDays(today, 1),
      time: '15:00',
      title: '给朋友发一条消息',
      category: 'social',
      expectedPleasure: 6,
      expectedMastery: 5,
      status: 'planned',
      actualPleasure: null,
      actualMastery: null,
      note: '',
      completedAt: null,
      demo: true,
    },
  );

  for (const [index, text] of COPING_TEMPLATES.slice(0, 3).entries()) {
    state.copingCards.push({
      id: `demo_card_${index + 1}`,
      text,
      createdAt: now.toISOString(),
      demo: true,
    });
  }
  return state;
}

export function clearDemoData(state) {
  const demoMedIds = new Set((state.meds || []).filter((m) => m.demo).map((m) => m.id));
  state.checkins = (state.checkins || []).filter((c) => !c.demo);
  state.thoughtRecords = (state.thoughtRecords || []).filter((t) => !t.demo);
  state.activities = (state.activities || []).filter((a) => !a.demo);
  state.copingCards = (state.copingCards || []).filter((c) => !c.demo);
  state.meds = (state.meds || []).filter((m) => !m.demo);
  for (const key of Object.keys(state.doseLogs || {})) {
    const { medId } = parseDoseKey(key);
    if (demoMedIds.has(medId)) delete state.doseLogs[key];
  }
  state.demo = false;
  return state;
}

// ---------------------------------------------------------------------------
// 导出：CSV / ICS
// ---------------------------------------------------------------------------

export function csvEscape(value) {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function checkinsToCSV(checkins) {
  const headers = [
    '记录时间',
    '整体感受(0-10)',
    '焦虑(0-10)',
    '精力(0-10)',
    '情绪标签',
    '身体区域与症状',
    '触发因素',
    '昨晚睡眠(小时)',
    '睡眠质量(1-5)',
    '备注',
  ];
  const rows = [...(checkins || [])]
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map((c) => {
      const body = (c.body || [])
        .map((b) => {
          const region = REGION_MAP[b.region]?.label || b.region;
          const syms = (b.symptoms || []).map((s) => SYMPTOM_MAP[s]?.label || s).join('/') || '未注明';
          return `${region}:${syms}/${b.intensity}`;
        })
        .join('；');
      return [
        localDateTime(c.createdAt),
        c.mood,
        c.anxiety,
        c.energy,
        (c.emotions || []).map((id) => EMOTION_MAP[id]?.label || id).join('、'),
        body,
        (c.triggers || []).map((id) => TRIGGER_MAP[id]?.label || id).join('、'),
        c.sleepHours ?? '',
        c.sleepQuality ?? '',
        c.note || '',
      ];
    });
  const text = [headers, ...rows].map((row) => row.map(csvEscape).join(',')).join('\r\n');
  return `\uFEFF${text}\r\n`;
}

function icsEscape(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function icsDateTimeLocal(date, hm) {
  const [h, m] = hm.split(':').map(Number);
  return `${date.replace(/-/g, '')}T${pad2(h)}${pad2(m)}00`;
}

function icsUtc(date) {
  const d = date instanceof Date ? date : new Date(date);
  return `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}Z`;
}

export function buildMedicationICS(meds, now = new Date()) {
  const today = dateKey(now);
  const nowHM = timeHM(now);
  const events = [];
  for (const med of meds || []) {
    if (!med || med.active === false || !Array.isArray(med.times)) continue;
    for (const time of med.times) {
      if (!isValidTime(time)) continue;
      let start = med.startDate && med.startDate > today ? med.startDate : today;
      if (start === today && hmToMinutes(time) <= hmToMinutes(nowHM)) {
        start = addDays(today, 1);
      }
      const summary = `用药提醒：${med.name}${med.dose ? ` ${med.dose}` : ''}`;
      events.push(
        [
          'BEGIN:VEVENT',
          `UID:${icsEscape(med.id)}-${time.replace(':', '')}@qixin.local`,
          `DTSTAMP:${icsUtc(now)}`,
          `DTSTART:${icsDateTimeLocal(start, time)}`,
          'RRULE:FREQ=DAILY',
          `SUMMARY:${icsEscape(summary)}`,
          'DESCRIPTION:来自「栖心」的用药提醒。请按医生或药师指导服用，不要自行调整或停药。',
          'BEGIN:VALARM',
          'ACTION:DISPLAY',
          `DESCRIPTION:${icsEscape(summary)}`,
          'TRIGGER:PT0M',
          'END:VALARM',
          'END:VEVENT',
        ].join('\r\n'),
      );
    }
  }
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Qixin//Medication Reminder//ZH',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:栖心 · 用药提醒',
    ...events,
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

export function fileFriendlyDate(now = new Date()) {
  return dateKey(now);
}
