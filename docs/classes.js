/* =====================================================================
   DANH SÁCH LỚP: thầy chỉ cần sửa phần này
   ---------------------------------------------------------------------
   ma        : mã lớp học sinh nhập để vào trang (không phân biệt hoa/thường)
   ten       : tên hiện trên trang
   khaiGiang : ngày học buổi 1, dạng 'YYYY-MM-DD'
   thu       : các thứ trong tuần lớp học (2 = Thứ 2 … 7 = Thứ 7, 8 = Chủ nhật)
   nghi      : các ngày lớp NGHỈ (lễ, thầy bận…), dạng 'YYYY-MM-DD'.
               Buổi học rơi vào ngày nghỉ sẽ tự dời sang buổi kế tiếp.
   moc       : (không bắt buộc) ['YYYY-MM-DD', số buổi] = "tới ngày đó lớp đã
               học xong buổi số mấy". Dùng khi lớp chậm/nhanh hơn lịch: các buổi
               sau sẽ tính tiếp từ mốc này theo các thứ học.
   hocToi    : (không bắt buộc) ép mở tới buổi số mấy dù chưa tới ngày.
   Bài của buổi nào sẽ mở SAU GIỜ TAN HỌC của ngày học buổi đó (giờ tan lấy từ
               'ten', ví dụ '19h45 - 21h15' → mở lúc 21:15).
   gioMo     : (không bắt buộc) giờ mở bài khác giờ tan học, dạng 'HH:MM' ('00:00' = mở từ 0h ngày học).
   moHet     : (không bắt buộc) true = mở hết mọi bài của khoá, không khoá theo lịch (cho bạn ôn tập).
   khoa      : (không bắt buộc) khoá học: 'Pre' (mặc định, TOEIC Pre ver 3.0) 'A' (TOEIC A) hoặc 'B' (TOEIC B).
               Lớp chỉ thấy và mở được bài của khoá mình.
   ===================================================================== */
var SN_CLASSES = [
  { ma: 'TOPRE115276', ten: 'TOPRE115276 (2-4-6, 19h45 - 21h15)', khaiGiang: '2026-09-25', thu: [2, 4, 6], nghi: [],
    moc: ['2026-10-14', 7] }, // 14/10 mới học tới buổi 7 (Listening 3 – Information Questions)
  { ma: 'TOA117110', ten: 'TOA117110 (2-4-6, 17h45 - 19h15)', khaiGiang: '2026-10-26', thu: [2, 4, 6], nghi: [],
    khoa: 'A' }, // TOEIC A: bài mở sau giờ tan học (19:15) của ngày học buổi đó
  { ma: 'TOA120023', ten: 'TOA120023 (3-5-7, 17h45 - 19h15)', khaiGiang: '2026-11-19', thu: [3, 5, 7], nghi: ['2026-11-24', '2027-01-02'],
    khoa: 'A' },
  { ma: 'TOA122624', ten: 'TOA122624 (2-4-6, 19h45 - 21h15)', khaiGiang: '2026-11-30', thu: [2, 4, 6], nghi: ['2026-12-25', '2027-01-01'],
    khoa: 'A' },
  { ma: 'TOB122914', ten: 'TOB122914 (2-4-6, 17h45 - 19h15)', khaiGiang: '2026-12-25', thu: [2, 4, 6],
    nghi: ['2027-01-01', '2027-02-01', '2027-02-03', '2027-02-05', '2027-02-08', '2027-02-10', '2027-02-12'],
    khoa: 'B' },
  { ma: 'TOPRE120016', ten: 'TOPRE120016 (3-5-7, 19h45 - 21h15)', khaiGiang: '2026-11-19', thu: [3, 5, 7], nghi: ['2026-11-24', '2027-01-02'] },
  /* lớp khác vào học bù / ôn tập (Quỳnh Như, Tú Anh): mở hết mọi bài (08/12/2026) */
  { ma: 'TOPRE117109', ten: 'TOPRE117109 (ôn tập)', khaiGiang: '2026-11-19', thu: [3, 5, 7], nghi: ['2026-11-24', '2027-01-02'], moHet: true }
];

/* Bài học ứng với buổi nào trong lịch 24 buổi (TOEIC PRE ver 3.0) */
var SN_SESSIONS = {
  R1: 1, L1: 2, R2: 3, L2: 4, W1: 5, R3: 6, L3: 7, R4: 8, W2: 9,
  L4: 12, R5: 13, L5: 14, W3: 15, L6: 16, R6: 17, L7: 18, R7: 19, L8: 20, W4: 21,
  PT1: 11, /* trang Ôn tập sau Progress Test 1 – mở sau buổi kiểm tra */
  PT2: 22, /* trang Ôn tập trước Progress Test 2 – mở trước buổi thi vài ngày */
  /* trang Chữa bài Mock Test: mở trễ SN_OPEN_DELAY ngày sau buổi làm bài, ĐÓNG sau ngày học cuối của lớp */
  MK1: 3, MK2: 6, MK3: 9, MK4: 13, MK5: 16, MK6: 19,
  /* File nghe + chữa bài đề luyện các buổi Exam master */
  PEM1: 10, PEM2: 22, PEM3: 23
};
var SN_OPEN_DELAY = { MK1: 2, MK2: 2, MK3: 2, MK4: 2, MK5: 2, MK6: 2 };
var SN_CLOSE_END = { MK1: 1, MK2: 1, MK3: 1, MK4: 1, MK5: 1, MK6: 1 };
var SN_TOTAL = 24;
/* Các buổi không có trang bài học */
var SN_OTHER = { 10: 'Exam master 1', 11: 'Progress Test 1', 22: 'Exam master 2', 23: 'Exam master 3', 24: 'Progress Test 2' };
/* Tên bài (dùng cho thông báo "bài mới mở"), lấy theo trang chủ */
var SN_TITLES = {
  "R1": "Reading Unit 1 · Nouns & Pronouns",
  "R2": "Reading Unit 2 · Adjectives, Adverbs & Comparison",
  "R3": "Reading Unit 3 · Verb Tenses",
  "R4": "Reading Unit 4 · Active & Passive Voice",
  "R5": "Reading Unit 5 · Participles",
  "R6": "Reading Unit 6 · Conjunctions & Prepositions",
  "R7": "Reading Unit 7 · Comparison",
  "L1": "Listening Unit 1 · Part 1 – Photos of People",
  "L2": "Listening Unit 2 · Part 1 – Photos of Objects & Scenes",
  "L3": "Listening Unit 3 · Part 2 – Information Questions",
  "L4": "Listening Unit 4 · Part 2 – Yes/No Questions",
  "L5": "Listening Unit 5 · Part 2 – Other Types of Questions",
  "L6": "Listening Unit 6 · Part 3 – At the Office",
  "L7": "Listening Unit 7 · Part 3 – Daily Life",
  "L8": "Listening Unit 8 · Part 4 – Telephone Messages & Advertisements",
  "W1": "Weekly Revision 1",
  "W2": "Weekly Revision 2",
  "W3": "Weekly Revision 3",
  "W4": "Weekly Revision 4",
  "PT1": "Ôn tập sau Progress Test 1",
  "PT2": "Ôn tập trước Progress Test 2",
  "MK1": "Chữa bài Mock Test 1 · Part 1",
  "MK2": "Chữa bài Mock Test 2 · Part 5",
  "MK3": "Chữa bài Mock Test 3 · Part 6",
  "MK4": "Chữa bài Mock Test 4 · Part 2",
  "MK5": "Chữa bài Mock Test 5 · Part 3",
  "MK6": "Chữa bài Mock Test 6 · Part 7",
  "PEM1": "Exam Master 1 · Chữa phần nghe",
  "PEM2": "Exam Master 2 · Chữa đề 200 câu",
  "PEM3": "Exam Master 3 · Chữa đề 200 câu"
 };
var SN_PREFIX = 'summaryNew';
var SN_FILES = {
  'review/progress-test-1.html': 'PT1',
  'review/progress-test-2.html': 'PT2',
  'review/mock-test-1.html': 'MK1',
  'review/mock-test-2.html': 'MK2',
  'review/mock-test-3.html': 'MK3',
  'review/mock-test-4.html': 'MK4',
  'review/mock-test-5.html': 'MK5',
  'review/mock-test-6.html': 'MK6',
  'review/exam-master-1.html': 'PEM1',
  'review/exam-master-2.html': 'PEM2',
  'review/exam-master-3.html': 'PEM3',
  'reading/unit-01-nouns-pronouns.html': 'R1',
  'reading/unit-02-adjectives-adverbs-comparison.html': 'R2',
  'reading/unit-03-verb-tenses.html': 'R3',
  'reading/unit-04-active-passive-voice.html': 'R4',
  'reading/unit-05-participles.html': 'R5',
  'reading/unit-06-conjunctions-prepositions.html': 'R6',
  'reading/unit-07-comparison.html': 'R7',
  'listening/unit-01-photos-of-people.html': 'L1',
  'listening/unit-02-photos-of-objects-scenes.html': 'L2',
  'listening/unit-03-information-questions.html': 'L3',
  'listening/unit-04-yes-no-questions.html': 'L4',
  'listening/unit-05-other-types-of-questions.html': 'L5',
  'listening/unit-06-at-the-office.html': 'L6',
  'listening/unit-07-daily-life.html': 'L7',
  'listening/unit-08-telephone-messages-advertisements.html': 'L8',
  'weekly/revision-1.html': 'W1',
  'weekly/revision-2.html': 'W2',
  'weekly/revision-3.html': 'W3',
  'weekly/revision-4.html': 'W4'
};

/* ----- Khoá TOEIC A (24 buổi): mỗi Unit 3 buổi: Lesson 1 Reading, Lesson 2 Listening, Lesson 3 luyện tập ----- */
var SN_SESSIONS_A = {
  AR1: 1, AL1: 2, AR2: 4, AL2: 5, AR3: 7, AL3: 8,
  AR4: 13, AL4: 14, AR5: 16, AL5: 17, AR6: 19, AL6: 20,
  /* Chữa bài Mock Test lớp A (theo lịch schedule-a.png): mở trễ 2 ngày sau buổi làm bài, đóng sau ngày học cuối */
  AMK1: 3, AMK2: 6, AMK3: 10, AMK4: 15, AMK5: 19, AMK6: 22,
  APT2: 23, /* Tổng quan Progress Test 2: mở sau buổi 23 (Exam master 4) */
  /* File nghe + chữa bài phần luyện tập trên lớp các buổi Thực chiến đề thi (Lesson 3) */
  ATC1: 3, ATC2: 6, ATC3: 9, ATC4: 15, ATC5: 18, ATC6: 21,
  /* File nghe + chữa bài đề luyện các buổi Exam master */
  AEM1: 10, AEM2: 11, AEM3: 22, AEM4: 23
};
(function () {
  var T = { AMK1: 'Part 1', AMK2: 'Part 2', AMK3: 'Part 5, 6', AMK4: 'Part 3', AMK5: 'Part 4', AMK6: 'Part 7' };
  Object.keys(T).forEach(function (id) {
    var n = id.slice(3);
    SN_OPEN_DELAY[id] = 2; SN_CLOSE_END[id] = 1;
    SN_TITLES[id] = 'TOEIC A · Chữa bài Mock Test ' + n + ' · ' + T[id];
    SN_FILES['a/review/mock-test-' + n + '.html'] = id;
  });
  SN_TITLES.APT2 = 'TOEIC A · Tổng quan Progress Test 2';
  ['Accommodation & Restaurant', 'Meeting', 'Business Trip', 'Community', 'Investment', 'Work Issues'].forEach(function (t, k) {
    SN_TITLES['ATC' + (k + 1)] = 'TOEIC A · Unit ' + (k + 1) + ' · Thực chiến đề thi · ' + t;
    SN_FILES['a/review/thuc-chien-' + (k + 1) + '.html'] = 'ATC' + (k + 1);
  });
  SN_TITLES.AEM1 = 'TOEIC A · Exam Master 1 · Luyện đề Part 1, 2, 5, 6';
  SN_FILES['a/review/exam-master-1.html'] = 'AEM1';
  SN_TITLES.AEM2 = 'TOEIC A · Exam Master 2 · Luyện đề Part 1, 2, 5, 6';
  SN_FILES['a/review/exam-master-2.html'] = 'AEM2';
  SN_TITLES.AEM3 = 'TOEIC A · Exam Master 3 · Luyện đề Part 1, 2, 5, 6';
  SN_FILES['a/review/exam-master-3.html'] = 'AEM3';
  SN_TITLES.AEM4 = 'TOEIC A · Exam Master 4 · Luyện đề Part 1, 2, 5, 6';
  SN_FILES['a/review/exam-master-4.html'] = 'AEM4';
  SN_FILES['a/review/progress-test-2.html'] = 'APT2';
})();
var SN_OTHER_A = {
  3: 'Unit 1 · Lesson 3', 6: 'Unit 2 · Lesson 3', 9: 'Unit 3 · Lesson 3', 10: 'Exam master 1', 11: 'Exam master 2', 12: 'Progress Test 1',
  15: 'Unit 4 · Lesson 3', 18: 'Unit 5 · Lesson 3', 21: 'Unit 6 · Lesson 3', 22: 'Exam master 3', 23: 'Exam master 4', 24: 'Progress Test 2'
};
(function () {
  var T = ['Accommodation & Restaurant', 'Meeting', 'Business Trip', 'Community', 'Investment', 'Work Issues'];
  var S = ['accommodation-restaurant', 'meeting', 'business-trip', 'community', 'investment', 'work-issues'];
  T.forEach(function (t, k) {
    var n = k + 1, f = 'unit-0' + n + '-' + S[k] + '.html';
    SN_TITLES['AR' + n] = 'TOEIC A · Reading Unit ' + n + ' · ' + t;
    SN_TITLES['AL' + n] = 'TOEIC A · Listening Unit ' + n + ' · ' + t;
    SN_FILES['a/reading/' + f] = 'AR' + n;
    SN_FILES['a/listening/' + f] = 'AL' + n;
  });
})();
/* ----- Khoá TOEIC B (24 buổi): Reading và Listening xen kẽ, buổi 11–12 và 22–23 Exam master ----- */
var SN_SESSIONS_B = { BR1: 1, BL1: 2, BR2: 3, BL2: 4, BR3: 5, BL3: 6, BR4: 7, BL4: 8, BR5: 9, BL5: 10, BEM1: 11, BEM2: 12, BR6: 14, BL6: 15, BR7: 16, BL7: 17, BR8: 18, BL8: 19, BR9: 20, BL9: 21, BEM3: 22, BEM4: 23 };
var SN_OTHER_B = { 11: 'Exam master 1', 12: 'Exam master 2', 13: 'Progress Test 1', 22: 'Exam master 3', 23: 'Exam master 4', 24: 'Progress Test 2' };
(function () {
  var B = {
    BR1: ['b/reading/unit-01-word-formation-infinitives-gerunds.html', 'TOEIC B · Reading 1 · Word Formation, Infinitives & Gerunds'],
    BL1: ['b/listening/unit-01-pictures-people-things.html', 'TOEIC B · Listening 1 · Part 1: Pictures of People & Things'],
    BR2: ['b/reading/unit-02-tenses-passive-conditional-relative.html', 'TOEIC B · Reading 2 · Tenses, Passive Voice, Conditionals & Relative Pronouns'],
    BL2: ['b/listening/unit-02-yes-no-wh-questions.html', 'TOEIC B · Listening 2 · Part 2: Yes/No & Wh-questions'],
    BR3: ['b/reading/unit-03-prepositions-conjunctions.html', 'TOEIC B · Reading 3 · Prepositions & Conjunctions'],
    BL3: ['b/listening/unit-03-part-3-business-personnel-travel.html', 'TOEIC B · Listening 3 · Part 3: Business, Personnel, Office Equipment & Travel'],
    BR4: ['b/reading/unit-04-single-passages.html', 'TOEIC B · Reading 4 · Part 7: Single Passages'],
    BL4: ['b/listening/unit-04-part-4-meetings-broadcasts-announcements.html', 'TOEIC B · Listening 4 · Part 4: Meetings, Broadcasts & Announcements'],
    BR5: ['b/reading/unit-05-double-triple-passages.html', 'TOEIC B · Reading 5 · Part 7: Double & Triple Passages'],
    BL5: ['b/listening/unit-05-part-3-4-recruitment-contracts-promotions.html', 'TOEIC B · Listening 5 · Part 3, 4: Recruitment, Contracts, Promotions & Accounting'],
    BEM1: ['b/review/exam-master-1.html', 'TOEIC B · Exam Master 1 · Luyện đề & Error Log'],
    BEM2: ['b/review/exam-master-2.html', 'TOEIC B · Exam Master 2 · Luyện đề & Error Log'],
    BR6: ['b/reading/unit-06-practice-part-5-6.html', 'TOEIC B · Reading 6 · Reading Practice Part 5, 6'],
    BL6: ['b/listening/unit-06-practice-part-1-2.html', 'TOEIC B · Listening 6 · Listening Practice Part 1, 2'],
    BR7: ['b/reading/unit-07-practice-part-7-1.html', 'TOEIC B · Reading 7 · Reading Practice Part 7 (1)'],
    BL7: ['b/listening/unit-07-practice-part-3.html', 'TOEIC B · Listening 7 · Listening Practice Part 3'],
    BR8: ['b/reading/unit-08-practice-part-7-2.html', 'TOEIC B · Reading 8 · Reading Practice Part 7 (2)'],
    BL8: ['b/listening/unit-08-practice-part-4.html', 'TOEIC B · Listening 8 · Listening Practice Part 4'],
    BR9: ['b/reading/unit-09-practice-part-7-3.html', 'TOEIC B · Reading 9 · Reading Practice Part 7 (3)'],
    BL9: ['b/listening/unit-09-practice-part-3-4.html', 'TOEIC B · Listening 9 · Listening Practice Part 3, 4'],
    BEM3: ['b/review/exam-master-3.html', 'TOEIC B · Exam Master 3 · Luyện đề & Error Log'],
    BEM4: ['b/review/exam-master-4.html', 'TOEIC B · Exam Master 4 · Luyện đề & Error Log']
  };
  Object.keys(B).forEach(function (id) { SN_FILES[B[id][0]] = id; SN_TITLES[id] = B[id][1]; });
})();
/* lịch của từng khoá; lớp không ghi khoa thì là Pre */
var SN_COURSES = {
  Pre: { ten: 'TOEIC Pre', sessions: SN_SESSIONS, other: SN_OTHER, total: SN_TOTAL },
  A: { ten: 'TOEIC A', sessions: SN_SESSIONS_A, other: SN_OTHER_A, total: 24 },
  B: { ten: 'TOEIC B', sessions: SN_SESSIONS_B, other: SN_OTHER_B, total: 24 }
};
function snKhoa(c) { return c && SN_COURSES[c.khoa] ? c.khoa : 'Pre'; }
function snIdKhoa(id) { return SN_SESSIONS_A.hasOwnProperty(id) ? 'A' : SN_SESSIONS_B.hasOwnProperty(id) ? 'B' : 'Pre'; }

/* ===================== phần xử lý (không cần sửa) ===================== */
/* giờ mở bài của lớp: gioMo, hoặc giờ tan học trong tên lớp, mặc định 21:15 */
function snEndHM(c) {
  var m = c && c.gioMo ? String(c.gioMo).match(/(\d{1,2})\D(\d{2})/) : null;
  if (!m && c) m = String(c.ten || '').match(/-\s*(\d{1,2})h(\d{2})/);
  return m ? [+m[1], +m[2]] : [21, 15];
}
function snEndText(c) { var e = snEndHM(c); return e[0] + 'h' + ('0' + e[1]).slice(-2); }

var SN = (function () {
  'use strict';
  var KEY = SN_PREFIX + '.lop', GV = SN_PREFIX + '.gv';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function norm(s) { return String(s || '').replace(/\s+/g, '').toUpperCase(); }
  function find(code) {
    code = norm(code); if (!code) return null;
    for (var i = 0; i < SN_CLASSES.length; i++) if (norm(SN_CLASSES[i].ma) === code) return SN_CLASSES[i];
    return null;
  }
  function ymd(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function key(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var cache = {};
  function dates(c) {
    if (cache[c.ma]) return cache[c.ma];
    var out = [], d = ymd(c.khaiGiang), off = {}, days = {}, guard = 0;
    (c.nghi || []).forEach(function (x) { off[x] = 1; });
    (c.thu || []).forEach(function (t) { days[t === 8 ? 0 : t - 1] = 1; });
    function isDay(x) { return days[x.getDay()] && !off[key(x)]; }
    var TOTAL = SN_COURSES[snKhoa(c)].total;
    var m = c.moc && c.moc[1] ? { d: ymd(c.moc[0]), n: Math.min(+c.moc[1], TOTAL) } : null;
    var need = m ? m.n : TOTAL;
    while (out.length < need && guard++ < 800) {
      if (isDay(d)) out.push(new Date(d));
      d.setDate(d.getDate() + 1);
    }
    if (m) {
      // các buổi đã học: không trễ hơn ngày mốc, buổi mốc = đúng ngày mốc
      out = out.map(function (x) { return x > m.d ? new Date(m.d) : x; });
      out[m.n - 1] = new Date(m.d);
      d = new Date(m.d); d.setDate(d.getDate() + 1);
      while (out.length < TOTAL && guard++ < 1600) {
        if (isDay(d)) out.push(new Date(d));
        d.setDate(d.getDate() + 1);
      }
    }
    return (cache[c.ma] = out);
  }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function doneSessions(c) {
    var now = new Date(), ds = dates(c), n = 0, e = snEndHM(c);
    ds.forEach(function (d, i) { var o = new Date(d); o.setHours(e[0], e[1], 0, 0); if (now >= o) n = i + 1; });
    return c.moHet ? SN_COURSES[snKhoa(c)].total : Math.max(n, c.hocToi || 0);
  }
  function course(c) { return SN_COURSES[snKhoa(c)]; }
  function session(c, id) { return course(c).sessions[id]; }
  function delay(id) { return (typeof SN_OPEN_DELAY !== 'undefined' && SN_OPEN_DELAY[id]) || 0; }
  function closeDate(c) { var ds = dates(c), d = new Date(ds[ds.length - 1]); d.setDate(d.getDate() + 1); d.setHours(0, 0, 0, 0); return d; }
  function isClosed(c, id) { return !!(c && typeof SN_CLOSE_END !== 'undefined' && SN_CLOSE_END[id]) && new Date() >= closeDate(c); }
  function openDate(c, id) {
    var s = session(c, id); if (!s) return null;
    var d = new Date(dates(c)[s - 1]); d.setDate(d.getDate() + delay(id)); return d;
  }
  function isOpen(c, id) {
    if (snIdKhoa(id) !== snKhoa(c)) return false; // bài của khoá khác: không mở
    if (c.moHet) return true; // mã ôn tập: mở hết
    var s = session(c, id);
    if (s && delay(id)) { // mở lúc tan học của ngày (buổi + số ngày trễ)
      var o = openDate(c, id), e = snEndHM(c); o.setHours(e[0], e[1], 0, 0);
      return new Date() >= o && !isClosed(c, id);
    }
    return (!s || s <= doneSessions(c)) && !isClosed(c, id);
  }
  function ids(c) { return Object.keys(course(c).sessions); }
  var TH = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  function fmt(d, withDay) {
    if (!d) return '';
    var s = ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2);
    return withDay ? TH[d.getDay()] + ', ' + s : s;
  }
  function current() { return find(get(KEY)); }
  function choose(code) { var c = find(code); if (c) set(KEY, c.ma); return c; }
  function leave() { set(KEY, null); }
  function teacher(v) { if (v === undefined) return get(GV) === '1'; set(GV, v ? '1' : null); }
  return { find: find, current: current, choose: choose, leave: leave, teacher: teacher, dates: dates,
    doneSessions: doneSessions, isOpen: isOpen, isClosed: isClosed, closeDate: closeDate, openDate: openDate, fmt: fmt, today: today, norm: norm,
    khoa: snKhoa, course: course, session: session, ids: ids };
})();

/* ===== Bắt đăng nhập Google trước khi xem web =====
   Chưa đăng nhập thì che toàn bộ trang và hiện nút đăng nhập (dùng assets/acc.js, Firebase minto-english).
   Máy đã đăng nhập (mt.acc) thì cho xem ngay, nếu Firebase báo đã đăng xuất thì che lại.
   Chế độ giáo viên (?gv) không bị chặn. Đây chỉ là khoá trên trình duyệt, không phải bảo mật thật. */
(function () {
  'use strict';
  if (window.SN_GATE) return; window.SN_GATE = 1;
  if (SN.teacher() || /[?&]gv(=|&|$)/.test(location.search)) return;
  var me = document.currentScript, src = (me && me.getAttribute('src')) || 'classes.js';
  var ACC = src.replace(/classes\.js.*$/, '') + 'assets/acc.js?v=10';
  var had = false; try { had = !!localStorage.getItem('mt.acc'); } catch (e) {}
  var root = document.documentElement, box = null, locked = false;
  var css = document.createElement('style');
  css.textContent = 'html.sn-auth body>*:not(.sn-auth-box){display:none!important}html.sn-auth body{background:var(--paper,#faf8f4)}' +
    '.sn-auth-box{max-width:420px;margin:12vh auto 24px;padding:26px 22px 22px;background:var(--card,#fff);border:1.5px solid var(--line,#ddd7c9);border-radius:16px;box-shadow:0 10px 30px rgba(30,35,43,.08);text-align:center;box-sizing:border-box;width:calc(100% - 32px);}' +
    '.sn-auth-box .ic{font-size:44px;line-height:1}' +
    '.sn-auth-box h2{font-family:Fraunces,Lora,"Times New Roman",serif;font-weight:600;font-size:24px;margin:12px 0 6px;color:var(--ink,#1e232b)}' +
    '.sn-auth-box p{color:var(--dim,#666e7a);margin:4px 0 0;font-size:15.5px;line-height:1.55}' +
    '.sn-auth-box .mp-acc{text-align:left;margin-top:16px;border-top:1px dashed var(--line,#e2dbcd);padding-top:14px;font-size:15px}' +
    '.sn-auth-box .mp-acc .ma-g{font-size:15.5px;padding:13px}' +
    '.sn-auth-box .mp-acc .ma-t{display:none}' +
    '.sn-auth-box .wait{color:var(--dim,#666e7a);font-size:14.5px}' +
    '.sn-auth-box .retry{margin-top:10px;font:600 14.5px/1 inherit;padding:10px 16px;border-radius:10px;border:1.5px solid var(--amber,#a8691a);background:var(--card,#fff);color:var(--amber-ink,#6b4410);cursor:pointer}';
  document.head.appendChild(css);

  function draw() {
    if (!locked || !document.body) return;
    if (!box) {
      box = document.createElement('div'); box.className = 'sn-auth-box';
      box.innerHTML = '<div class="ic">🔐</div><h2>Đăng nhập để học</h2>' +
        '<p>Web tóm tắt bài dành cho học viên lớp của thầy. Đăng nhập Google một lần, lần sau vào là xem được luôn.</p>' +
        '<div class="mp-acc"><span class="wait">Đang tải nút đăng nhập…</span></div>';
      document.body.appendChild(box);
    }
    var acc = box.querySelector('.mp-acc');
    if (window.MACC) window.MACC.render(acc);
  }
  function lock() { locked = true; root.classList.add('sn-auth'); if (document.body) draw(); else document.addEventListener('DOMContentLoaded', draw); }
  function unlock() { locked = false; root.classList.remove('sn-auth'); if (box) { box.remove(); box = null; } }
  function fail() {
    if (!locked) return; draw();
    var acc = box && box.querySelector('.mp-acc'); if (!acc) return;
    acc.innerHTML = '<span class="wait">Không tải được dịch vụ đăng nhập. Kiểm tra mạng (Wi-Fi / 4G) rồi thử lại nhé.</span><br><button type="button" class="retry">Thử lại</button>';
    acc.querySelector('.retry').onclick = function () { location.reload(); };
  }
  function watch() {
    window.MACC.load().then(function (fb) {
      fb.A.onAuthStateChanged(fb.auth, function (u) { if (u) unlock(); else lock(); });
    }, fail);
    if (locked) draw();
  }
  if (!had) lock();
  if (window.MACC) watch();
  else {
    var sc = document.createElement('script'); sc.src = ACC;
    sc.onload = function () { if (window.MACC) watch(); else fail(); };
    sc.onerror = fail;
    document.head.appendChild(sc);
  }
})();

/* ===== Khoá trang bài học: bài chưa tới buổi thì không cho xem ===== */
(function () {
  'use strict';
  var path = location.pathname.replace(/\\/g, '/');
  var me = document.currentScript, src = (me && me.getAttribute('src')) || '../classes.js';
  var file = Object.keys(SN_FILES).filter(function (f) { return path.slice(-f.length - 1) === '/' + f; })
    .sort(function (a, b) { return b.length - a.length; })[0];
  if (!file) return; // không phải trang bài học (VD trang chủ)
  var id = SN_FILES[file];
  var q = new URLSearchParams(location.search);
  if (q.has('lop')) SN.choose(q.get('lop'));
  if (SN.teacher()) return;
  var c = SN.current();
  if (c && SN.isOpen(c, id)) return;

  var css = document.createElement('style');
  css.textContent = 'html.sn-lock main{display:none}' +
    '.sn-box{max-width:520px;width:calc(100% - 32px);box-sizing:border-box;margin:40px auto;padding:26px 24px;background:var(--card,#fff);border:1.5px solid var(--amber,#a8691a);border-radius:14px;text-align:center;font-family:inherit;}' +
    '.sn-box .ic{font-size:44px;line-height:1;}' +
    '.sn-box h2{font-family:Lora,"Times New Roman",serif;font-weight:600;font-size:23px;margin:12px 0 6px;}' +
    '.sn-box p{color:var(--dim,#666e7a);margin:6px 0;}' +
    '.sn-box a.btn{display:inline-block;margin:14px 6px 0;padding:11px 18px;border-radius:10px;font-weight:700;text-decoration:none;background:var(--amber,#a8691a);color:#fff;}' +
    '.sn-box a.alt{background:var(--card,#fff);color:var(--amber-ink,#6b4410);border:1.5px solid var(--amber,#a8691a);}';
  document.head.appendChild(css);
  document.documentElement.classList.add('sn-lock');
  document.addEventListener('DOMContentLoaded', function () {
    var home = src.replace(/classes\.js.*$/, '') + 'index.html';
    var box = document.createElement('div'); box.className = 'sn-box';
    if (!c) {
      box.innerHTML = '<div class="ic">🔑</div><h2>Bạn chưa chọn lớp</h2><p>Vào trang chủ, chọn lớp của mình để xem các bài lớp đã học nhé.</p>' +
        '<a class="btn" href="' + home + '">Về trang chủ chọn lớp</a>';
    } else if (snIdKhoa(id) !== SN.khoa(c)) {
      box.innerHTML = '<div class="ic">📚</div><h2>Bài này không thuộc khoá của lớp mình</h2>' +
        '<p>Đây là bài của khoá <b>' + SN_COURSES[snIdKhoa(id)].ten + '</b>, lớp ' + c.ma + ' học khoá <b>' + SN.course(c).ten + '</b>.</p>' +
        '<a class="btn" href="' + home + '">← Về danh sách bài của lớp</a>';
    } else if (SN.isClosed(c, id)) {
      var last = SN.dates(c)[SN.dates(c).length - 1];
      box.innerHTML = '<div class="ic">🔒</div><h2>Trang này đã đóng</h2>' +
        '<p>Khoá học của lớp ' + c.ma + ' đã kết thúc ngày <b>' + SN.fmt(last) + '/' + last.getFullYear() + '</b>, nên trang chữa bài đã đóng lại.</p>' +
        '<p>Các bài tóm tắt kiến thức vẫn mở để bạn ôn tiếp nhé!</p><a class="btn" href="' + home + '">← Về danh sách bài</a>';
    } else {
      var d = SN.openDate(c, id), e = snEndHM(c), dl = SN_OPEN_DELAY[id];
      box.innerHTML = '<div class="ic">🔒</div><h2>' + (dl ? 'Trang chữa bài chưa mở' : 'Lớp mình chưa học tới bài này') + '</h2>' +
        '<p>Bài này sẽ mở ' + (e[0] || e[1] ? 'sau giờ học, lúc <b>' + snEndText(c) + ' ' : 'từ <b>0h ') + 'ngày ' + SN.fmt(d, true) + '/' + d.getFullYear() + '</b> (' + (dl ? dl + ' ngày sau ' : '') + 'buổi ' + SN.session(c, id) + ' của lớp ' + c.ma + ').</p>' +
        '<p>Ôn lại các bài đã học trước nha!</p><a class="btn" href="' + home + '">← Về danh sách bài</a>';
    }
    var main = document.querySelector('main');
    (main ? main.parentNode : document.body).insertBefore(box, main || null);
  });
})();

/* ===== Thông báo "bài mới mở" khi học sinh vào lại web =====
   Máy học sinh nhớ các bài đã mở ở lần vào trước; lần sau có bài mới mở thì hiện thông báo
   ở góc dưới màn hình (nhãn "Mới" trên trang chủ do extras.js lo). Lần đầu vào chỉ ghi nhớ, không báo. */
(function () {
  'use strict';
  if (typeof SN_TITLES === 'undefined') return;
  var me = document.currentScript, src = me && me.getAttribute('src');
  var base = src ? src.replace(/classes\.js.*$/, '') : '';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }
  var FILE = {}; Object.keys(SN_FILES).forEach(function (f) { FILE[SN_FILES[f]] = f; });
  function run() {
    if (SN.teacher() || new URLSearchParams(location.search).has('xem')) return;
    var c = SN.current(); if (!c) return;
    var open = SN.ids(c).filter(function (id) { return FILE[id] && SN_TITLES[id] && SN.isOpen(c, id); });
    var k = SN_PREFIX + '.seen.' + c.ma, raw = get(k);
    set(k, JSON.stringify(open));
    if (raw === null) return;
    var seen = {}; try { JSON.parse(raw).forEach(function (id) { seen[id] = 1; }); } catch (e) { return; }
    var fresh = open.filter(function (id) { return !seen[id]; })
      .sort(function (a, b) { return SN.session(c, a) - SN.session(c, b); });
    if (!fresh.length) return;
    var box = document.createElement('div');
    box.className = 'sn-toast'; box.setAttribute('role', 'status');
    box.innerHTML = '<button type="button" class="x" aria-label="Đóng thông báo">✕</button>' +
      '<p class="t">🎉 Lớp ' + esc(c.ma) + ' có ' + (fresh.length > 1 ? fresh.length + ' bài' : 'bài') + ' mới mở</p><ul>' +
      fresh.slice(0, 5).map(function (id) { return '<li><a href="' + esc(base + FILE[id]) + '">' + esc(SN_TITLES[id]) + '</a></li>'; }).join('') +
      (fresh.length > 5 ? '<li>… và ' + (fresh.length - 5) + ' bài khác trên trang chủ</li>' : '') + '</ul>';
    box.querySelector('.x').onclick = function () { box.remove(); };
    document.body.appendChild(box);
  }
  function whenUnlocked() {
    var root = document.documentElement;
    if (!root.classList.contains('sn-auth')) return run();
    // đang bị che vì chưa đăng nhập: đăng nhập xong mới báo
    var mo = new MutationObserver(function () { if (!root.classList.contains('sn-auth')) { mo.disconnect(); run(); } });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
  }
  document.addEventListener('DOMContentLoaded', function () { setTimeout(whenUnlocked, 0); });
})();

/* Điện thoại: bảng nào vẫn rộng hơn khung bài thì cho riêng bảng đó cuộn ngang */
document.addEventListener('DOMContentLoaded', function () {
  [].forEach.call(document.querySelectorAll('.doc table'), function (t) {
    var p = t.parentElement;
    if (!p || p.classList.contains('tbl-scroll') || p.classList.contains('lt-scroll')) return;
    var cs = getComputedStyle(p), room = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (t.offsetWidth <= room + 1) return;
    var w = document.createElement('div'); w.className = 'tbl-scroll';
    // cuộn được bằng bàn phím (Tab vào bảng rồi dùng phím ←/→), trình đọc màn hình biết đây là vùng bảng
    w.tabIndex = 0; w.setAttribute('role', 'region'); w.setAttribute('aria-label', 'Bảng (vuốt hoặc dùng phím mũi tên để xem hết)');
    p.insertBefore(w, t); w.appendChild(t);
  });
});

/* Nạp thêm tính năng: đánh dấu đã học + tìm kiếm (file extras.js) */
(function () {
  var me = document.currentScript; if (!me || !me.src) return;
  var s = document.createElement('script'); s.src = me.src.replace(/classes\.js(\?.*)?$/, 'extras.js'); s.defer = true;
  document.head.appendChild(s);
  var s2 = document.createElement('script'); s2.src = me.src.replace(/classes\.js(\?.*)?$/, 'luyen-them.js?v=3'); s2.defer = true;
  document.head.appendChild(s2);
})();
