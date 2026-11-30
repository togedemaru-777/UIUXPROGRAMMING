const explorationTopics = [
  { id: "bulb", title: "전구는 어떻게 빛날까?", description: "전기가 흐르면 전구에서 빛이 발생하는 이유를 알아봅니다." },
  { id: "magnet", title: "자석은 왜 서로 밀어낼까?", description: "자석 사이에 힘이 왜 발생하는지 원리를 알아봅니다." },
  { id: "matter", title: "물질의 성질은 어떻게 결정될까?", description: "물질의 성질이 결정되는 원인을 살펴봅니다." },
  { id: "gravity", title: "물체는 왜 아래로 떨어질까?", description: "일상에서 경험하는 중력과 물체의 운동을 살펴봅니다." }
];
 
const themeButton = document.querySelector("#themeButton");
themeButton.addEventListener("click", () => {
  const dark = document.body.classList.toggle("dark");
  themeButton.textContent = dark ? "라이트 모드" : "다크 모드";
  themeButton.setAttribute("aria-pressed", String(dark));
});

const navLinks = [...document.querySelectorAll(".nav-link")];

function updateCurrentNav() {
  const hash = decodeURIComponent(location.hash);
  navLinks.forEach((link) => {
    const isCurrent = link.getAttribute("href") === hash;
    link.classList.toggle("is-current", isCurrent);
    if (isCurrent) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  const currentLink = navLinks.find((link) => link.hasAttribute("aria-current"));
  document.title = currentLink ? currentLink.textContent.trim() + " | 일상 속 물리학" : "일상 속 물리학";
}

function markLocation(hash) {
  if (location.hash !== hash) history.replaceState(null, "", hash);
  updateCurrentNav();
}

window.addEventListener("hashchange", updateCurrentNav);
window.addEventListener("popstate", updateCurrentNav);
window.addEventListener("pageshow", updateCurrentNav);
updateCurrentNav();

const menuButton = document.querySelector("#menuButton");
const mainNav = document.querySelector("#mainNav");
const mobileQuery = window.matchMedia("(max-width: 900px)");

function setMenuOpen(open) {
  mainNav.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "메뉴 닫기" : "메뉴 열기";
}

menuButton.addEventListener("click", () => {
  setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (mobileQuery.matches) setMenuOpen(false);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuButton.focus();
  }
});

mobileQuery.addEventListener("change", () => setMenuOpen(false));

function renderTopicOptions() {
  const optionList = document.querySelector("#topic-option-list");

  explorationTopics.forEach((topic) => {
    const label = document.createElement("label");
    label.className = "choice-card";
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "topic";
    radio.value = topic.id;
    const text = document.createElement("span");
    const title = document.createElement("strong");
    title.textContent = topic.title;
    const small = document.createElement("small");
    small.textContent = topic.description;
    text.append(title, small);
    label.append(radio, text);
    optionList.append(label);
  });
}

renderTopicOptions();

const planForm = document.querySelector("#plan-form");
const flowSteps = [...document.querySelectorAll(".flow-step")];
const progressItems = [...document.querySelectorAll(".progress-item")];
const titleInput = document.querySelector("#topic-title");
const titleError = document.querySelector("#title-error");
const nicknameInput = document.querySelector("#nickname");
const nicknameCount = document.querySelector("#nicknameCount");
const topicError = document.querySelector("#topic-error");
const topicRadios = document.querySelectorAll('input[name="topic"]');
const setupMessage = document.querySelector("#setup-message");
const showTopicButton = document.querySelector("#mdnebonegi");
const finishButton = document.querySelector("#finish-button");
const finishButtonLabel = finishButton.innerHTML;
const summaryPrev = document.querySelector("#summary-prev");
const memoOption = document.querySelector("#memo-option");
const memoArea = document.querySelector("#memo-area");
const memoInput = document.querySelector("#memo");

const explorationResult = document.querySelector("#exploration-result");
const explorationTitle = document.querySelector("#exploration-title");
const explorationTopic = document.querySelector("#exploration-topic");
const explorationContent = document.querySelector("#exploration-content");
const explorationStatus = document.querySelector("#exploration-status");
const explorationMemoBox = document.querySelector("#exploration-memo-box");
const explorationMemoButton = document.querySelector("#exploration-memo-button");
const explorationMemo = document.querySelector("#exploration-memo");
const explorationNext = document.querySelector("#exploration-next");
const viewedTopicEmpty = document.querySelector("#viewed-topic-empty");
const viewedTopicList = document.querySelector("#viewed-topic-list");

const viewedTopicsStorageKey = "physicsST.viewedTopics";
const setupsStorageKey = "physicsST.setups";
let currentStep = 1;
let currentExploration = null;
let isSubmitting = false;
let viewedTopics = loadViewedTopics();

const formData = { title: "", nickname: "", topic: "", topicId: "", memo: "" };

function loadViewedTopics() {
  try {
    const saved = JSON.parse(localStorage.getItem(viewedTopicsStorageKey) || "[]");
    if (!Array.isArray(saved)) return [];

    const restored = [];
    saved.forEach((item) => {
      if (!item || typeof item.title !== "string" || !item.title.trim()) return;
      if (!explorationTopics.some((topic) => topic.id === item.topicId)) return;
      if (restored.some((record) => record.topicId === item.topicId)) return;
      restored.push({ topicId: item.topicId, title: item.title, completed: item.completed === true, memo: typeof item.memo === "string" ? item.memo : "", viewedAt: typeof item.viewedAt === "string" ? item.viewedAt : "" });
    });
    return restored;
  } catch {
    return [];
  }
}

function saveViewedTopics() {
  try {
    localStorage.setItem(viewedTopicsStorageKey, JSON.stringify(viewedTopics));
  } catch {
  }
}

function syncTopicOptions() {
  topicRadios.forEach((radio) => {
    const topic = explorationTopics.find((item) => item.id === radio.value);
    const viewed = viewedTopics.some((record) => record.topicId === radio.value);
    radio.disabled = viewed;
    radio.closest(".choice-card").querySelector("small").textContent = viewed
      ? "이미 본 주제입니다. 한 번 본 탐구 주제에서 다시 볼 수 있습니다."
      : topic.description;
  });
}

const filterButtons = [...document.querySelectorAll(".filter-button")];
const viewedTopicCount = document.querySelector("#viewed-topic-count");
const viewedTopicEmptyText = document.querySelector("#viewed-topic-empty-text");
const viewedTopicEmptyLink = document.querySelector("#viewed-topic-empty-link");
const viewedTopicReset = document.querySelector("#viewed-topic-reset");
const filterLabels = { all: "전체", reading: "읽는 중", complete: "탐구 완료" };
let currentFilter = "all";

function getFilteredTopics() {
  if (currentFilter === "reading") return viewedTopics.filter((record) => !record.completed);
  if (currentFilter === "complete") return viewedTopics.filter((record) => record.completed);
  return viewedTopics;
}

function setFilter(filter) {
  currentFilter = filterLabels[filter] ? filter : "all";
  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === currentFilter;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  renderViewedTopics();
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});
viewedTopicReset.addEventListener("click", () => {
  setFilter("all");
  filterButtons.find((button) => button.dataset.filter === "all").focus();
});

function createText(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function createTopicCard(record) {
  const topic = explorationTopics.find((item) => item.id === record.topicId);
  const card = document.createElement("li");
  card.className = record.completed ? "topic-card is-complete" : "topic-card";

  const top = document.createElement("div");
  top.className = "topic-card-top";
  top.append(createText("span", "topic-card-state", record.completed ? "탐구 완료" : "읽는 중"));

  const date = new Date(record.viewedAt);
  if (record.viewedAt && !Number.isNaN(date.getTime())) {
    const dateText = new Intl.DateTimeFormat("ko-KR", {
      year: "numeric", month: "long", day: "numeric"
    }).format(date);
    const time = createText("time", "topic-card-date", dateText + " 열람");
    time.dateTime = date.toISOString();
    top.append(time);
  }

  const icon = createText("span", "topic-card-icon", "↗");
  icon.setAttribute("aria-hidden", "true");
  card.append(top, icon);
  card.append(createText("h3", "topic-card-name", topic.title));
  card.append(createText("p", "topic-card-title", record.title));
  card.append(createText(
    "p", record.memo ? "topic-card-memo" : "topic-card-memo is-empty",
    record.memo ? "메모 있음 · " + record.memo : "메모 없음"
  ));

  const actions = document.createElement("div");
  actions.className = "topic-card-actions";
  const openButton = createText("button", "button button-secondary", "다시 보기");
  openButton.type = "button";
  openButton.dataset.action = "open";
  openButton.dataset.id = record.topicId;

  const toggleButton = createText(
    "button", "button button-text",
    record.completed ? "읽는 중으로 되돌리기" : "탐구 완료로 표시"
  );
  toggleButton.type = "button";
  toggleButton.dataset.action = "toggle";
  toggleButton.dataset.id = record.topicId;

  actions.append(openButton, toggleButton);
  card.append(actions);
  return card;
}

function renderViewedTopics() {
  syncTopicOptions();
  viewedTopicList.replaceChildren();
  const visibleTopics = getFilteredTopics();
  const hasAny = viewedTopics.length > 0;
  const hasVisible = visibleTopics.length > 0;

  if (currentFilter === "all") {
    viewedTopicCount.textContent = "전체 " + viewedTopics.length + "개 주제";
  } else if (hasVisible) {
    viewedTopicCount.textContent = "‘" + filterLabels[currentFilter] + "’ " + visibleTopics.length + "개 / 전체 " + viewedTopics.length + "개";
  } else {
    viewedTopicCount.textContent = "‘" + filterLabels[currentFilter] + "’ 주제가 없습니다. 다른 조건을 선택해 보세요.";
  }

  viewedTopicEmpty.hidden = hasVisible;
  viewedTopicList.hidden = !hasVisible;
  if (!hasAny) {
    viewedTopicEmptyText.textContent = "아직 한 번 본 탐구 주제가 없습니다. 탐구 설정에서 첫 주제를 골라 읽어 보세요.";
  } else if (!hasVisible) {
    viewedTopicEmptyText.textContent = currentFilter === "complete"
      ? "‘탐구 완료’ 상태인 주제가 없습니다. 읽는 중인 주제를 끝까지 읽고 ‘읽기 완료’를 눌러 보세요."
      : "‘읽는 중’ 상태인 주제가 없습니다. 본 주제를 모두 완료했어요.";
  }
  viewedTopicEmptyLink.hidden = hasAny;
  viewedTopicReset.hidden = !hasAny;

  visibleTopics.forEach((record) => {
    viewedTopicList.append(createTopicCard(record));
  });
}

function setResultMemo(memo) {
  explorationMemo.textContent = memo;
  explorationMemoBox.hidden = !memo;
  explorationMemo.hidden = true;
  explorationMemoButton.textContent = "메모 보기";
  explorationMemoButton.setAttribute("aria-expanded", "false");
}

explorationMemoButton.addEventListener("click", () => {
  const open = explorationMemo.hidden;
  explorationMemo.hidden = !open;
  explorationMemoButton.textContent = open ? "메모 닫기" : "메모 보기";
  explorationMemoButton.setAttribute("aria-expanded", String(open));
});

function clearExplorationResult() {
  setResultMemo("");
  currentExploration = null;
  explorationStatus.textContent = "";
  explorationStatus.classList.remove("is-complete");
  explorationResult.hidden = true;
  explorationTitle.textContent = "";
  explorationTopic.textContent = "";
  explorationContent.replaceChildren();
  showTopicButton.setAttribute("aria-expanded", "false");
}

function showStep(number, moveFocus = true) {
  currentStep = number;
  flowSteps.forEach((step) => {
    step.hidden = Number(step.dataset.step) !== number;
  });
  progressItems.forEach((item, index) => {
    const isCurrent = index === number - 1;
    item.classList.toggle("is-current", isCurrent);
    item.classList.toggle("is-done", index < number - 1);
    if (isCurrent) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  });
  if (!moveFocus) return;
  const heading = flowSteps[number - 1].querySelector("h3");
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  markLocation("#planner");
  document.querySelector("#planner").scrollIntoView({ block: "start", behavior: "smooth" });
}

function validateTitle() {
  const value = titleInput.value.trim();
  if (!value) {
    titleError.textContent = "탐구 이름을 입력해 주세요. 공백만으로는 진행할 수 없습니다.";
    titleInput.setAttribute("aria-invalid", "true");
    titleInput.focus();
    return false;
  }
  titleError.textContent = "";
  titleInput.removeAttribute("aria-invalid");
  formData.title = value;
  return true;
}

function setSetupMessage(message, type) {
  setupMessage.textContent = message;
  setupMessage.className = type ? "setup-message is-" + type : "setup-message";
}

function syncMemoArea() {
  memoArea.hidden = !memoOption.checked;
  memoInput.disabled = !memoOption.checked;
}

function goToTopicStep() {
  if (!validateTitle()) return;
  formData.nickname = nicknameInput.value.trim();
  setSetupMessage("");
  showStep(2);
}

function goToSummaryStep() {
  const selectedTopic = document.querySelector('input[name="topic"]:checked');
  if (!selectedTopic) {
    topicError.textContent = [...topicRadios].every((radio) => radio.disabled)
      ? "모든 주제를 이미 보았습니다. 한 번 본 탐구 주제에서 다시 볼 수 있습니다."
      : "탐구 주제를 선택해 주세요.";
    return;
  }
  topicError.textContent = "";

  const topic = explorationTopics.find((item) => item.id === selectedTopic.value);
  formData.topicId = topic.id;
  formData.topic = topic.title;
  document.querySelector("#summary-title").textContent = formData.title;
  document.querySelector("#summary-nickname").textContent = formData.nickname || "입력 안 함";
  document.querySelector("#summary-topic").textContent = formData.topic;
  document.querySelector("#summary-memo").textContent = (memoInput.disabled ? "" : memoInput.value.trim()) || "입력 안 함";
  showStep(3);
}

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function saveSetup(setup) {
  const saved = JSON.parse(localStorage.getItem(setupsStorageKey) || "[]");
  localStorage.setItem(setupsStorageKey, JSON.stringify([setup, ...saved]));
}

function setSubmitting(submitting) {
  isSubmitting = submitting;
  finishButton.disabled = submitting;
  summaryPrev.disabled = submitting;
}

async function submitSetup() {
  setSubmitting(true);
  finishButton.textContent = "저장 중...";
  setSetupMessage("탐구 설정을 저장하고 있습니다. 잠시만 기다려 주세요.", "pending");

  try {
    await wait(800);
    const memo = memoInput.disabled ? "" : memoInput.value.trim();
    saveSetup({
      title: formData.title,
      nickname: formData.nickname,
      topicId: formData.topicId,
      memo: memo
    });
    formData.memo = memo;
    setSubmitting(false);
    finishButton.innerHTML = finishButtonLabel;
    setSetupMessage("‘" + formData.title + "’ 탐구 설정을 저장했습니다.", "success");
    showStep(4);
  } catch {
    setSubmitting(false);
    finishButton.textContent = "다시 시도하기";
    setSetupMessage("탐구 설정을 저장하지 못했습니다. 입력한 내용은 그대로 있으니 다시 시도해 주세요.", "failure");
  }
}

titleInput.addEventListener("input", () => {
  if (titleInput.getAttribute("aria-invalid") === "true") validateTitle();
});

memoOption.addEventListener("change", syncMemoArea);

nicknameInput.addEventListener("input", () => {
  nicknameCount.textContent = nicknameInput.value.length + " / " + nicknameInput.maxLength + "자";
});

topicRadios.forEach((radio) => {
  radio.addEventListener("change", () => {
    topicError.textContent = "";
  });
});

planForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (isSubmitting) return;
  if (currentStep === 1) goToTopicStep();
  else if (currentStep === 2) goToSummaryStep();
  else if (currentStep === 3) submitSetup();
});

document.querySelector("#title-next").addEventListener("click", goToTopicStep);
document.querySelector("#option-pre").addEventListener("click", () => showStep(1));
document.querySelector("#option-next").addEventListener("click", goToSummaryStep);
summaryPrev.addEventListener("click", () => {
  setSetupMessage("");
  finishButton.innerHTML = finishButtonLabel;
  showStep(2);
});

function showExploration(topicId, title, memo) {
  const topic = explorationTopics.find((item) => item.id === topicId);
  if (!topic || !title) return;

  const template = document.querySelector("#content-" + topic.id);
  const hasContent = template && template.innerHTML.trim();
  explorationTitle.textContent = title;
  explorationTopic.textContent = topic.title;
  explorationContent.replaceChildren();
  explorationNext.disabled = !hasContent;
  setResultMemo("");

  if (hasContent) {
    explorationContent.append(template.content.cloneNode(true));
    const previous = viewedTopics.find((record) => record.topicId === topic.id);
    const record = { topicId: topic.id, title: title, completed: previous ? previous.completed : false, memo: memo !== undefined ? memo : previous ? previous.memo : "", viewedAt: new Date().toISOString() };
    viewedTopics = viewedTopics.filter((item) => item.topicId !== topic.id);
    viewedTopics.unshift(record);
    currentExploration = { topicId: topic.id, title: title };
    explorationStatus.textContent = record.completed ? "탐구 완료" : "읽는 중";
    explorationStatus.classList.toggle("is-complete", record.completed);
    setResultMemo(record.memo);
    saveViewedTopics();
    renderViewedTopics();
  }

  explorationResult.hidden = false;
  showTopicButton.setAttribute("aria-expanded", "true");
  explorationTitle.focus({ preventScroll: true });
  markLocation("#planner");
  explorationResult.scrollIntoView({ behavior: "smooth", block: "start" });
}

showTopicButton.addEventListener("click", () => {
  showExploration(formData.topicId, formData.title, formData.memo);
});

function resetExplorationSetup() {
  setSetupMessage("");
  finishButton.innerHTML = finishButtonLabel;
  clearExplorationResult();
  planForm.reset();
  syncMemoArea();
  formData.title = "";
  formData.nickname = "";
  formData.topic = "";
  formData.topicId = "";
  formData.memo = "";
  nicknameCount.textContent = "0 / " + nicknameInput.maxLength + "자";
  titleError.textContent = "";
  topicError.textContent = "";
  titleInput.removeAttribute("aria-invalid");
  document.querySelector("#summary-title").textContent = "";
  document.querySelector("#summary-nickname").textContent = "";
  document.querySelector("#summary-topic").textContent = "";
  document.querySelector("#summary-memo").textContent = "";

  showStep(1, false);
  markLocation("#planner");
  document.querySelector("#planner").scrollIntoView({ behavior: "smooth", block: "start" });
  titleInput.focus({ preventScroll: true });
}

document.querySelector("#restart-button").addEventListener("click", resetExplorationSetup);

explorationNext.addEventListener("click", () => {
  if (!currentExploration) return;
  const record = viewedTopics.find((item) => item.topicId === currentExploration.topicId);
  if (!record) return;

  record.completed = true;
  const completedTitle = currentExploration.title;
  saveViewedTopics();
  renderViewedTopics();
  resetExplorationSetup();
  setSetupMessage("‘" + completedTitle + "’ 탐구를 완료했습니다. 새 탐구 이름을 입력해 주세요.", "success");
});

renderViewedTopics();

const subscribeForm = document.querySelector("#subscribe-form");
const subscribeEmail = document.querySelector("#email");
const subscribeButton = document.querySelector("#subscribeButton");
const subscribeMessage = document.querySelector("#subscribeMessage");

subscribeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = subscribeEmail.value.trim();

  if (email === "") {
    subscribeMessage.textContent = "이메일을 입력한 뒤 신청해주세요.";
    subscribeEmail.focus();
    return;
  }

  subscribeMessage.textContent = email + "로 신청이 완료 되었습니다.";
  subscribeMessage.classList.add("is-success");
  subscribeButton.textContent = "신청 완료";
  subscribeButton.disabled = true;
});

const confirmDialog = document.querySelector("#confirm-dialog");
const confirmDialogTitle = document.querySelector("#confirm-dialog-title");
const confirmDialogText = document.querySelector("#confirm-dialog-text");
const confirmDialogOk = document.querySelector("#confirm-dialog-ok");
let confirmAction = null;
let confirmReturnFocus = null;

function openConfirmDialog(options) {
  confirmDialogTitle.textContent = options.title;
  confirmDialogText.textContent = options.text;
  confirmDialogOk.textContent = options.confirmLabel;
  confirmAction = options.onConfirm;
  confirmReturnFocus = options.returnFocus;
  confirmDialog.showModal();
  confirmDialogOk.focus();
}

function closeConfirmDialog(confirmed) {
  const action = confirmAction;
  const returnFocus = confirmReturnFocus;
  confirmAction = null;
  confirmReturnFocus = null;
  if (confirmDialog.open) confirmDialog.close();
  if (confirmed && action) action();
  else if (returnFocus && returnFocus.isConnected) returnFocus.focus();
}

confirmDialogOk.addEventListener("click", () => closeConfirmDialog(true));
document.querySelector("#confirm-dialog-cancel").addEventListener("click", () => closeConfirmDialog(false));
document.querySelector("#confirm-dialog-close").addEventListener("click", () => closeConfirmDialog(false));
confirmDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeConfirmDialog(false);
});
confirmDialog.addEventListener("click", (event) => {
  if (event.target === confirmDialog) closeConfirmDialog(false);
});

function toggleTopicRecord(record) {
  record.completed = !record.completed;
  saveViewedTopics();
  renderViewedTopics();
  if (currentExploration && currentExploration.topicId === record.topicId) {
    explorationStatus.textContent = record.completed ? "탐구 완료" : "읽는 중";
    explorationStatus.classList.toggle("is-complete", record.completed);
  }

  const nextButton = viewedTopicList.querySelector('button[data-action="toggle"][data-id="' + record.topicId + '"]');
  const selectedFilter = document.querySelector('.filter-button[aria-pressed="true"]');
  (nextButton || selectedFilter).focus();
}

viewedTopicList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const record = viewedTopics.find((item) => item.topicId === button.dataset.id);
  if (!record) return;

  if (button.dataset.action === "open") {
    showExploration(record.topicId, record.title, record.memo);
    return;
  }

  if (button.dataset.action !== "toggle") return;
  const nextState = record.completed ? "읽는 중" : "탐구 완료";
  openConfirmDialog({
    title: record.completed ? "읽는 중으로 되돌릴까요?" : "탐구 완료로 표시할까요?",
    text: "‘" + record.title + "’ 탐구가 ‘" + nextState + "’ 상태로 바뀌고, 내 탐구 기록 카드와 필터 결과에 바로 반영됩니다.",
    confirmLabel: record.completed ? "읽는 중으로 되돌리기" : "탐구 완료로 표시",
    returnFocus: button,
    onConfirm: () => toggleTopicRecord(record)
  });
});
