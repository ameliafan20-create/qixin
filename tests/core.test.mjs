import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../js/core.js';

const localDate = (y, m, d, h = 10, min = 0) => new Date(y, m - 1, d, h, min, 0, 0);

test('日期工具：跨月、范围、星期与相对日期', () => {
  assert.equal(C.dateKey(localDate(2026, 12, 27)), '2026-12-27');
  assert.equal(C.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(C.addDays('2026-03-01', -1), '2026-02-28');
  assert.deepEqual(C.rangeKeys('2026-12-27', 3), ['2026-12-25', '2026-12-26', '2026-12-27']);
  assert.equal(C.weekdayLabel('2026-12-27'), '周日');
  assert.equal(C.relativeDayLabel('2026-12-27', '2026-12-27'), '今天');
  assert.equal(C.relativeDayLabel('2026-12-26', '2026-12-27'), '昨天');
  assert.equal(C.relativeDayLabel('2026-12-28', '2026-12-27'), '明天');
  assert.equal(C.shortDate('2026-12-27'), '12月27日');
  assert.equal(C.daysBetweenKeys('2026-12-27', '2027-01-01'), 5);
});

test('时间校验与格式化', () => {
  assert.equal(C.isValidTime('08:05'), true);
  assert.equal(C.isValidTime('23:59'), true);
  assert.equal(C.isValidTime('24:00'), false);
  assert.equal(C.isValidTime('8:05'), false);
  assert.equal(C.isValidTime(''), false);
  assert.equal(C.hmToMinutes('08:30'), 510);
  assert.equal(C.timeHM(localDate(2026, 12, 27, 8, 5)), '08:05');
  assert.equal(C.uid('x').startsWith('x_'), true);
  assert.notEqual(C.uid('x'), C.uid('x'));
});

test('整体感受文字分段覆盖 0–10', () => {
  assert.equal(C.moodWord(0), '很难受');
  assert.equal(C.moodWord(3), '有些低落');
  assert.equal(C.moodWord(5), '有些起伏');
  assert.equal(C.moodWord(7), '还算平稳');
  assert.equal(C.moodWord(9), '比较舒展');
  assert.equal(C.moodWord(10), '很舒服');
});

test('average 忽略 null / undefined / 空字符串，而不是把它们当作 0', () => {
  assert.equal(C.average([1, null, undefined, '', 3]), 2);
  assert.equal(C.average([null, undefined]), null);
  assert.equal(C.average([]), null);
  assert.equal(C.round1(null), null);
  assert.equal(C.round1(6.666), 6.7);
});

test('normalizeState：清洗非法字段并保留合法内容', () => {
  const now = localDate(2026, 12, 27).toISOString();
  const raw = {
    onboarded: true,
    demo: false,
    checkins: [
      {
        id: 'c1',
        createdAt: now,
        mood: 99,
        energy: -3,
        anxiety: 'bad',
        emotions: ['calm', 'not_real', 'calm', 'calm', 'calm'],
        body: [
          { region: 'head', symptoms: ['tight', 'bad'], intensity: 12 },
          { region: 'head', symptoms: ['pain'], intensity: 2 },
          { region: 'not_a_region', symptoms: ['pain'], intensity: 5 },
        ],
        triggers: ['work', 'not_a_trigger'],
        sleepHours: 7.25,
        sleepQuality: 9,
        note: '  测试  ',
      },
      { id: 'bad-no-date', mood: 5 },
      null,
    ],
    thoughtRecords: [],
    activities: [
      {
        id: 'a1',
        createdAt: now,
        date: '2026-12-27',
        time: '25:00',
        title: '散步',
        category: 'unknown',
        status: 'unknown',
        expectedPleasure: 100,
      },
    ],
    copingCards: [{ id: 'k1', text: '  深呼吸  ', createdAt: now }, { id: 'empty', text: '   ' }],
    meds: [
      { id: 'm1', name: '  示例药  ', times: ['20:00', '08:00', 'bad', '08:00'], startDate: '2026-12-20' },
      { id: 'm2', name: '   ', times: ['08:00'] },
      { id: 'm3', name: '无时间', times: ['bad'] },
    ],
    doseLogs: {
      '2026-12-27|m1|08:00': { status: 'taken', at: now },
      '2026-12-27|m1|20:00': { status: 'maybe', at: now },
      'bad-key': { status: 'taken', at: now },
    },
    settings: { insightRange: 15, recordsFilter: 'hack' },
  };
  const s = C.normalizeState(raw);
  assert.equal(s.onboarded, true);
  assert.equal(s.checkins.length, 1);
  const c = s.checkins[0];
  assert.equal(c.mood, 10);
  assert.equal(c.energy, 0);
  assert.equal(c.anxiety, 0);
  assert.deepEqual(c.emotions, ['calm']);
  assert.equal(c.body.length, 1, '同一部位应去重');
  assert.equal(c.body[0].region, 'head');
  assert.deepEqual(c.body[0].symptoms, ['tight']);
  assert.equal(c.body[0].intensity, 10);
  assert.deepEqual(c.triggers, ['work']);
  assert.equal(c.sleepHours, 7.3);
  assert.equal(c.sleepQuality, 5);
  assert.deepEqual(c.emotions.length, 1);

  assert.equal(s.activities.length, 1);
  const a = s.activities[0];
  assert.equal(a.category, 'other');
  assert.equal(a.status, 'planned');
  assert.equal(a.expectedPleasure, 10);
  assert.equal(a.time, '');
  assert.equal(s.copingCards.length, 1);
  assert.equal(s.copingCards[0].text, '深呼吸');
  assert.equal(s.meds.length, 1);
  const m = s.meds[0];
  assert.equal(m.name, '示例药');
  assert.deepEqual(m.times, ['08:00', '20:00']);
  assert.equal(Object.keys(s.doseLogs).length, 1);
  assert.equal(s.doseLogs['2026-12-27|m1|08:00'].status, 'taken');
  assert.equal(s.settings.insightRange, 30);
  assert.equal(s.settings.recordsFilter, 'checkin');
});

test('normalizeState：完全无效的输入回退为安全空状态', () => {
  for (const bad of [null, undefined, 1, 'x', []]) {
    const s = C.normalizeState(bad);
    assert.equal(s.onboarded, false);
    assert.deepEqual(s.checkins, []);
    assert.deepEqual(s.meds, []);
  }
});

test('validateBackup：拒绝缺少结构或版本不对的文件', () => {
  assert.equal(C.validateBackup(null).ok, false);
  assert.equal(C.validateBackup([]).ok, false);
  assert.equal(C.validateBackup({ checkins: [] }).ok, false);
  const state = C.createEmptyState();
  const ok = C.validateBackup(JSON.parse(JSON.stringify(state)));
  assert.equal(ok.ok, true);
  assert.equal(ok.state.version, 1);
  const future = C.validateBackup({ ...state, version: 2 });
  assert.equal(future.ok, false);
  assert.match(future.error, /版本/);
  const badDose = C.validateBackup({ ...state, doseLogs: [] });
  assert.equal(badDose.ok, false);
});

test('示例数据：确定性、覆盖四个模块，且清除示例能还原为空', () => {
  const now = localDate(2026, 12, 27, 10, 0);
  const a = C.createDemoData(now);
  const b = C.createDemoData(now);
  assert.equal(a.demo, true);
  assert.equal(a.checkins.length, b.checkins.length);
  assert.equal(a.checkins.length, 22);
  assert.ok(a.thoughtRecords.length === 1);
  assert.ok(a.activities.length === 2);
  assert.ok(a.copingCards.length === 3);
  assert.equal(a.meds.length, 2);
  assert.ok(a.meds.every((m) => m.demo));
  assert.ok(a.checkins.every((c) => c.demo && c.mood >= 0 && c.mood <= 10));
  assert.ok(a.checkins.some((c) => c.body.length > 0));
  assert.ok(a.checkins.some((c) => C.dateKey(new Date(c.createdAt)) === '2026-12-27'));
  const keysBefore = Object.keys(a.doseLogs).length;
  assert.ok(keysBefore > 20);
  C.clearDemoData(a);
  assert.equal(a.demo, false);
  assert.equal(a.checkins.length, 0);
  assert.equal(a.thoughtRecords.length, 0);
  assert.equal(a.activities.length, 0);
  assert.equal(a.copingCards.length, 0);
  assert.equal(a.meds.length, 0);
  assert.equal(Object.keys(a.doseLogs).length, 0);
  // 真实记录不应被 clearDemoData 删除
  const real = C.normalizeState({
    onboarded: true,
    checkins: [{ id: 'real', createdAt: now.toISOString(), mood: 7, demo: false }],
  });
  C.clearDemoData(real);
  assert.equal(real.checkins.length, 1);
});

test('dailySeries：按天平均、缺失不补零、身体取当天最高强度的均值', () => {
  const entries = [
    { createdAt: localDate(2026, 12, 26, 8).toISOString(), mood: 4, anxiety: 6, energy: 3, body: [{ intensity: 4 }] },
    { createdAt: localDate(2026, 12, 26, 20).toISOString(), mood: 6, anxiety: 4, energy: 5, body: [{ intensity: 2 }, { intensity: 6 }] },
    { createdAt: localDate(2026, 12, 27, 9).toISOString(), mood: 7, anxiety: 3, energy: 6, body: [] },
  ];
  const series = C.dailySeries(entries, ['2026-12-25', '2026-12-26', '2026-12-27']);
  assert.deepEqual(series[0], { key: '2026-12-25', count: 0, mood: null, anxiety: null, energy: null, body: null });
  assert.equal(series[1].count, 2);
  assert.equal(series[1].mood, 5);
  assert.equal(series[1].anxiety, 5);
  assert.equal(series[1].energy, 4);
  assert.equal(series[1].body, 5, '8 点的最高强度 4、20 点的最高强度 6，平均为 5');
  assert.equal(series[2].mood, 7);
  assert.equal(series[2].body, null);
});

test('checkinsInRange、情绪统计、身体统计与触发因素统计', () => {
  const checkins = [
    {
      createdAt: localDate(2026, 12, 25).toISOString(),
      mood: 4,
      emotions: ['tired', 'worry'],
      body: [{ region: 'head', symptoms: ['pain', 'tight'], intensity: 4 }],
      triggers: ['work'],
    },
    {
      createdAt: localDate(2026, 12, 26).toISOString(),
      mood: 6,
      emotions: ['calm', 'tired'],
      body: [],
      triggers: [],
    },
    {
      createdAt: localDate(2026, 12, 27).toISOString(),
      mood: 5,
      emotions: ['worry'],
      body: [{ region: 'shoulders', symptoms: ['tight'], intensity: 6 }],
      triggers: ['work', 'sleep'],
    },
  ];
  assert.equal(C.checkinsInRange(checkins, '2026-12-26', '2026-12-27').length, 2);
  const em = C.emotionStats(checkins);
  assert.equal(em.length, 3);
  assert.equal(em.find((e) => e.id === 'tired').count, 2);
  assert.equal(em.find((e) => e.id === 'worry').count, 2);
  const body = C.bodyStats(checkins);
  assert.equal(body.regions.length, 2);
  assert.equal(body.regions.find((r) => r.id === 'shoulders').avg, 6);
  assert.equal(body.symptoms.find((s) => s.id === 'tight').count, 2);
  const trig = C.triggerStats(checkins);
  const work = trig.find((t) => t.id === 'work');
  assert.equal(work.count, 2);
  assert.equal(work.avgMood, 4.5);
  assert.equal(work.gap, -1.5);
  assert.equal(C.bodyMoodComparison(checkins).withBodyDays, 2);
  assert.equal(C.bodyMoodComparison(checkins).withoutBodyDays, 1);
});

test('洞察卡：数据太少时不硬给结论，示例数据能给出有边界的观察', () => {
  assert.deepEqual(C.buildInsightCards([]), []);
  assert.deepEqual(C.buildInsightCards([{ mood: 5, body: [], triggers: [], emotions: [] }]), []);
  const demo = C.createDemoData(localDate(2026, 12, 27, 10));
  const cards = C.buildInsightCards(demo.checkins);
  assert.ok(cards.length >= 1);
  assert.ok(cards.some((c) => c.id === 'body'));
  assert.ok(cards.every((c) => c.note && /不是因果|并不能说明|不是结论|不是需要/.test(c.note)));
  assert.ok(cards.every((c) => !/确诊|治愈|诊断/.test(c.text)));
});

test('medsForDate / getTodayDoses：按开始日期筛选并排序', () => {
  const meds = [
    { id: 'b', name: 'B', times: ['20:00', '08:00'], active: true, startDate: '2026-12-26' },
    { id: 'a', name: 'A', times: ['12:00'], active: false, startDate: '2026-12-01' },
    { id: 'c', name: 'C', times: ['09:00'], active: true, startDate: '2026-12-28' },
  ];
  assert.deepEqual(C.getScheduledDoses(meds, '2026-12-27').map((d) => d.key), [
    '2026-12-27|b|08:00',
    '2026-12-27|b|20:00',
  ]);
  assert.equal(C.getScheduledDoses(meds, '2026-12-25').length, 0);
  const doses = C.getTodayDoses(
    { meds, doseLogs: { '2026-12-27|b|08:00': { status: 'taken', at: new Date().toISOString() } } },
    localDate(2026, 12, 27, 9),
  );
  assert.equal(doses.length, 2);
  assert.equal(doses[0].log.status, 'taken');
  assert.equal(doses[1].log, null);
});

test('computeAdherence：已到期才算应记录，待记录不算漏服', () => {
  const meds = [{ id: 'm', name: '示例药', times: ['08:00', '20:00'], active: true, startDate: '2026-12-25' }];
  const logs = {
    '2026-12-25|m|08:00': { status: 'taken', at: localDate(2026, 12, 25, 8).toISOString() },
    '2026-12-25|m|20:00': { status: 'skipped', at: localDate(2026, 12, 25, 20).toISOString() },
    '2026-12-26|m|08:00': { status: 'taken', at: localDate(2026, 12, 26, 8).toISOString() },
    // 12-26 20:00 没有记录
    '2026-12-27|m|08:00': { status: 'taken', at: localDate(2026, 12, 27, 8).toISOString() },
    // 12-27 20:00 尚未到时间
  };
  const result = C.computeAdherence(meds, logs, ['2026-12-25', '2026-12-26', '2026-12-27'], localDate(2026, 12, 27, 10));
  assert.equal(result.scheduled, 5);
  assert.equal(result.taken, 3);
  assert.equal(result.skipped, 1);
  assert.equal(result.unrecorded, 1);
  assert.equal(result.pending, 1);
  assert.equal(result.rate, 0.6);
  assert.equal(C.formatRate(result.rate), '60%');
  assert.equal(C.formatRate(null), '—');
  assert.equal(result.byDay['2026-12-26'].rate, 0.5);
  assert.equal(result.byDay['2026-12-27'].scheduled, 1);
  assert.equal(result.byDay['2026-12-27'].pending, 1);

  const empty = C.computeAdherence([], {}, ['2026-12-27'], localDate(2026, 12, 27, 10));
  assert.equal(empty.scheduled, 0);
  assert.equal(empty.rate, null);
  assert.equal(C.formatRate(empty.rate), '—');
});

test('checkinsToCSV：BOM、表头、转义引号逗号换行', () => {
  const csv = C.checkinsToCSV([
    {
      createdAt: localDate(2026, 12, 27, 9, 5).toISOString(),
      mood: 6,
      anxiety: 2,
      energy: 7,
      emotions: ['calm'],
      body: [{ region: 'head', symptoms: ['tight'], intensity: 4 }],
      triggers: ['work'],
      sleepHours: 7.5,
      sleepQuality: 4,
      note: '他说：“慢一点，\n没关系”',
    },
  ]);
  assert.equal(csv.charCodeAt(0), 0xfeff, '应包含 UTF-8 BOM，便于 Excel 打开中文');
  assert.match(csv, /记录时间,整体感受\(0-10\),焦虑\(0-10\),精力\(0-10\),情绪标签/);
  assert.match(csv, /2026-12-27 09:05,6,2,7,平静,头面部:紧绷\/4,工作 \/ 学习,7\.5,4/);
  assert.match(csv, /"他说：“慢一点，/);
  assert.match(csv, /没关系”"/);
  assert.equal(C.csvEscape('a,b'), '"a,b"');
  assert.equal(C.csvEscape('a"b'), '"a""b"');
  assert.equal(C.csvEscape('a\nb'), '"a\nb"');
  assert.equal(C.checkinsToCSV([]).split('\r\n')[0].includes('记录时间'), true);
});

test('buildMedicationICS：合法日历结构、每日重复、闹钟与次日处理', () => {
  const now = localDate(2026, 12, 27, 10, 0);
  const meds = [
    { id: 'm1', name: '示例药, 早', dose: '1 片', times: ['08:00', '20:00'], active: true, startDate: '2026-12-27' },
    { id: 'm2', name: '停用药', dose: '', times: ['09:00'], active: false, startDate: '2026-12-27' },
  ];
  const ics = C.buildMedicationICS(meds, now);
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.match(ics, /END:VCALENDAR\r\n$/);
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 2, '停用药物不应导出事件');
  assert.equal((ics.match(/RRULE:FREQ=DAILY/g) || []).length, 2);
  assert.equal((ics.match(/BEGIN:VALARM/g) || []).length, 2);
  // 08:00 已经过去：从明天开始；20:00 还没到：从今天开始。
  assert.match(ics, /DTSTART:20261228T080000/);
  assert.match(ics, /DTSTART:20261227T200000/);
  assert.match(ics, /SUMMARY:用药提醒：示例药\\\, 早 1 片/);
  assert.match(ics, /TRIGGER:PT0M/);
  assert.ok(!ics.includes('停用药'), '不应包含已停用药物的名称');
  assert.match(C.buildMedicationICS([], now), /END:VCALENDAR/);
});

test('记录天数与工具函数边界', () => {
  const checkins = [
    { createdAt: localDate(2026, 12, 26, 8).toISOString() },
    { createdAt: localDate(2026, 12, 26, 20).toISOString() },
    { createdAt: localDate(2026, 12, 27, 9).toISOString() },
  ];
  assert.equal(C.recordingDays(checkins), 2);
  assert.equal(C.entryBodyIntensity({ body: [] }), null);
  assert.equal(C.entryBodyIntensity({ body: [{ intensity: 3 }, { intensity: 7 }] }), 7);
  assert.equal(C.clamp('x', 0, 10), 0);
  assert.equal(C.pad2(3), '03');
  assert.equal(C.fileFriendlyDate(localDate(2026, 1, 2)), '2026-01-02');
});
