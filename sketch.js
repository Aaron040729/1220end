// 全域變數
let quizTable; // 儲存 CSV 載入的 p5.Table 物件
let questions = []; // 儲存處理後的題目陣列
let currentQuestionIndex = 0;
let score = 0;
let quizState = 'menu'; // 'menu' | 'question', 'feedback', 'result'
let selectedOption = null; // 儲存被點擊的選項
let feedbackTimer = 0; // 用於控制回饋動畫的顯示時間
let correctFeedback = "太棒了！你答對了！🎉";
let incorrectFeedback = "再試一次，你可以的！💪";

// 動態回饋的參數
let particles = []; // 用於稱讚或鼓勵的粒子效果

// 新增：UI / 動畫參數
let optionScales = [1, 1, 1]; // 選項縮放動畫
let bgBlobs = []; // 背景浮動裝飾
let questionTimeSeconds = 15; // 每題倒數秒數
let questionEndFrame = 0;
let timerActive = false;

// 新增 SCORM 追蹤旗標
let scormReported = false;

// SCORM suspend_data 狀態保存
let scormState = {
  attempts: 0,
  history: [] // { qIndex, question, choice, correct, timeTaken, timestamp, event }
};

// === 新增：響應式 UI 度量與提示系統 ===
let uiMetrics = {}; // 會在 setup / windowResized 更新
let hintAvailable = 1; // 每題可用提示數
let hintUsed = 0;
let hintActive = false;
let hintType = ''; // 'eliminate' | 'revealLetters' | 'glow'
let hintTimer = 0;
let hintDurationFrames = 60 * 3;
let optionHidden = []; // 當使用「排除選項」時會標記被隱藏的索引
let revealProgress = 0; // 0..1 用於 revealLetters 漸進顯示
let lastHintIndexUsed = -1; // 每題提示記錄
let hintButtonRect = undefined;

// 題型與互動狀態
let draggableItems = []; // 用於拖曳題的項目
let dragTargets = []; // 拖放目標矩形與資料
let draggingIndex = -1; // 目前被拖曳的項目索引
let perQuestionInitialized = -1; // 紀錄已初始化到哪題
let selectedOptionsMulti = []; // 多選題所選索引陣列
let tempNotice = { text: '', until: 0 }; // 臨時提示（例如: 多選未選足）
let unitCorrectCount = 0; // 記錄目前單元答對題數
let fireworksActive = false;
let fireworksParticles = [];
let fireworksLastSpawn = 0;

// === 新增：課程單元資料 ===
let currentUnit = null; // 目前選擇的單元 ('unit1', 'unit2', 'unit3')
let units = {
  unit1: {
    name: '單元一：自然與動物',
    description: '關於動物與自然的常識題',
    color: [180, 220, 200],
    questions: [
      { question: '地球上最大的陸生動物是哪一種？', options: ['非洲象', '藍鯨', '長頸鹿'], correct: '非洲象', type: 'mcq' },
      { question: '下列哪些動物屬於哺乳類？（多選)', options: ['鯨魚','企鵝','蝙蝠','鯊魚','袋鼠','青蛙','鸚鵡','海豚','蛇'], correct: ['鯨魚','蝙蝠','袋鼠','海豚'], type: 'multi' },
      { question: '哪種動物會在遷徙途中飛越千里？', options: ['候鳥', '海龜', '袋鼠'], correct: '候鳥', type: 'mcq' },
      { question: '將下列動物拖到其典型棲地：', type: 'drag', targets: ['熱帶雨林','沙漠','極地'], draggables: ['駱駝','北極熊','樹蛙'], answerMap: { '駱駝': '沙漠', '北極熊': '極地', '樹蛙': '熱帶雨林' } },
      { question: '蜜蜂採蜜同時有助於什麼？', options: ['土壤侵蝕', '花朵授粉', '海水鹽度'], correct: '花朵授粉', type: 'mcq' }
    ]
  },
  unit2: {
    name: '單元二：太空與天文',
    description: '探索太陽系與基本天文知識',
    color: [120, 180, 255],
    questions: [
      { question: '離地球最近的恆星是？', options: ['太陽', '北極星', '仙女座星系'], correct: '太陽', type: 'mcq' },
      { question: '下列哪些是太陽系中的行星？（多選）', options: ['地球','天狼星','火星','仙女座星系','金星','月亮','木星','冥王星','土星'], correct: ['地球','火星','金星','木星','土星'], type: 'multi' },
      { question: '將天體拖到正確類別：', type: 'drag', targets: ['行星','恆星','衛星'], draggables: ['太陽','月亮','木星'], answerMap: { '太陽': '恆星', '月亮': '衛星', '木星': '行星' } },
      { question: '流星是進入大氣層後產生的什麼？', options: ['小行星', '燃燒的岩石碎片', '恆星爆炸'], correct: '燃燒的岩石碎片', type: 'mcq' },
      { question: '地球自轉造成我們觀察到的什麼現象？', options: ['季節', '白天與黑夜', '潮汐'], correct: '白天與黑夜', type: 'mcq' }
    ]
  },
  unit3: {
    name: '單元三：邏輯與數學謎題',
    description: '簡單的邏輯與數學思考題',
    color: [255, 200, 140],
    questions: [
      { question: '如果 3 個蘋果分給 3 個人，每人有幾個？', options: ['1 個', '2 個', '0.5 個'], correct: '1 個', type: 'mcq' },
      { question: '下列哪一項是偶數？', options: ['7', '12', '15', '18', '21', '24', '30'], correct: '12', type: 'mcq' },
      { question: '下列哪些數字是質數？（多選）', options: ['2','3','4','5','6','7','8','9','10','11'], correct: ['2','3','5','7','11'], type: 'multi' },
      { question: '將形狀拖到其邊數分類：', type: 'drag', targets: ['3 邊','4 邊','無邊'], draggables: ['三角形','正方形','圓形'], answerMap: { '三角形': '3 邊', '正方形': '4 邊', '圓形': '無邊' } },
      { question: '2 + 2 × 2 等於多少（依運算順序）？', options: ['8', '6', '4'], correct: '6', type: 'mcq' }
    ]
  }
};

// --- 預載入資料 ---
function preload() {
  // 暫時不從 CSV 載入，使用內建題庫
  quizTable = null;
}

// === 響應式 UI 度量 ===
function updateUIMetrics() {
  const baseW = 800, baseH = 600;
  const scale = Math.min(width / baseW, height / baseH);
  uiMetrics.scale = scale;
  uiMetrics.titleSize = Math.max(16, 26 * scale);
  uiMetrics.optionTextSize = Math.max(12, 20 * scale);
  uiMetrics.optionHeight = Math.max(44, 60 * scale);
  uiMetrics.optionWidth = Math.min(width * 0.7, 400 * scale);
  uiMetrics.spacing = Math.max(12, 20 * scale);
  uiMetrics.margin = Math.max(12, 20 * scale);
  uiMetrics.layoutHorizontal = (width > 900);
  uiMetrics.centerY = height / 2;
  uiMetrics.progressBarHeight = Math.max(12, 12 * scale);
  uiMetrics.timerBoxW = Math.max(100, 120 * scale);
}

// === 隨機洗牌函式 ===
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// === 獲取選項矩形位置（支援橫向/直列排列） ===
function getOptionRect(i, nOptions) {
  const h = uiMetrics.optionHeight;
  const spacing = uiMetrics.spacing;
  if (uiMetrics.layoutHorizontal) {
    const w = Math.min(uiMetrics.optionWidth, (width - uiMetrics.margin * 2 - spacing * (nOptions - 1)) / nOptions);
    const startX = width / 2 - (nOptions * w + (nOptions - 1) * spacing) / 2;
    const x = startX + i * (w + spacing);
    const y = uiMetrics.centerY;
    return { x, y, w, h };
  } else {
    const totalH = nOptions * h + (nOptions - 1) * spacing;
    const startY = uiMetrics.centerY - totalH / 2;
    const w = uiMetrics.optionWidth;
    const x = width / 2 - w / 2;
    const y = startY + i * (h + spacing);
    return { x, y, w, h };
  }
}

// 右側答案欄的選項矩形（垂直排列）
function getRightOptionRect(i, nOptions, rightX, rightW) {
  const h = uiMetrics.optionHeight;
  const spacing = uiMetrics.spacing;
  const totalH = nOptions * h + (nOptions - 1) * spacing;
  const startY = uiMetrics.centerY - totalH / 2;
  const x = rightX + (rightW - uiMetrics.optionWidth) / 2;
  const y = startY + i * (h + spacing);
  const w = uiMetrics.optionWidth;
  return { x, y, w, h };
}

// Grid layout for right-side options (multi-column)
function getRightOptionGridRect(i, nOptions, rightX, rightW, cols = 2) {
  const h = uiMetrics.optionHeight;
  const spacing = uiMetrics.spacing;
  const rows = Math.ceil(nOptions / cols);
  const totalH = rows * h + (rows - 1) * spacing;
  const startY = uiMetrics.centerY - totalH / 2;
  const gap = 12 * uiMetrics.scale;
  const colW = (rightW - gap * (cols + 1)) / cols;
  const col = i % cols;
  const row = Math.floor(i / cols);
  const x = rightX + gap + col * (colW + gap);
  const y = startY + row * (h + spacing);
  const w = colW;
  return { x, y, w, h };
}

// 初始化每題的互動狀態（拖曳、多選等）
function initQuestionStateIfNeeded() {
  if (perQuestionInitialized === currentQuestionIndex) return;
  perQuestionInitialized = currentQuestionIndex;

  draggableItems = [];
  dragTargets = [];
  draggingIndex = -1;
  selectedOptionsMulti = [];
  // clear temporary UI state from previous question
  optionScales = [];
  optionHidden = [];
  window._submitBtnRect = null;
  selectedOption = null;
  tempNotice = { text: '', until: 0 };

  let q = questions[currentQuestionIndex];
  if (!q) return;
  // 預設題型為單選
  if (!q.type) q.type = 'mcq';

  if (q.type === 'drag') {
    // 建立目標區塊（左側），會在 drawQuestion 計算位置並填入 rect
    // 建立可拖曳項目（右側），初始化原始位置，稍後在 drawQuestion 會依右側區域放置
    for (let i = 0; i < q.draggables.length; i++) {
      draggableItems.push({ label: q.draggables[i], x: 0, y: 0, w: uiMetrics.optionWidth, h: uiMetrics.optionHeight, originalX: 0, originalY: 0, assignedTo: -1 });
    }
  }
}

function toggleMultiOption(index) {
  const idx = selectedOptionsMulti.indexOf(index);
  if (idx >= 0) selectedOptionsMulti.splice(idx, 1);
  else selectedOptionsMulti.push(index);
}

function evaluateMulti() {
  let q = questions[currentQuestionIndex];
  const chosen = selectedOptionsMulti.map(i => q.options[i]);
  const correct = Array.isArray(q.correct) ? q.correct : [q.correct];
  // 需至少選取兩個選項
  if (chosen.length < 2) {
    tempNotice.text = '請至少選擇兩個選項';
    tempNotice.until = frameCount + 90;
    scormState.history.push({ qIndex: currentQuestionIndex, question: q.question, event: 'not_enough_selected', timestamp: new Date().toISOString() });
    saveScormState();
    return;
  }

  // 簡單相等比較（順序不重要）
  const allCorrect = correct.length === chosen.length && correct.every(c => chosen.indexOf(c) >= 0);

  scormState.history.push({ qIndex: currentQuestionIndex, question: q.question, choice: chosen, correct: allCorrect, timestamp: new Date().toISOString(), event: 'answer' });
  saveScormState();

  if (allCorrect) { score++; unitCorrectCount++; createParticles('correct'); } else { createParticles('incorrect'); }
  feedbackTimer = frameCount + 60 * 2;
  quizState = 'feedback';
  timerActive = false;
}

function evaluateDrag() {
  let q = questions[currentQuestionIndex];
  let correctCount = 0;
  for (let i = 0; i < draggableItems.length; i++) {
    const item = draggableItems[i];
    if (item.assignedTo >= 0) {
      const targetLabel = q.targets[item.assignedTo];
      const expected = q.answerMap && q.answerMap[item.label] ? q.answerMap[item.label] : null;
      if (expected && expected === targetLabel) correctCount++;
    }
  }
  const allCorrect = (correctCount === draggableItems.length);

  scormState.history.push({ qIndex: currentQuestionIndex, question: q.question, matched: correctCount, total: draggableItems.length, correct: allCorrect, timestamp: new Date().toISOString(), event: 'answer' });
  saveScormState();

  if (allCorrect) { score++; unitCorrectCount++; createParticles('correct'); } else { createParticles('incorrect'); }
  feedbackTimer = frameCount + 60 * 2;
  quizState = 'feedback';
  timerActive = false;
} 

// === 視窗尺寸改變時調整 ===
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  updateUIMetrics();
  for (let b of bgBlobs) {
    b.x = constrain(b.x, 0, width);
    b.y = constrain(b.y, 0, height);
  }
}

// --- 初始化 ---
function setup() {
  createCanvas(windowWidth, windowHeight);
  textAlign(CENTER, CENTER);
  updateUIMetrics();

  if (window.SCORM && typeof window.SCORM.init === 'function') {
    try {
      window.SCORM.init();
      loadScormState();
    } catch (e) {
      console.warn('SCORM init error', e);
    }
  }

  scormState.attempts = (scormState.attempts || 0) + 1;
  saveScormState();

  // 背景浮動裝飾
  for (let i = 0; i < 6; i++) {
    bgBlobs.push({
      x: random(width),
      y: random(height),
      r: random(40, 120),
      vx: random(-0.3, 0.3),
      vy: random(-0.2, 0.2),
      hue: random(200, 320)
    });
  }

  // 初始化背景粒子
  initBackgroundParticles();
}

// --- SCORM suspend_data 載入 / 儲存 ---
function loadScormState() {
  if (!window.SCORM || typeof window.SCORM.getValue !== 'function') return;
  try {
    let data = window.SCORM.getValue('cmi.suspend_data');
    if (data) {
      scormState = JSON.parse(data);
      console.log('已載入 SCORM 狀態:', scormState);
    }
  } catch (e) {
    console.warn('載入 SCORM 狀態失敗', e);
  }
}

function saveScormState() {
  if (!window.SCORM || typeof window.SCORM.setValue !== 'function') return;
  try {
    window.SCORM.setValue('cmi.suspend_data', JSON.stringify(scormState));
  } catch (e) {
    console.warn('儲存 SCORM 狀態失敗', e);
  }
}

// --- 主繪圖迴圈 ---
function draw() {
  drawBackgroundGradient();
  drawBackgroundBlobs();

  // 當煙火啟動時，將背景變為黑色以突顯煙火
  if (fireworksActive) {
    push();
    noStroke();
    fill(0);
    rect(0, 0, width, height);
    pop();
  }

  if (quizState === 'menu') {
    drawMenu();
  } else if (quizState === 'question') {
    drawQuestion();
  } else if (quizState === 'feedback') {
    drawFeedback();
  } else if (quizState === 'result') {
    drawResult();
  }

  drawParticles();
  updateAndDrawFireworks();
}

// === 新增：首頁選單畫面 ===
function drawMenu() {
  updateUIMetrics();

  fill(50);
  textSize(uiMetrics.titleSize * 1.5);
  text('生態、天文和數學基本測驗', width / 2, height / 2 - 150 * uiMetrics.scale);

  textSize(14 * uiMetrics.scale);
  fill(150);
  text('請選擇一個單元開始測驗', width / 2, height / 2 - 100 * uiMetrics.scale);

  // 繪製三個單元卡片
  const cardWidth = Math.min(280 * uiMetrics.scale, width * 0.25);
  const cardHeight = 180 * uiMetrics.scale;
  const cardSpacing = 30 * uiMetrics.scale;
  const startX = width / 2 - (cardWidth * 3 + cardSpacing * 2) / 2;

  const unitKeys = ['unit1', 'unit2', 'unit3'];
  unitKeys.forEach((unitKey, idx) => {
    drawUnitCard(startX + idx * (cardWidth + cardSpacing), height / 2 - 20 * uiMetrics.scale, cardWidth, cardHeight, unitKey);
  });
}

function drawUnitCard(x, y, w, h, unitKey) {
  const unit = units[unitKey];
  const isHover = mouseX > x && mouseX < x + w && mouseY > y && mouseY < y + h;

  push();
  if (isHover) {
    fill(...unit.color, 200);
    cursor(HAND);
  } else {
    fill(...unit.color, 150);
    cursor(ARROW);
  }
  stroke(50);
  strokeWeight(2);
  rect(x, y, w, h, 10);

  fill(255);
  textSize(14 * uiMetrics.scale);
  textAlign(CENTER, TOP);
  text(unit.name, x + w / 2, y + 15 * uiMetrics.scale);

  textSize(11 * uiMetrics.scale);
  fill(200);
  text(unit.description, x + 10 * uiMetrics.scale, y + 50 * uiMetrics.scale, w - 20 * uiMetrics.scale, h - 60 * uiMetrics.scale);

  textSize(12 * uiMetrics.scale);
  fill(100, 255, 100);
  text(`${unit.questions.length} 道題目`, x + w / 2, y + h - 20 * uiMetrics.scale);

  pop();

  // 儲存點擊區域供 mousePressed 使用
  if (!window.unitCardRects) window.unitCardRects = {};
  window.unitCardRects[unitKey] = { x, y, w, h };
}

// --- 提示相關函式 ===
function drawHintButton() {
  const wBtn = 120 * (uiMetrics.scale || 1);
  const hBtn = 36 * (uiMetrics.scale || 1);
  const x = width - (uiMetrics && uiMetrics.margin ? uiMetrics.margin : 20) - wBtn;
  const y = height - (uiMetrics && uiMetrics.margin ? uiMetrics.margin : 20) - hBtn;
  push();
  noStroke();
  fill(30, 120, 255);
  rect(x, y, wBtn, hBtn, 8);
  fill(255);
  textSize(14 * (uiMetrics.scale || 1));
  textAlign(CENTER, CENTER);
  text(`提示 (H)`, x + wBtn / 2, y + hBtn / 2 - 6 * (uiMetrics.scale || 1));
  textSize(12 * (uiMetrics.scale || 1));
  let hintStatus = (lastHintIndexUsed === currentQuestionIndex) ? '已用' : '可用';
  text(hintStatus, x + wBtn / 2, y + hBtn / 2 + 10 * (uiMetrics.scale || 1));
  if (frameCount % 60 < 30) {
    fill(255, 255, 255, 25);
    rect(x + (frameCount % 60) * (wBtn / 60), y, wBtn * 0.15, hBtn, 8);
  }
  pop();
  hintButtonRect = { x, y, w: wBtn, h: hBtn };
}

function createHintParticles(sx, sy, tx, ty, col) {
  for (let i = 0; i < 12; i++) {
    let p = new Particle(sx, sy, col, 'rect');
    let dir = createVector(tx - sx + random(-30,30), ty - sy + random(-30,30)).normalize().mult(random(3,7));
    p.vel = dir;
    p.acc = createVector(0, 0.02);
    p.lifespan = random(40, 100);
    p.size = random(6, 14);
    particles.push(p);
  }
}

function drawGlowHint(q) {
  if (!q) return;
  // for mcq/multi use right-side grid rect; for legacy single-column fallback to getOptionRect
  if (q.options && q.options.length > 0) {
    let idx = q.options.indexOf(q.correct);
    if (idx < 0) return;
    // prefer grid rect with 1 column for mcq (aligns with right-side layout)
    let r = getRightOptionGridRect(idx, q.options.length, (function(){ const m=uiMetrics.margin; const cw=(width-m*3)/2; return m*2+cw; })(), (function(){ const m=uiMetrics.margin; const cw=(width-m*3)/2; return cw; })(), 1);
    push();
    noFill();
    let pulse = 8 + 4 * sin(frameCount * 0.2);
    stroke(60, 200, 120, 150);
    strokeWeight(3);
    rect(r.x - 6, r.y - 6, r.w + 12, r.h + 12, 14);
    stroke(60, 255, 180, 80);
    strokeWeight(1.5);
    rect(r.x - pulse/2, r.y - pulse/2, r.w + pulse, r.h + pulse, 12);
    pop();
    return;
  }
  push();
  noFill();
  let pulse = 8 + 4 * sin(frameCount * 0.2);
  stroke(60, 200, 120, 150);
  strokeWeight(3);
  rect(r.x - 6, r.y - 6, r.w + 12, r.h + 12, 14);
  stroke(60, 255, 180, 80);
  strokeWeight(1.5);
  rect(r.x - pulse/2, r.y - pulse/2, r.w + pulse, r.h + pulse, 12);
  pop();
}

function showHint() {
  if (hintActive || lastHintIndexUsed === currentQuestionIndex || quizState !== 'question') return;
  lastHintIndexUsed = currentQuestionIndex;
  hintActive = true;
  hintTimer = frameCount + hintDurationFrames;
  const types = ['eliminate', 'revealLetters', 'glow'];
  hintType = random(types);

  let q = questions[currentQuestionIndex];
  if (!q) return;

  if (!q.options || q.options.length === 0) return;
  optionHidden = new Array(q.options.length).fill(false);

  if (hintType === 'eliminate') {
    let wrongIdx = [];
    for (let i = 0; i < q.options.length; i++) if (q.options[i] !== q.correct) wrongIdx.push(i);
    if (wrongIdx.length > 0) {
      let removeIdx = random(wrongIdx);
      optionHidden[removeIdx] = true;
      if (hintButtonRect) {
        let r = getOptionRect(removeIdx, q.options.length);
        createHintParticles(hintButtonRect.x + hintButtonRect.w/2, hintButtonRect.y + hintButtonRect.h/2, r.x + r.w/2, r.y + r.h/2, color(200,50,50));
      }
    }
  } else if (hintType === 'revealLetters') {
    revealProgress = 0;
    let idx = q.options.indexOf(q.correct);
    if (idx >= 0 && hintButtonRect) {
      let r = getOptionRect(idx, q.options.length);
      createHintParticles(hintButtonRect.x + hintButtonRect.w/2, hintButtonRect.y + hintButtonRect.h/2, r.x + r.w/2, r.y + r.h/2, color(255,220,80));
    }
  } else if (hintType === 'glow') {
    let idx = q.options.indexOf(q.correct);
    if (idx >= 0 && hintButtonRect) {
      let r = getOptionRect(idx, q.options.length);
      for (let i = 0; i < 20; i++) {
        createHintParticles(hintButtonRect.x + hintButtonRect.w/2, hintButtonRect.y + hintButtonRect.h/2, r.x + r.w/2 + random(-10,10), r.y + r.h/2 + random(-10,10), color(100,255,200));
      }
    }
  }

  scormState.history.push({
    qIndex: currentQuestionIndex,
    question: q.question,
    event: 'hint',
    hintType,
    timestamp: new Date().toISOString()
  });
  saveScormState();
}

// --- 測驗畫面邏輯 ---
function drawQuestion() {
  if (currentQuestionIndex >= questions.length) {
    quizState = 'result';
    return;
  }
  let q = questions[currentQuestionIndex];

  updateUIMetrics();
  drawProgressAndTimer();
  initQuestionStateIfNeeded();

  // 左右欄位設定：題目左側、答案右側
  const margin = uiMetrics.margin;
  const colW = (width - margin * 3) / 2;
  const leftX = margin;
  const leftW = colW;
  const rightX = margin * 2 + colW;
  const rightW = colW;

  // 題目區（左） — 改為較小漂亮的卡片
  const cardH = min(260 * uiMetrics.scale, height - margin * 2 - 80);
  const cardY = margin + (height - margin * 2 - cardH) / 2;
  const unitCol = (currentUnit && units[currentUnit] && units[currentUnit].color) ? units[currentUnit].color : [200,220,255];
  const cardFill = color(unitCol[0], unitCol[1], unitCol[2], 230);
  push();
  noStroke();
  fill(cardFill);
  rect(leftX, cardY, leftW, cardH, 14);
  pop();

  push();
  fill(10);
  textStyle(BOLD);
  textSize(min(uiMetrics.titleSize * 1.02, 26));
  textAlign(LEFT, TOP);
  text(q.question, leftX + 20, cardY + 18, leftW - 40, cardH - 36);
  textStyle(NORMAL);
  pop();

  // 答案區（右）背景
  push();
  noStroke();
  fill(255, 255, 255, 14);
  rect(rightX, margin, rightW, height - margin * 2, 12);
  pop();

  drawHintButton();

  // 根據題型顯示不同互動方式（乾淨、單一邏輯）
  if (q.type === 'multi') {
    const n = (q.options && q.options.length) ? q.options.length : 0;
    const cols = 2;
    for (let i = 0; i < n; i++) {
      const r = getRightOptionGridRect(i, n, rightX, rightW, cols);
      const isSelected = selectedOptionsMulti.indexOf(i) >= 0;
      fill(isSelected ? color(200, 245, 200) : 255);
      stroke(80);
      rect(r.x, r.y, r.w, r.h, 8);
      fill(30);
      textAlign(LEFT, CENTER);
      textSize(max(12, uiMetrics.optionTextSize - 2));
      text((isSelected ? '☑ ' : '☐ ') + q.options[i], r.x + 12, r.y + r.h / 2);
    }

    // submit button below the grid
    const rows = Math.ceil(n / cols);
    const optTop = uiMetrics.centerY - (rows * uiMetrics.optionHeight + (rows - 1) * uiMetrics.spacing) / 2;
    const btnW = 140 * uiMetrics.scale;
    const btnH = 42 * uiMetrics.scale;
    const btnX = rightX + rightW / 2 - btnW / 2;
    const btnY = optTop + rows * (uiMetrics.optionHeight + uiMetrics.spacing) + 20 * uiMetrics.scale;
    push(); fill(30,140,200); rect(btnX, btnY, btnW, btnH, 8); fill(255); textAlign(CENTER,CENTER); text('提交答案', btnX + btnW/2, btnY + btnH/2); pop();
    window._submitBtnRect = { x: btnX, y: btnY, w: btnW, h: btnH };
    if (tempNotice.until > frameCount) { push(); fill(220,60,60); textSize(12*uiMetrics.scale); textAlign(CENTER,CENTER); text(tempNotice.text, rightX + rightW/2, btnY - 18*uiMetrics.scale); pop(); }

  } else if (q.type === 'drag') {
    // draw targets on left
    const targets = q.targets || [];
    const tCount = targets.length;
    const th = uiMetrics.optionHeight;
    const tTotalH = tCount * th + (tCount - 1) * uiMetrics.spacing;
    const tStartY = margin + 40 + (height - margin * 2 - 80 - tTotalH) / 2;
    dragTargets = [];
    for (let i = 0; i < tCount; i++) {
      const tx = leftX + 20;
      const ty = tStartY + i * (th + uiMetrics.spacing);
      const tw = leftW - 40;
      dragTargets.push({ x: tx, y: ty, w: tw, h: th, label: targets[i] });
      push(); noFill(); stroke(200); rect(tx, ty, tw, th, 8); fill(20); textAlign(LEFT,CENTER); textSize(max(12, uiMetrics.optionTextSize)); text(targets[i], tx + 12, ty + th/2); pop();
    }

    // draw draggable items on right
    for (let i = 0; i < draggableItems.length; i++) {
      const item = draggableItems[i];
      if (item.originalX === 0 && item.originalY === 0) {
        const rx = rightX + 20;
        const ry = margin + 40 + i * (uiMetrics.optionHeight + uiMetrics.spacing);
        const rw = rightW - 40;
        item.x = rx; item.y = ry; item.originalX = rx; item.originalY = ry; item.w = rw; item.h = uiMetrics.optionHeight;
      }
      push(); fill(255); stroke(80); rect(item.x, item.y, item.w, item.h, 8); fill(40); textAlign(CENTER,CENTER); textSize(uiMetrics.optionTextSize); text(item.label, item.x + item.w/2, item.y + item.h/2); pop();
    }

    // submit button under draggables
    const btnW2 = 140 * uiMetrics.scale;
    const btnH2 = 42 * uiMetrics.scale;
    const btnX2 = rightX + rightW / 2 - btnW2 / 2;
    const btnY2 = margin + 40 + draggableItems.length * (uiMetrics.optionHeight + uiMetrics.spacing) + 20 * uiMetrics.scale;
    push(); fill(30,140,200); rect(btnX2, btnY2, btnW2, btnH2, 8); fill(255); textAlign(CENTER,CENTER); text('提交答案', btnX2 + btnW2/2, btnY2 + btnH2/2); pop();
    window._submitBtnRect = { x: btnX2, y: btnY2, w: btnW2, h: btnH2 };

  } else {
    // mcq single-column on right
    const n = (q.options && q.options.length) ? q.options.length : 0;
    for (let i = 0; i < n; i++) {
      const r = getRightOptionRect(i, n, rightX, rightW);
      const isHover = mouseX > r.x && mouseX < r.x + r.w && mouseY > r.y && mouseY < r.y + r.h;
      optionScales[i] = lerp(optionScales[i] || 1, isHover ? 1.03 : 1.0, 0.2);
      push(); translate(r.x + r.w / 2, r.y + r.h / 2); scale(optionScales[i]); translate(-(r.x + r.w / 2), -(r.y + r.h / 2)); fill(255); stroke(80); rect(r.x, r.y, r.w, r.h, 8); fill(40); textAlign(CENTER,CENTER); textSize(uiMetrics.optionTextSize); text(q.options[i], r.x + r.w/2, r.y + r.h/2); pop();
    }
  }

  // hint handling same as before
  if (hintActive) {
    if (hintType === 'glow') drawGlowHint(q);
    if (hintType === 'revealLetters') {
      revealProgress = min(1, revealProgress + 0.02 * (60 / (frameRate() || 60)));
      if (revealProgress >= 1) hintTimer = frameCount + 30;
    }
  }

  if (hintActive && hintTimer > 0 && frameCount > hintTimer) {
    hintActive = false;
    hintType = '';
    revealProgress = 0;
  }

  if (timerActive && frameCount > questionEndFrame) {
    // timeout handling: move to feedback as incorrect
    scormState.history.push({ qIndex: currentQuestionIndex, question: q.question, choice: null, correct: false, timeTaken: questionTimeSeconds, timestamp: new Date().toISOString(), event: 'timeout' });
    saveScormState();
    createParticles('incorrect');
    feedbackTimer = frameCount + 60 * 2;
    quizState = 'feedback';
    timerActive = false;
  }
}

function selectOptionByIndex(i) {
  if (quizState !== 'question' || selectedOption !== null) return;

  let q = questions[currentQuestionIndex];
  selectedOption = q.options[i];
  let isCorrect = (selectedOption === q.correct);

  scormState.history.push({
    qIndex: currentQuestionIndex,
    question: q.question,
    choice: selectedOption,
    correct: isCorrect,
    timeTaken: questionTimeSeconds - max(0, (questionEndFrame - frameCount) / 60),
    timestamp: new Date().toISOString(),
    event: 'answer'
  });
  saveScormState();

  if (isCorrect) {
    score++;
    unitCorrectCount++;
    createParticles('correct');
  } else {
    createParticles('incorrect');
  }

  feedbackTimer = frameCount + 60 * 2;
  quizState = 'feedback';
  timerActive = false;
}

// --- 滑鼠點擊事件 ---
function mousePressed() {
  if (quizState === 'menu') {
    // 檢查單元卡片點擊
    const unitKeys = ['unit1', 'unit2', 'unit3'];
    unitKeys.forEach(unitKey => {
      const rect = window.unitCardRects[unitKey];
      if (rect && mouseX > rect.x && mouseX < rect.x + rect.w && mouseY > rect.y && mouseY < rect.y + rect.h) {
        startUnit(unitKey);
      }
    });
    return;
  }

  if (quizState !== 'question') return;

  if (hintButtonRect) {
    const hb = hintButtonRect;
    if (mouseX > hb.x && mouseX < hb.x + hb.w && mouseY > hb.y && mouseY < hb.y + hb.h) {
      showHint();
      return;
    }
  }

  let q = questions[currentQuestionIndex];
  const margin = uiMetrics.margin;
  const colW = (width - margin * 3) / 2;
  const rightX = margin * 2 + colW;
  const rightW = colW;

  if (q.type === 'multi') {
    // options clickable
    const n = q.options.length;
    for (let i = 0; i < n; i++) {
      const r = getRightOptionGridRect(i, n, rightX, rightW, 2);
      if (mouseX > r.x && mouseX < r.x + r.w && mouseY > r.y && mouseY < r.y + r.h) {
        toggleMultiOption(i);
        return;
      }
    }
    // submit button
    if (window._submitBtnRect) {
      const s = window._submitBtnRect;
      if (mouseX > s.x && mouseX < s.x + s.w && mouseY > s.y && mouseY < s.y + s.h) {
        evaluateMulti();
        return;
      }
    }
  } else if (q.type === 'drag') {
    // check if clicked on a draggable item (from top to bottom)
    for (let i = draggableItems.length - 1; i >= 0; i--) {
      const it = draggableItems[i];
      if (mouseX > it.x && mouseX < it.x + it.w && mouseY > it.y && mouseY < it.y + it.h) {
        draggingIndex = i;
        it.offsetX = mouseX - it.x;
        it.offsetY = mouseY - it.y;
        return;
      }
    }
    // submit button
    if (window._submitBtnRect) {
      const s2 = window._submitBtnRect;
      if (mouseX > s2.x && mouseX < s2.x + s2.w && mouseY > s2.y && mouseY < s2.y + s2.h) {
        evaluateDrag();
        return;
      }
    }
  } else {
    // mcq default: detect option click on right
    const n = q.options.length;
    for (let i = 0; i < n; i++) {
      const r = getRightOptionGridRect(i, n, rightX, rightW, 1);
      if (mouseX > r.x && mouseX < r.x + r.w && mouseY > r.y && mouseY < r.y + r.h) {
        selectOptionByIndex(i);
        return;
      }
    }
  }
}

function mouseDragged() {
  if (quizState !== 'question') return;
  if (draggingIndex >= 0) {
    const it = draggableItems[draggingIndex];
    it.x = mouseX - (it.offsetX || it.w / 2);
    it.y = mouseY - (it.offsetY || it.h / 2);
  }
}

function mouseReleased() {
  if (quizState !== 'question') return;
  if (draggingIndex >= 0) {
    const it = draggableItems[draggingIndex];
    // check drop on any target
    let dropped = false;
    for (let t = 0; t < dragTargets.length; t++) {
      const tr = dragTargets[t];
      if (it.x + it.w / 2 > tr.x && it.x + it.w / 2 < tr.x + tr.w && it.y + it.h / 2 > tr.y && it.y + it.h / 2 < tr.y + tr.h) {
        // assign
        it.assignedTo = t;
        // snap to target center
        it.x = tr.x + (tr.w - it.w) / 2;
        it.y = tr.y;
        dropped = true;
        break;
      }
    }
    if (!dropped) {
      // return to original
      it.x = it.originalX;
      it.y = it.originalY;
      it.assignedTo = -1;
    }
    draggingIndex = -1;
  }
}

// 鍵盤支援：1/2/3 選答案、H 提示、Enter 跳過或下一題、ESC 回到選單
function keyPressed() {
  if (key === 'Escape' || key === 'Esc') {
    goBackToMenu();
    return;
  }

  if (quizState === 'menu') return;

  if (key === '1') selectOptionByIndex(0);
  if (key === '2') selectOptionByIndex(1);
  if (key === '3') selectOptionByIndex(2);
  if (key === 'H' || key === 'h') {
    showHint();
    return;
  }
  if (keyCode === ENTER || keyCode === RETURN) {
    if (quizState === 'feedback') {
      currentQuestionIndex++;
      selectedOption = null;
      quizState = 'question';
      questionEndFrame = frameCount + questionTimeSeconds * 60;
      timerActive = true;
    } else if (quizState === 'question') {
      let q = questions[currentQuestionIndex];
      scormState.history.push({
        qIndex: currentQuestionIndex,
        question: q.question,
        choice: null,
        correct: false,
        timeTaken: questionTimeSeconds,
        timestamp: new Date().toISOString(),
        event: 'skip'
      });
      saveScormState();

      createParticles('incorrect');
      feedbackTimer = frameCount + 60 * 2;
      quizState = 'feedback';
      timerActive = false;
    }
  }
}

// --- 回饋畫面邏輯 ---
function drawFeedback() {
  let q = questions[currentQuestionIndex];
  let isCorrect = false;
  if (q.type === 'multi') {
    const chosen = selectedOptionsMulti.map(i => q.options[i]);
    const correctArr = Array.isArray(q.correct) ? q.correct : [q.correct];
    isCorrect = correctArr.length === chosen.length && correctArr.every(c => chosen.indexOf(c) >= 0);
  } else if (q.type === 'drag') {
    // check draggable items using answerMap
    let correctCount = 0;
    for (let it of draggableItems) {
      if (it.assignedTo >= 0) {
        const targetLabel = q.targets[it.assignedTo];
        const expected = q.answerMap && q.answerMap[it.label] ? q.answerMap[it.label] : null;
        if (expected && expected === targetLabel) correctCount++;
      }
    }
    isCorrect = (correctCount === draggableItems.length);
  } else {
    isCorrect = (selectedOption === q.correct);
  }

  updateUIMetrics();

  if (isCorrect) {
    fill(50, 200, 50);
    textSize(uiMetrics.titleSize);
    text(correctFeedback, width / 2, height / 2 - 70 * uiMetrics.scale);
  } else {
    fill(200, 50, 50);
    textSize(uiMetrics.titleSize * 0.9);
    // format correct answer text and ensure it wraps and is centered
    let correctText = '';
    if (q) {
      if (q.type === 'multi' && Array.isArray(q.correct)) {
        correctText = ' 正確答案: ' + q.correct.join('、');
      } else if (q.type === 'drag') {
        correctText = ' 正確配對請參考目標提示。';
      } else {
        correctText = q.correct ? (' 正確答案: ' + q.correct) : '';
      }
    }
    textAlign(CENTER, CENTER);
    const wrapW = Math.min(width * 0.8, 800);
    text(incorrectFeedback + correctText, width / 2, height / 2 - 70 * uiMetrics.scale, wrapW, 200);
  }

  if (q) {
    if (q.type === 'mcq' || q.type === 'multi') {
      let n = q.options.length;
      for (let i = 0; i < n; i++) {
        // find right-side rect
        const margin = uiMetrics.margin;
        const colW = (width - margin * 3) / 2;
        const rightX = margin * 2 + colW;
        const rightW = colW;
        let r = getRightOptionRect(i, n, rightX, rightW);
        noFill();
        strokeWeight(3);
        const optLabel = q.options[i];
        if (Array.isArray(q.correct) ? q.correct.indexOf(optLabel) >= 0 : optLabel === q.correct) {
          stroke(50, 200, 50, 180);
        } else if (selectedOption === optLabel || selectedOptionsMulti.indexOf(i) >= 0) {
          stroke(200, 50, 50, 180);
        } else {
          stroke(50, 50, 50, 50);
        }
        rect(r.x, r.y, r.w, r.h, 10);
      }
    } else if (q.type === 'drag') {
      // highlight targets and draggable items
      for (let t = 0; t < dragTargets.length; t++) {
        const tr = dragTargets[t];
        noFill();
        strokeWeight(3);
        // find which item assigned
        const assigned = draggableItems.find(it => it.assignedTo === t);
        if (assigned) {
          const expected = q.answerMap && q.answerMap[assigned.label] ? q.answerMap[assigned.label] : null;
          if (expected && expected === tr.label) stroke(50, 200, 50, 180);
          else stroke(200, 50, 50, 180);
        } else {
          stroke(50, 50, 50, 50);
        }
        rect(tr.x, tr.y, tr.w, tr.h, 10);
      }
    }
  }

  drawParticles();

  if (frameCount > feedbackTimer) {
    currentQuestionIndex++;
    selectedOption = null;
    quizState = 'question';
    questionEndFrame = frameCount + questionTimeSeconds * 60;
    timerActive = true;
  }
}

// --- 結果畫面邏輯 ---
function drawResult() {
  updateUIMetrics();
  fill(50);
  textSize(uiMetrics.titleSize * 1.2);
  text(`${units[currentUnit].name} - 測驗完成！`, width / 2, height / 2 - 100 * uiMetrics.scale);

  textSize(uiMetrics.titleSize);
  let percentage = round((score / questions.length) * 100);
  text(`得分：${score} / ${questions.length} (${percentage}%)`, width / 2, height / 2 - 20 * uiMetrics.scale);

  // 若本單元答對題數達標，啟動煙火慶祝
  if (unitCorrectCount >= 3 && !fireworksActive) {
    fireworksActive = true;
    fireworksParticles = [];
    fireworksLastSpawn = frameCount - 30;
    // 預先產生幾個 burst
    for (let i = 0; i < 3; i++) spawnFireworkBurst(random(width * 0.2, width * 0.8), random(height * 0.2, height * 0.45), random(0,360));
  }

  // 顯示加強鼓勵文字
  if (fireworksActive) {
    textSize(18 * uiMetrics.scale);
    fill(220, 80, 70);
    text(`太棒了！你在本單元答對 ${unitCorrectCount} 題，繼續保持！`, width / 2, height / 2 + 10 * uiMetrics.scale);
  }

  if (!scormReported && window.SCORM && typeof window.SCORM.setValue === 'function') {
    try {
      window.SCORM.setValue('cmi.score.raw', score);
      window.SCORM.setValue('cmi.score.max', questions.length);
      window.SCORM.setValue('cmi.completion_status', 'completed');
      window.SCORM.setValue('cmi.success_status', percentage >= 60 ? 'passed' : 'failed');
      window.SCORM.finish();
      scormReported = true;
    } catch (e) {
      console.warn('SCORM 上報失敗', e);
    }
  }

  textSize(14 * uiMetrics.scale);
  text("按 R 重新開始 | 按 ESC 回到選單", width / 2, height / 2 + 60 * uiMetrics.scale);

  if (key === 'R' || key === 'r') {
    resetQuiz();
  }
}

// === 新增：單元管理函式 ===
function startUnit(unitKey) {
  currentUnit = unitKey;
  const unit = units[unitKey];
  questions = unit.questions.slice(); // 複製題目陣列
  
  // 隨機化題目順序與選項順序
  shuffleArray(questions);
  for (let q of questions) {
    if (q.options && Array.isArray(q.options)) q.options = shuffleArray(q.options.slice());
    // 若為拖曳題，可隨機化 draggable 排列
    if (q.type === 'drag' && q.draggables && Array.isArray(q.draggables)) {
      q.draggables = shuffleArray(q.draggables.slice());
    }
  }

  currentQuestionIndex = 0;
  score = 0;
  unitCorrectCount = 0;
  fireworksActive = false;
  fireworksParticles = [];
  selectedOption = null;
  scormReported = false;
  lastHintIndexUsed = -1;
  hintUsed = 0;

  quizState = 'question';
  questionEndFrame = frameCount + questionTimeSeconds * 60;
  timerActive = true;
}

function goBackToMenu() {
  quizState = 'menu';
  currentUnit = null;
  currentQuestionIndex = 0;
  score = 0;
  selectedOption = null;
  fireworksActive = false;
  fireworksParticles = [];
  scormReported = false;
  lastHintIndexUsed = -1;
  questions = [];
}

function resetQuiz() {
  if (currentUnit) {
    startUnit(currentUnit);
  } else {
    goBackToMenu();
  }
}

// --- 特效函式 ---
function drawBackgroundGradient() {
  // 柔和的層次漸層，色調會根據當前單元稍作變化
  noStroke();
  let baseHue = 220; // 預設藍紫
  if (currentUnit && units[currentUnit] && units[currentUnit].color) {
    // 從 unit.color 取平均作為基底色調的參考
    const c = units[currentUnit].color;
    baseHue = (red(color(c[0], c[1], c[2])) + green(color(c[0], c[1], c[2])) + blue(color(c[0], c[1], c[2]))) % 360;
  }
  colorMode(HSB);
  for (let y = 0; y < height; y++) {
    let t = map(y, 0, height, 0, 1);
    let h = (baseHue + map(t, 0, 1, -30, 30) + sin(frameCount * 0.002 + t) * 8) % 360;
    let s = lerp(20, 40, t);
    let b = lerp(95, 85, t) + cos(frameCount * 0.003 + t) * 2;
    stroke(h, s, b, 100);
    line(0, y, width, y);
  }
  colorMode(RGB);
}

function drawBackgroundBlobs() {
  // 使用加法混色創造柔和發光的 blob
  blendMode(ADD);
  colorMode(HSB);
  noStroke();
  for (let b of bgBlobs) {
    b.x += b.vx;
    b.y += b.vy;
    if (b.x - b.r < -100) b.x = width + 100;
    if (b.x + b.r > width + 100) b.x = -100;
    if (b.y - b.r < -100) b.y = height + 100;
    if (b.y + b.r > height + 100) b.y = -100;
    // draw a subtle stationary glow (no pulsing large circles)
    let hue = b.hue % 360;
    for (let k = 0; k < 2; k++) {
      let alpha = map(k, 0, 1, 12, 6);
      fill(hue + k * 8, 40, 90, alpha);
      ellipse(b.x + k * 6 - 3, b.y + k * 3 - 2, b.r * 1.2 * (1 - k * 0.15), b.r * 0.6 * (1 - k * 0.15));
    }
  }

  // 背景漂浮粒子（微小點）
  drawBackgroundParticles();

  blendMode(BLEND);
  colorMode(RGB);
}

// === 新增：背景漂浮粒子 ===
let backgroundParticles = [];

function initBackgroundParticles() {
  // create many small moving shapes (circles, squares, triangles)
  backgroundParticles = [];
  const palette = [
    color(255, 175, 190), color(200, 230, 255), color(220, 255, 200), color(255, 240, 200), color(230,200,255), color(200,255,245)
  ];
  const count = max(120, floor((width * height) / 8000));
  for (let i = 0; i < count; i++) {
    backgroundParticles.push({
      x: random(width),
      y: random(height),
      vx: random(-1.2, 1.2),
      vy: random(-1.0, 1.0),
      size: random(4, 14) * uiMetrics.scale,
      opacity: random(80, 220),
      col: random(palette),
      kind: random(['circle', 'square', 'triangle']),
      spin: random(-0.05, 0.05),
    });
  }
}

function drawBackgroundParticles() {
  // many small colorful shapes
  noStroke();
  for (let p of backgroundParticles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vx += random(-0.02, 0.02);
    p.vy += random(-0.02, 0.02);
    // wrap around edges
    if (p.x < -20) p.x = width + 20;
    if (p.x > width + 20) p.x = -20;
    if (p.y < -20) p.y = height + 20;
    if (p.y > height + 20) p.y = -20;

    push();
    translate(p.x, p.y);
    rotate(frameCount * p.spin);
    fill(red(p.col), green(p.col), blue(p.col), p.opacity * 0.9);
    if (p.kind === 'circle') {
      circle(0, 0, p.size);
    } else if (p.kind === 'square') {
      rectMode(CENTER);
      rect(0, 0, p.size, p.size, p.size * 0.15);
    } else { // triangle
      beginShape();
      const s = p.size * 0.6;
      vertex(0, -s);
      vertex(s * 0.86, s * 0.5);
      vertex(-s * 0.86, s * 0.5);
      endShape(CLOSE);
    }
    pop();
  }
  colorMode(RGB);
}

// --- 進度與計時器繪製 ---
function drawProgressAndTimer() {
  const margin = uiMetrics.margin;
  const barW = width - margin * 2;
  const x = margin;
  const y = margin;
  noStroke();
  fill(255, 255, 255, 80);
  rect(x, y, barW, uiMetrics.progressBarHeight, 6);
  let pct = (currentQuestionIndex) / max(questions.length, 1);
  fill(50, 150, 255);
  rect(x, y, barW * pct, uiMetrics.progressBarHeight, 6);

  fill(255);
  textSize(Math.max(10, 12 * uiMetrics.scale));
  textAlign(LEFT, CENTER);
  text(`題目 ${min(currentQuestionIndex+1, questions.length)} / ${questions.length}`, x + 6, y - 8);
  textAlign(CENTER, CENTER);

  if (timerActive) {
    let remainingFrames = max(0, questionEndFrame - frameCount);
    let remainingSec = ceil(remainingFrames / 60);
    let timePct = remainingFrames / (questionTimeSeconds * 60);
    let tx = width - margin - uiMetrics.timerBoxW;
    fill(255, 255, 255, 80);
    rect(tx, y - 6, uiMetrics.timerBoxW, uiMetrics.progressBarHeight + 8, 6);
    fill(255, 100, 100);
    rect(tx, y - 6, uiMetrics.timerBoxW * timePct, uiMetrics.progressBarHeight + 8, 6);
    fill(255);
    textSize(Math.max(10, 14 * uiMetrics.scale));
    text(`剩餘: ${remainingSec}s`, tx + uiMetrics.timerBoxW / 2, y - 6 + (uiMetrics.progressBarHeight + 8) / 2);
  }
}

function createParticles(type) {
  particles = [];
  let count = (type === 'correct' ? 60 : 40);
  for (let i = 0; i < count; i++) {
    if (type === 'correct') {
      const kinds = ['star','spark','rect'];
      const kind = random(kinds);
      let p = new Particle(width / 2, height / 2, color(255, 220, 80), kind);
      p.vel.mult(random(2.5, 6) * 2.0);
      p.acc.y = random(0.01, 0.03);
      p.lifespan = random(80, 160);
      p.size = random(12, 30);
      particles.push(p);
    } else {
      let p = new Particle(width / 2, height / 2, color(200, 50, 50), 'dot');
      p.vel.mult(random(1, 3) * 1.5);
      p.lifespan = random(100, 200);
      p.size = random(6, 16);
      particles.push(p);
    }
  }
}

function drawParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.update();
    p.display();
    if (p.isDead()) particles.splice(i, 1);
  }
}

// === 煙火系統 ===
function spawnFireworkBurst(x, y, colorHue) {
  const count = 40;
  for (let i = 0; i < count; i++) {
    const angle = random(TWO_PI);
    const speed = random(2, 6);
    const p = {
      pos: createVector(x, y),
      vel: createVector(cos(angle) * speed, sin(angle) * speed * 0.8 - random(0,2)),
      acc: createVector(0, 0.06),
      hue: (colorHue + random(-30,30) + 360) % 360,
      life: random(60, 120)
    };
    fireworksParticles.push(p);
  }
}

function updateAndDrawFireworks() {
  if (!fireworksActive) return;
  // 每隔一段時間再新增 burst
  if (frameCount - fireworksLastSpawn > 18) {
    const x = random(width * 0.15, width * 0.85);
    const y = random(height * 0.2, height * 0.45);
    spawnFireworkBurst(x, y, random(0, 360));
    fireworksLastSpawn = frameCount;
  }

  colorMode(HSB);
  for (let i = fireworksParticles.length - 1; i >= 0; i--) {
    const p = fireworksParticles[i];
    p.vel.add(p.acc);
    p.pos.add(p.vel);
    p.life -= 2;
    push();
    noStroke();
    const alpha = map(p.life, 0, 120, 0, 255);
    fill(p.hue, 80, 100, alpha);
    circle(p.pos.x, p.pos.y, map(p.life, 0, 120, 1, 6));
    pop();
    if (p.life <= 0) fireworksParticles.splice(i, 1);
  }
  colorMode(RGB);
}

class Particle {
  constructor(x, y, col, kind = 'dot') {
    this.pos = createVector(x, y);
    this.vel = p5.Vector.random2D().mult(random(2, 5));
    this.acc = createVector(0, 0.1);
    this.col = col;
    this.lifespan = 255;
    this.kind = kind;
    this.size = random(5, 15);
  }

  update() {
    this.vel.add(this.acc);
    this.pos.add(this.vel);
    this.lifespan -= 5;
  }

  display() {
    push();
    translate(this.pos.x, this.pos.y);
    fill(this.col, this.lifespan);
    noStroke();

    if (this.kind === 'dot') {
      circle(0, 0, this.size);
    } else if (this.kind === 'rect') {
      rectMode(CENTER);
      rect(0, 0, this.size, this.size);
    } else if (this.kind === 'star') {
      this.drawStar(0, 0, this.size / 2, this.size, 5);
    } else if (this.kind === 'spark') {
      line(0, 0, this.size, 0);
      line(0, -this.size/2, 0, this.size/2);
    }
    pop();
  }

  drawStar(x, y, r1, r2, n) {
    beginShape();
    for (let i = 0; i < n * 2; i++) {
      let r = (i % 2 === 0) ? r2 : r1;
      let a = TWO_PI / (n * 2) * i;
      vertex(x + r * cos(a), y + r * sin(a));
    }
    endShape(CLOSE);
  }

  isDead() {
    return this.lifespan <= 0;
  }
}
