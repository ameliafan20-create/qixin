/**
 * 栖心 · 视觉小组件
 * 图标、品牌标记、身体示意图、SVG 图表都在这里，保持 HTML 渲染函数清爽。
 */
import { EMOTION_GROUP_MAP, EMOTION_MAP, parseKey, weekdayLabel } from './core.js';

const ICON_PATHS = {
  home: '<path d="M3 10.8 12 3l9 7.8V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  book: '<path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H20v17H7.5A2.5 2.5 0 0 0 5 21.5z"/><path d="M5 4.5v17M9 7h7M9 11h5"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M13 16V8M18 16V5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.6 8.4-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21c.7-4 3.5-6 7.5-6s6.8 2 7.5 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  chevronRight: '<path d="m9 5 7 7-7 7"/>',
  chevronLeft: '<path d="m15 5-7 7 7 7"/>',
  chevronDown: '<path d="m5 9 7 7 7-7"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  more: '<circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
  pill: '<path d="M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7z"/><path d="m8 9 7 7"/>',
  shield: '<path d="M12 3 4.5 6v6c0 4.2 2.9 7.6 7.5 9 4.6-1.4 7.5-4.8 7.5-9V6z"/><path d="m9 12 2 2 4-4"/>',
  download: '<path d="M12 3v12m0 0 4-4m-4 4-4-4M5 20h14"/>',
  upload: '<path d="M12 16V4m0 0 4 4m-4-4-4 4M5 20h14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  heart: '<path d="M20.8 5.8a5.2 5.2 0 0 0-7.4 0L12 7.2l-1.4-1.4a5.2 5.2 0 0 0-7.4 7.4L12 22l8.8-8.8a5.2 5.2 0 0 0 0-7.4Z"/>',
  wind: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M3 16h7a2.5 2.5 0 1 1-2.5 2.5"/>',
  message: '<path d="M4 5h16v11H9l-5 4z"/>',
  walk: '<circle cx="13" cy="4" r="1.5"/><path d="m10 21 2-6-3-2 1-5 4 2 2 4 3 1"/><path d="m9 13-2 4-2 3"/>',
  layers: '<rect x="7" y="3" width="13" height="16" rx="3"/><path d="M4 7v12a2 2 0 0 0 2 2h11"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  leaf: '<path d="M20 4C11 4 5 8 5 15c0 2 .7 3.7 2 5 6-1 13-4 13-16Z"/><path d="M4 21c3-6 7-9 11-11"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  alert: '<path d="M12 3 2.8 19h18.4z"/><path d="M12 9v4M12 16.5h.01"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  sparkles: '<path d="m11 3 1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8z"/><path d="m19 15 .7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z"/>',
  arrowUp: '<path d="M12 19V5m0 0-6 6m6-6 6 6"/>',
  arrowDown: '<path d="M12 5v14m0 0-6-6m6 6 6-6"/>',
  refresh: '<path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M6.1 8.2A7 7 0 0 1 19.6 12M17.9 15.8A7 7 0 0 1 4.4 12"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12m0-7.5a1.5 1.5 0 0 1 3 0V12m0-6.5a1.5 1.5 0 0 1 3 0V12m0-4.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5.2-3L4.4 13.8a1.7 1.7 0 0 1 2.8-1.9L8 13"/>',
};

export function icon(name, className = '') {
  const path = ICON_PATHS[name] || ICON_PATHS.info;
  return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

export function brandMark(size = 40) {
  return `<svg class="brand-mark" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
    <rect width="64" height="64" rx="19" fill="#315C4F"/>
    <circle cx="32" cy="32" r="19" fill="none" stroke="#F5EFE2" stroke-width="3.1" stroke-linecap="round" stroke-dasharray="92 28" transform="rotate(-70 32 32)"/>
    <circle cx="46.5" cy="17.2" r="3.4" fill="#EAB28D"/>
    <path d="M32 44V28" fill="none" stroke="#F5EFE2" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M32 33c-.6-7 5-12 11.5-11.2.3 7-4.4 12.2-11.5 11.2Z" fill="#9DBBAD"/>
    <path d="M32 38c.4-5.2-4-8.7-9.4-7.8-.2 5.3 3.6 8.7 9.4 7.8Z" fill="#EAB28D"/>
  </svg>`;
}

export function brandLockup(size = 36) {
  return `<div class="brand-lockup">${brandMark(size)}<span class="brand-name">栖心</span></div>`;
}

// ---------------------------------------------------------------------------
// 情绪标签
// ---------------------------------------------------------------------------

export function emotionLabel(id) {
  const group = EMOTION_GROUP_MAP[EMOTION_MAP[id]?.group];
  return `<span class="emotion-tag" style="--tag-color:${group?.color || '#7A8881'};--tag-soft:${group?.soft || '#EEF0EC'}">${EMOTION_MAP[id]?.label || id}</span>`;
}

export function emotionChipsPreview(ids = []) {
  return ids
    .map((id) => {
      const e = EMOTION_MAP[id];
      if (!e) return '';
      const g = EMOTION_GROUP_MAP[e.group];
      return `<span class="tag" style="color:${g.color};background:${g.soft}">${e.label}</span>`;
    })
    .join('');
}

// ---------------------------------------------------------------------------
// 身体示意图
// ---------------------------------------------------------------------------

const BODY_VIEW_REGIONS = {
  front: ['head', 'neck', 'shoulders', 'chest', 'abdomen', 'arms', 'legs'],
  back: ['head', 'neck', 'shoulders', 'upper_back', 'lower_back', 'arms', 'legs'],
};

const BODY_REGION_LABELS = {
  head: '头面部',
  neck: '颈部',
  shoulders: '肩部',
  chest: '胸部',
  upper_back: '上背',
  abdomen: '腹部',
  lower_back: '腰背部',
  arms: '手臂与手',
  legs: '腿部与足',
};

const REGION_SHAPES = {
  head: '<ellipse cx="100" cy="46" rx="25" ry="29"/>',
  neck: '<rect x="90" y="72" width="20" height="24" rx="9"/>',
  shoulders:
    '<path d="M66 88 Q77 82 89 87 L89 103 L55 112 Q56 96 66 88 Z"/><path d="M134 88 Q123 82 111 87 L111 103 L145 112 Q144 96 134 88 Z"/>',
  chest: '<rect x="72" y="91" width="56" height="51" rx="19"/>',
  upper_back: '<rect x="72" y="88" width="56" height="51" rx="19"/>',
  abdomen: '<rect x="77" y="138" width="46" height="56" rx="18"/>',
  lower_back: '<rect x="76" y="132" width="48" height="60" rx="19"/>',
  arms: '<path d="M62 93 C50 106 43 149 38 197" fill="none" stroke-width="22" stroke-linecap="round"/><path d="M138 93 C150 106 157 149 162 197" fill="none" stroke-width="22" stroke-linecap="round"/>',
  legs: '<path d="M87 192 C85 235 83 290 82 344" fill="none" stroke-width="27" stroke-linecap="round"/><path d="M113 192 C115 235 117 290 118 344" fill="none" stroke-width="27" stroke-linecap="round"/>',
};

function heatColor(ratio) {
  if (ratio >= 0.68) return '#D37C66';
  if (ratio >= 0.36) return '#E5A77E';
  return '#EFD0A7';
}

export function bodyFigure(view = 'front', options = {}) {
  const { selected = [], heat = null, interactive = false } = options;
  const selectedSet = new Set(selected);
  const heatValues = heat ? Object.values(heat).filter((n) => Number.isFinite(n)) : [];
  const heatMax = heatValues.length ? Math.max(...heatValues) : 0;
  const regionIds = BODY_VIEW_REGIONS[view] || BODY_VIEW_REGIONS.front;

  let markLayers = '';
  for (const id of regionIds) {
    const label = BODY_REGION_LABELS[id];
    const shape = REGION_SHAPES[id];
    const isLine = id === 'arms' || id === 'legs';
    const isSelected = selectedSet.has(id);
    const value = heat ? Number(heat[id]) || 0 : 0;
    let color = null;
    if (heat) {
      if (value > 0 && heatMax > 0) color = heatColor(value / heatMax);
    } else if (isSelected) {
      color = '#6F9788';
    }

    if (interactive) {
      const paint = isLine
        ? `stroke="${isSelected ? '#6F9788' : 'rgba(111,151,136,0.015)'}" stroke-opacity="${isSelected ? '0.92' : '1'}"`
        : `fill="${isSelected ? '#6F9788' : 'rgba(111,151,136,0.015)'}" fill-opacity="${isSelected ? '0.92' : '1'}"`;
      markLayers += `<g class="region-mark${isSelected ? ' is-selected' : ''}" data-action="toggle-body-region" data-region="${id}" role="button" tabindex="0" aria-label="${label}${isSelected ? '，已选择' : ''}" aria-pressed="${isSelected}" ${paint}><title>${label}</title>${shape}</g>`;
    } else if (color) {
      markLayers += isLine
        ? `<g class="region-mark heat" data-region="${id}" fill="none" stroke="${color}" stroke-opacity="0.9">${shape}</g>`
        : `<g class="region-mark heat" data-region="${id}" fill="${color}" fill-opacity="0.9">${shape}</g>`;
    }
  }

  return `<svg class="body-svg${interactive ? ' body-interactive' : ''}" viewBox="0 0 200 380" xmlns="http://www.w3.org/2000/svg" role="${interactive ? 'group' : 'img'}" aria-label="人体${view === 'front' ? '正面' : '背面'}示意图">
    <g fill="#E8E2D6" stroke="none">
      <path d="M62 93 C50 106 43 149 38 197" fill="none" stroke="#E8E2D6" stroke-width="22" stroke-linecap="round"/>
      <path d="M138 93 C150 106 157 149 162 197" fill="none" stroke="#E8E2D6" stroke-width="22" stroke-linecap="round"/>
      <circle cx="36" cy="204" r="11" fill="#E8E2D6"/>
      <circle cx="164" cy="204" r="11" fill="#E8E2D6"/>
      <path d="M87 192 C85 235 83 290 82 344" fill="none" stroke="#E8E2D6" stroke-width="27" stroke-linecap="round"/>
      <path d="M113 192 C115 235 117 290 118 344" fill="none" stroke="#E8E2D6" stroke-width="27" stroke-linecap="round"/>
      <path d="M64 86 Q80 77 100 77 Q120 77 136 86 L141 135 Q133 147 126 157 L124 204 Q100 215 76 204 L74 157 Q67 147 59 135 Z"/>
      <rect x="90" y="72" width="20" height="24" rx="9"/>
      <ellipse cx="100" cy="46" rx="25" ry="29"/>
    </g>
    ${markLayers}
  </svg>`;
}

// ---------------------------------------------------------------------------
// SVG 图表
// ---------------------------------------------------------------------------

function compactDate(key) {
  const d = parseKey(key);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function smoothLine(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

export function trendChart(series, days) {
  const W = 340;
  const H = 206;
  const left = 27;
  const right = 10;
  const top = 15;
  const bottom = 30;
  const innerW = W - left - right;
  const innerH = H - top - bottom;
  const baseline = H - bottom;
  const n = series.length;
  const xAt = (i) => left + (n <= 1 ? innerW / 2 : (i / (n - 1)) * innerW);
  const yAt = (value) => top + ((10 - value) / 10) * innerH;
  const moodPoints = [];
  const anxietyPoints = [];
  series.forEach((day, i) => {
    if (day.mood !== null && day.mood !== undefined) {
      moodPoints.push({ x: xAt(i), y: yAt(day.mood), value: day.mood });
    }
    if (day.anxiety !== null && day.anxiety !== undefined) {
      anxietyPoints.push({ x: xAt(i), y: yAt(day.anxiety), value: day.anxiety });
    }
  });
  const moodLine = smoothLine(moodPoints);
  const anxietyLine = smoothLine(anxietyPoints);
  let area = '';
  if (moodPoints.length > 1) {
    const first = moodPoints[0];
    const last = moodPoints[moodPoints.length - 1];
    area = `<path d="${moodLine} L ${last.x.toFixed(2)} ${baseline} L ${first.x.toFixed(2)} ${baseline} Z" fill="url(#qixinMoodFill)"/>`;
  }
  const grid = [0, 5, 10]
    .map((value) => {
      const y = yAt(value);
      return `<line x1="${left}" y1="${y}" x2="${W - right}" y2="${y}" stroke="rgba(32,51,45,.08)" stroke-width="1" stroke-dasharray="${value === 0 ? '0' : '3 5'}"/><text x="${left - 8}" y="${y + 3.5}" text-anchor="end" class="chart-axis-text">${value}</text>`;
    })
    .join('');
  const labelIndexes =
    n <= 7
      ? series.map((_, i) => i)
      : [...new Set([0, Math.round((n - 1) * 0.2), Math.round((n - 1) * 0.4), Math.round((n - 1) * 0.6), Math.round((n - 1) * 0.8), n - 1])];
  const xLabels = labelIndexes
    .map((i) => {
      const key = series[i]?.key;
      if (!key) return '';
      const text = n <= 7 ? weekdayLabel(key).replace('周', '') : compactDate(key);
      const anchor = i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle';
      return `<text x="${xAt(i)}" y="${H - 8}" text-anchor="${anchor}" class="chart-axis-text">${text}</text>`;
    })
    .join('');
  const moodDots = moodPoints
    .map(
      (p) =>
        `<circle cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="3.4" fill="#FFFCF7" stroke="#315C4F" stroke-width="2"><title>整体感受 ${p.value}</title></circle>`,
    )
    .join('');
  const anxietyDots = anxietyPoints
    .map(
      (p) =>
        `<circle cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="2.7" fill="#FFFCF7" stroke="#C49558" stroke-width="1.9"><title>焦虑 ${p.value}</title></circle>`,
    )
    .join('');
  return `<svg class="trend-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="近期整体感受与焦虑的每日趋势图">
    <title>整体感受与焦虑趋势</title>
    <defs>
      <linearGradient id="qixinMoodFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#7FA797" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="#7FA797" stop-opacity="0"/>
      </linearGradient>
    </defs>
    ${grid}
    ${area}
    ${moodPoints.length > 1 ? `<path d="${moodLine}" fill="none" stroke="#315C4F" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
    ${anxietyPoints.length > 1 ? `<path d="${anxietyLine}" fill="none" stroke="#C49558" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="4 5"/>` : ''}
    ${anxietyDots}
    ${moodDots}
    ${xLabels}
  </svg>`;
}

export function sparkline(series) {
  const W = 112;
  const H = 44;
  const pad = 5;
  const n = series.length;
  const xAt = (i) => pad + (n <= 1 ? (W - pad * 2) / 2 : (i / (n - 1)) * (W - pad * 2));
  const yAt = (v) => pad + ((10 - v) / 10) * (H - pad * 2);
  const pts = [];
  series.forEach((d, i) => {
    if (d.mood !== null && d.mood !== undefined) pts.push({ x: xAt(i), y: yAt(d.mood), value: d.mood });
  });
  if (!pts.length) return '';
  const line = smoothLine(pts);
  const first = pts[0];
  const last = pts[pts.length - 1];
  const area = pts.length > 1 ? `<path d="${line} L ${last.x.toFixed(2)} ${H - pad} L ${first.x.toFixed(2)} ${H - pad} Z" fill="url(#qixinSparkFill)"/>` : '';
  return `<svg class="sparkline" viewBox="0 0 ${W} ${H}" aria-hidden="true">
    <defs><linearGradient id="qixinSparkFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9BBBAD" stop-opacity=".4"/><stop offset="100%" stop-color="#9BBBAD" stop-opacity="0"/></linearGradient></defs>
    ${area}
    ${pts.length > 1 ? `<path d="${line}" fill="none" stroke="#315C4F" stroke-width="2.2" stroke-linecap="round"/>` : ''}
    <circle cx="${last.x.toFixed(2)}" cy="${last.y.toFixed(2)}" r="3.2" fill="#EAB28D" stroke="#FFFCF7" stroke-width="1.5"/>
  </svg>`;
}

export function adherenceRing(rate, size = 88) {
  const pct = rate === null || rate === undefined || !Number.isFinite(rate) ? 0 : Math.max(0, Math.min(1, rate));
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return `<svg class="adherence-ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(49,92,79,.11)" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#5F8D7C" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
  </svg>`;
}

export function moodFace(score) {
  // 极简的弧线表情，只用于视觉辅助；所有数值同时以文字呈现。
  const s = Math.max(0, Math.min(10, Number(score) || 0));
  const curve = -6 + s * 1.2;
  return `<svg class="mood-face" viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="18" fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/>
    <circle cx="14.5" cy="16.5" r="1.5" fill="currentColor"/><circle cx="25.5" cy="16.5" r="1.5" fill="currentColor"/>
    <path d="M13 25 Q20 ${25 + curve} 27 25" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
  </svg>`;
}
