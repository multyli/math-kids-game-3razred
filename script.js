var mode = "mixed";
var level = 1;
var streak = 0;

var currentAnswer = 0;

var questionEl = document.getElementById("question");
var answersEl = document.getElementById("answers");
var streakEl = document.getElementById("streak");

var retryQueue = [];
var lastTask = null;

// ---------------- UI ----------------

function setMode(m) {
  mode = m;
  updateUI();
  next();
}

function setLevel(l) {
  level = l;
  updateUI();
  next();
}

function updateUI() {

  var modes = ["mixed","add","sub","mul","div"];

  modes.forEach(function(m){
    var b = document.getElementById("mode-" + m);
    if (b) b.classList.remove("active");
  });

  var activeMode = document.getElementById("mode-" + mode);
  if (activeMode) activeMode.classList.add("active");

  for (var i = 1; i <= 2; i++) {
    var b = document.getElementById("level-" + i);
    if (b) b.classList.remove("active");
  }

  document.getElementById("level-" + level)
    .classList.add("active");
}

// ---------------- RANDOM ----------------

function r(min, max) {
  return Math.floor(Math.random()*(max-min+1))+min;
}

function shuffle(a){
  return a.sort(()=>Math.random()-0.5);
}

// ---------------- ANSWERS ----------------

function answers(correct) {

  var arr = [correct];

  while(arr.length < 4) {
    var fake = correct + r(1,10);
    if(!arr.includes(fake)) arr.push(fake);
  }

  return shuffle(arr);
}

// ---------------- RETRY ----------------

function pushRetry(task) {
  task.delay = 2 + r(0,1);
  retryQueue.push(task);
}

function checkRetry() {

  for (var i = 0; i < retryQueue.length; i++) {
    retryQueue[i].delay--;

    if (retryQueue[i].delay <= 0) {
      return retryQueue.splice(i,1)[0];
    }
  }

  return null;
}

// ---------------- COLUMN FORMAT (центр + ровные цифры) ----------------

function formatColumn(a, b, op) {

  var line = "─────";

  return `
    <div style="
      display:flex;
      justify-content:center;
      margin-top:10px;
    ">
      <div style="
        font-family: monospace;
        font-size: 34px;
        line-height: 1.4;
        text-align: right;
        min-width: 140px;
      ">
        <div>${a}</div>
        <div>${op} ${b}</div>
        <div>${line}</div>
      </div>
    </div>
  `;
}

// ---------------- NEXT ----------------

function next() {

  var retry = checkRetry();

  var a, b, op;

  // ================= RETRY (ТОЛЬКО + и -) =================

  if (retry && (retry.op === "+" || retry.op === "-")) {

    questionEl.innerHTML =
      formatColumn(retry.a, retry.b, retry.op);

    currentAnswer =
      retry.op === "+"
        ? retry.a + retry.b
        : retry.a - retry.b;

    renderAnswers(answers(currentAnswer));
    return;
  }

  // ================= MODE =================

  if (mode === "mixed") {
    var ops = ["+","-","*","/"];
    op = ops[r(0,3)];
  }

  if (mode === "add") op = "+";
  if (mode === "sub") op = "-";
  if (mode === "mul") op = "*";
  if (mode === "div") op = "/";

  // ================= LEVEL 1 =================

  if (level === 1) {

    if (op === "+") {
      a = r(10,99);
      b = r(10,99);
      currentAnswer = a + b;
    }

    if (op === "-") {

      do {
        a = r(10,99);
        b = r(1,a);
      } while (b === a); // ❌ убираем результат 0

      currentAnswer = a - b;
    }

    if (op === "*") {
      a = r(2,5);
      b = r(2,5);
      currentAnswer = a * b;
    }

    if (op === "/") {
      b = r(2,5);
      currentAnswer = r(2,5);
      a = currentAnswer * b;
    }
  }

  // ================= LEVEL 2 =================

  if (level === 2) {

    if (op === "+") {
      a = r(20,999);
      b = r(10,999);
      currentAnswer = a + b;
    }

    if (op === "-") {

      do {
        a = r(20,999);
        b = r(1,a);
      } while (b === a); // ❌ убираем 0 результат

      currentAnswer = a - b;
    }

    if (op === "*") {
      a = r(2,10);
      b = r(2,10);
      currentAnswer = a * b;
    }

    if (op === "/") {

      do {
        b = r(2,10);
        currentAnswer = r(2,10);
        a = currentAnswer * b;
      } while (a === b); // ❌ убираем a ÷ a
    }
  }

  // ================= DISPLAY =================

  var symbol = op;
  if (op === "*") symbol = "×";
  if (op === "/") symbol = "÷";

  questionEl.textContent =
    a + " " + symbol + " " + b + " = ?";

  renderAnswers(answers(currentAnswer));

  lastTask = {a:a, b:b, op:op};
}

// ---------------- RENDER ----------------

function renderAnswers(arr) {

  answersEl.innerHTML = "";

  arr.forEach(function(x){

    var btn = document.createElement("button");
    btn.textContent = x;

    btn.onclick = function(){
      check(x);
    };

    answersEl.appendChild(btn);
  });
}

// ---------------- CHECK ----------------

function check(x) {

  if (x === currentAnswer) {
    streak++;
    streakEl.textContent = streak;
  } else {
    streak = 0;
    streakEl.textContent = streak;

    if (lastTask &&
        (lastTask.op === "+" || lastTask.op === "-")) {
      pushRetry(lastTask);
    }
  }

  setTimeout(next, 500);
}

// ---------------- INIT ----------------

updateUI();
next();