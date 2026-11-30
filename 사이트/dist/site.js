"use strict";

const $ = (selector) => document.querySelector(selector);
const library = $("#library");
const quiz = $("#quiz");
const filters = $("#filters");
const cards = $("#cards");
const query = $("#query");
const quizBody = $("#quiz-body");
const prompts = promptData;
const lessons = lessonData;
let category = "전체";
let round = null;
let saved = [];
try { saved = JSON.parse(localStorage.getItem("reviewLessonsV2")) || []; } catch {}
const completed = new Set(Array.isArray(saved) ? saved.filter(i => Number.isInteger(i) && i >= 0 && i < lessons.length) : []);
const originals = new Set(prompts.map(item => item.id));

function el(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}
function button(text, className, action) {
  const element = el("button", className, text);
  element.type = "button";
  element.addEventListener("click", action);
  return element;
}
function status(text) {
  $("#status").textContent = text;
}
function promptText(item) {
  return originals.has(item.id) && item.originalText ? item.originalText : item.text;
}
function manualCopy(card, text) {
  let area = card.querySelector(".manual");
  if (!area) {
    area = el("textarea", "manual");
    area.readOnly = true;
    area.setAttribute("aria-label", "직접 복사할 프롬프트");
    card.append(area);
  }
  area.value = text;
  area.focus();
  area.select();
  status("자동 복사가 차단되었습니다. 선택된 문안을 직접 복사하세요.");
}
async function copyText(card, item, copy) {
  const text = promptText(item);
  let copied = false;
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch { /* Use selection-based copy when clipboard permission is denied. */ }
  }
  if (!copied) {
    const field = el("textarea", "sr");
    field.value = text;
    field.readOnly = true;
    field.setAttribute("aria-label", "복사할 문안");
    card.append(field);
    field.focus({preventScroll:true});
    field.select();
    try { copied = document.execCommand("copy"); } catch { copied = false; }
    field.remove();
    copy.focus({preventScroll:true});
  }
  clearTimeout(copy.resetTimer);
  if (!copied) {
    showIcon(copy, "copy");
    manualCopy(card, text);
    return;
  }
  showIcon(copy, "check");
  status(item.title + " 문안을 복사했습니다.");
  copy.resetTimer = setTimeout(() => { showIcon(copy, "copy"); }, 1800);
}
const glyphs = {
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  link: '<path d="m10 13 4-4m-6 2-2 2a4 4 0 1 0 6 6l3-3m1-3 2-2a4 4 0 0 0-6-6L9 8"/>',
  language: '<path d="M2 5h12M8 2v3m3 0c0 5-4 9-8 11m2-8c1 3 4 6 7 7m1 6 4-10 4 10m-7-3h6"/>',
  document: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>'
};
function showIcon(control, name) {
  control.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + glyphs[name] + '</svg>';
}
function label(control, text) {
  control.title = text;
  control.setAttribute("aria-label", text);
}
function promptCard(item) {
  const card = el("article", "card");
  card.id = "prompt/" + item.id;
  card.tabIndex = -1;
  card.setAttribute("aria-label", item.title);
  const top = el("div", "meta");
  const brand = el("div", "source");
  const logo = el("img");
  logo.src = item.logo;
  logo.alt = "";
  brand.append(logo, el("strong", "", item.company));
  const copy = button("", "icon copy", () => copyText(card, item, copy));
  label(copy, item.title + " 복사");
  showIcon(copy, "copy");
  top.append(brand, copy);
  const body = el("p", "prompt");
  const footer = el("div", "card-footer");
  const detail = el("div", "card-details");
  const link = el("a", "icon");
  link.href = item.source;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  label(link, item.sourceTitle + " · 출처 열기");
  showIcon(link, "link");
  detail.append(el("span", "category", item.category), link);
  const versionLabel = el("small", "source-unit");
  detail.append(versionLabel);
  const toggle = button("", "icon version", () => {
    if (originals.has(item.id)) originals.delete(item.id); else originals.add(item.id);
    card.querySelector(".manual")?.remove();
    clearTimeout(copy.resetTimer);
    showIcon(copy, "copy");
    display();
  });
  function display() {
    const original = originals.has(item.id);
    body.textContent = promptText(item);
    versionLabel.textContent = original ? item.kind + " 전문" : "국문 응용";
    body.lang = original ? item.originalLang || "en" : "ko";
    toggle.setAttribute("aria-pressed", String(original));
    toggle.setAttribute("aria-label", "공개 원문 전체");
    toggle.title = original ? "국문 응용 보기" : "공개 원문 전체 보기";
    showIcon(toggle, original ? "document" : "language");
  }
  display();
  footer.append(detail, toggle);
  card.append(top, body, footer);
  card.addEventListener("click", event => {
    if (!event.target.closest("a,button,textarea")) copyText(card, item, copy);
  });
  return card;
}
function drawCards() {
  const term = query.value.trim().toLocaleLowerCase();
  const shown = prompts.filter(item =>
    (category === "전체" || item.category === category) &&
    [item.title, item.company, item.usage, item.text, item.originalText || "", item.category].join(" ").toLocaleLowerCase().includes(term)
  );
  $("#count").textContent = shown.length + "개";
  cards.replaceChildren(...shown.map(promptCard));
  if (!shown.length) cards.append(el("p", "empty", "검색 결과가 없습니다. 다른 키워드나 분류를 선택해 보세요."));
  status("프롬프트 " + shown.length + "개");
}
function filtersInit() {
  for (const name of ["전체", ...new Set(prompts.map(item => item.category))]) {
    const control = button(name, "filter", () => {
      category = name;
      if (location.hash.startsWith("#prompt/")) history.replaceState(null, "", "#library");
      filtersUpdate();
      drawCards();
    });
    filters.append(control);
  }
  filtersUpdate();
}
function filtersUpdate() {
  for (const control of filters.children) control.setAttribute("aria-pressed", String(control.textContent === category));
}
query.addEventListener("input", () => {
  if (location.hash.startsWith("#prompt/")) history.replaceState(null, "", "#library");
  drawCards();
});

function quizHome() {
  round = null;
  const list = el("div", "lessons");
  const summary = el("div", "unit-head");
  summary.append(el("small", "", "유닛 1"), el("strong", "", "코드리뷰 실전 연습"), el("span", "", completed.size + " / " + lessons.length + " 레슨 완료"));
  const current = lessons.findIndex((_, i) => !completed.has(i));
  lessons.forEach((lesson, index) => {
    const row = button("", "lesson", () => startRound(index));
    const label = el("span", "lesson-text");
    label.append(el("b", "", lesson.title), el("small", "", lesson.type + " · 3문항" + (completed.has(index) ? " · 완료" : "")));
    row.append(el("span", "lesson-num", completed.has(index) ? "✓" : ["★","◆","✦","⌘","⚑"][index]), label);
    row.classList.toggle("current", index === current);
    row.classList.toggle("done", completed.has(index));
    list.append(row);
  });
  quizBody.replaceChildren(summary, list);
}
function startRound(index, indices) {
  const lesson = lessons[index];
  round = {
    lessonIndex:index, queue:indices || lesson.questions.map((_, i) => i),
    index:0, misses:[], order:[], answered:false
  };
  questionView();
}
function quizPanel() {
  const panel = el("section", "quiz-panel");
  quizBody.replaceChildren(panel);
  return panel;
}
function focusQuestion(heading) {
  heading.tabIndex = -1;
  heading.focus({preventScroll:true});
}
function goHome() {
  quizHome();
  $("#quiz-title").focus();
}
function questionView() {
  const panel = quizPanel();
  const lesson = lessons[round.lessonIndex];
  const q = lesson.questions[round.queue[round.index]];
  const meta = el("div", "quiz-meta");
  meta.append(el("span", "", lesson.title), el("span", "", "문제 " + (round.index + 1) + " / " + round.queue.length));
  const progress = el("progress", "progress");
  progress.max = round.queue.length;
  progress.value = round.index + 1;
  progress.setAttribute("aria-label", "현재 문제");
  const title = el("h2", "", q.q);
  panel.append(meta, progress, title);
  if (q.context) panel.append(el("p", "context", q.context));
  const choices = el("div", "choices");
  const feedback = el("p", "feedback");
  feedback.setAttribute("role", "status");
  feedback.hidden = true;
  const actions = el("div", "quiz-actions");
  const leave = button("레슨 목록", "minor", goHome);
  actions.append(leave);
  const orderLine = el("p", "order-line");
  orderLine.setAttribute("aria-live", "polite");
  let confirm, reset, selected = -1;
  function grade(correct) {
    if (round.answered) return;
    round.answered = true;
    if (!correct) round.misses.push(round.queue[round.index]);
    for (const child of choices.children) child.disabled = true;
    if (confirm) confirm.remove();
    if (reset) reset.remove();
    feedback.textContent = (correct ? "정답입니다. " : "다시 살펴보세요. ") +
      (!correct && q.order ? "정답 순서: " + q.order.map(i => q.options[i]).join(" → ") + ". " : "") +
      (!correct && !q.order ? "정답: " + q.options[q.answer] + ". " : "") + q.why;
    panel.classList.add(correct ? "passed" : "missed");
    feedback.hidden = false;
    const last = round.index + 1 === round.queue.length;
    const next = button(last ? "결과 보기" : "다음 문제", "btn", () => {
      if (last) { resultsView(); return; }
      round.index++;
      round.order = [];
      round.answered = false;
      questionView();
    });
    actions.append(next);
    next.focus({preventScroll:true});
  }
  function updateOrder() {
    for (const [i, choice] of Array.from(choices.children).entries()) {
      choice.setAttribute("aria-pressed", String(round.order.includes(i)));
    }
    orderLine.textContent = round.order.length ? "선택한 순서 · " + round.order.map(i => q.options[i]).join(" → ") : "항목을 순서대로 선택하세요.";
    confirm.disabled = round.order.length !== q.options.length;
    reset.disabled = !round.order.length;
  }
  q.options.forEach((option, i) => {
    const choice = button(option, lesson.type === "코드 줄 누르기" ? "answer code" : "answer", () => {
      if (round.answered) return;
      if (q.order) {
        if (round.order.includes(i)) round.order = round.order.filter(item => item !== i);
        else round.order.push(i);
        updateOrder();
      } else {
        selected = i;
        Array.from(choices.children).forEach((c,j) => c.setAttribute("aria-pressed", String(i === j)));
        confirm.disabled = false;
      }
    });
    choices.append(choice);
  });
  panel.append(choices);
  if (q.order) {
    confirm = button("순서 확인", "btn", () => grade(q.order.every((v, i) => v === round.order[i])));
    reset = button("순서 지우기", "minor", () => { round.order = []; updateOrder(); });
    actions.append(reset, confirm);
    updateOrder();
    panel.append(orderLine);
  } else {
    confirm = button("확인", "btn", () => {
      choices.children[q.answer].classList.add("correct");
      if (selected !== q.answer) choices.children[selected].classList.add("wrong");
      grade(selected === q.answer);
    });
    confirm.disabled = true;
    actions.append(confirm);
  }
  panel.append(feedback, actions);
  focusQuestion(title);
}
function resultsView() {
  const panel = quizPanel();
  const misses = round.misses;
  const index = round.lessonIndex;
  const title = el("h2", "", lessons[index].title + " · 결과");
  if (!misses.length) {
    completed.add(index);
    try { localStorage.setItem("reviewLessonsV2", JSON.stringify([...completed])); } catch {}
  }
  panel.append(title, el("p", "feedback", round.queue.length + "문제 중 " + (round.queue.length - misses.length) + "문제를 맞혔습니다."));
  const actions = el("div", "quiz-actions");
  actions.append(button("레슨 목록", "minor", goHome));
  if (misses.length) actions.append(button("틀린 " + misses.length + "문제 다시 풀기", "btn", () => startRound(index, misses)));
  if (!misses.length && index + 1 < lessons.length) actions.append(button("다음 레슨", "btn", () => startRound(index + 1)));
  panel.append(actions);
  focusQuestion(title);
}
function route() {
  const hash = location.hash;
  const inQuiz = hash === "#quiz";
  quiz.hidden = !inQuiz;
  library.hidden = inQuiz;
  $("#quiz-nav").toggleAttribute("aria-current", inQuiz);
  $("#library-nav").toggleAttribute("aria-current", !inQuiz);
  (inQuiz ? $("#quiz-nav") : $("#library-nav")).setAttribute("aria-current", "page");
  document.title = (inQuiz ? "코드리뷰 퀴즈" : "코드리뷰 프롬프트") + " · Best Reviewer";
  if (inQuiz) {
    if (!round) quizHome();
    return;
  }
  if (hash.startsWith("#prompt/")) {
    const id = hash.slice(8);
    category = "전체";
    query.value = "";
    filtersUpdate();
    drawCards();
    const card = document.getElementById("prompt/" + id);
    if (card) {
      card.classList.add("focus-card");
      card.focus({preventScroll:true});
      card.scrollIntoView({block:"start"});
    } else {
      const message = el("p", "empty", "이 링크의 카드를 찾을 수 없습니다. 전체 목록에서 다시 선택해 주세요.");
      cards.prepend(message);
      status(message.textContent);
    }
  }
}
window.addEventListener("hashchange", route);
filtersInit();
drawCards();
quizHome();
route();
