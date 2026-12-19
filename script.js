/* =========================================================
   1. 포트폴리오 내용
   이 부분만 수정하면 바탕화면에 표시되는 내용이 바뀝니다.
   ========================================================= */
const APPS = {
  about: {
    t: '자기소개.txt',
    i: '📝',
    w: 340,
    h: 270,
    body: `
      <h2>안녕하세요!</h2>
      <p>여기에 한두 줄 자기소개를 적으세요. 이 창은 제목 표시줄을 끌어서 옮길 수 있어요.</p>
      <p>바탕화면 아이콘을 더블클릭하면 다른 창도 열려요.</p>
      <p>폰에서는 화면을 문지르면 커서가 움직이고, 탭하면 클릭, 길게 누른 채 움직이면 창을 끌 수 있어요. 두 손가락으로 문지르면 스크롤돼요.</p>
    `
  },

  projects: {
    t: '내 프로젝트',
    i: '📁',
    w: 360,
    h: 260,
    body: `
      <h2>내 프로젝트</h2>
      <button
        class="row"
        data-say="프로젝트 A.exe|실행할 수 없습니다. 아직 만드는 중이에요."
      >
        <span class="g">🎮</span>
        <span>프로젝트 A.exe<small>한 줄 설명을 여기에 (샘플)</small></span>
      </button>
      <button
        class="row"
        data-say="프로젝트 B.exe|실행할 수 없습니다. 아직 만드는 중이에요."
      >
        <span class="g">🌐</span>
        <span>프로젝트 B.exe<small>한 줄 설명을 여기에 (샘플)</small></span>
      </button>
      <button
        class="row"
        data-say="프로젝트 C.exe|실행할 수 없습니다. 아직 만드는 중이에요."
      >
        <span class="g">🛠️</span>
        <span>프로젝트 C.exe<small>한 줄 설명을 여기에 (샘플)</small></span>
      </button>
    `
  },

  contact: {
    t: '연락처',
    i: '📇',
    w: 320,
    h: 200,
    body: `
      <h2>연락처</h2>
      <p>이메일: your@email.com</p>
      <p>GitHub: github.com/your-id</p>
      <p>(실제 주소로 바꿔 주세요)</p>
    `
  },

  trash: {
    t: '휴지통',
    i: '🗑️',
    w: 340,
    h: 220,
    body: `
      <h2>휴지통</h2>
      <button class="row" data-say="오류|이 버그는 기능입니다.">
        <span class="g">📄</span>
        <span>버그_최종_진짜최종.txt</span>
      </button>
      <button class="row" data-say="오류|이 파일은 내일의 내가 처리할 예정입니다.">
        <span class="g">📄</span>
        <span>나중에_할일.doc</span>
      </button>
      <button class="row" data-say="오류|비밀번호는 휴지통에 없습니다.">
        <span class="g">📄</span>
        <span>비밀번호_메모.txt</span>
      </button>
    `
  }
};

/* =========================================================
   2. DOM 요소 및 전역 상태
   ========================================================= */
const $ = (selector) => document.querySelector(selector);

const desk = $('#desktop');
const tasks = $('#tasks');
const menu = $('#menu');
const cal = $('#cal');
const sd = $('#sd');
const scr = $('#scr');

const isTouchDevice = matchMedia('(pointer: coarse)').matches;
const windows = {};

let zIndex = 10;
let windowOffset = 0;
let activeWindowId = null;

/* =========================================================
   3. 창 관리
   ========================================================= */
function focusWindow(id) {
  activeWindowId = id;

  for (const windowId in windows) {
    windows[windowId].el.classList.remove('act');
    windows[windowId].btn.classList.remove('on');
  }

  const current = windows[id];
  current.min = false;
  current.el.style.display = 'flex';
  current.el.style.zIndex = ++zIndex;
  current.el.classList.add('act');
  current.btn.classList.add('on');
}

function minimizeWindow(id) {
  const current = windows[id];

  current.min = true;
  current.el.style.display = 'none';
  current.btn.classList.remove('on');
  current.el.classList.remove('act');

  if (activeWindowId === id) {
    activeWindowId = null;
  }
}

function maximizeWindow(id) {
  const current = windows[id];
  const style = current.el.style;

  if (current.max) {
    Object.assign(style, current.savedStyle);
    current.max = false;
  } else {
    current.savedStyle = {
      left: style.left,
      top: style.top,
      width: style.width,
      height: style.height
    };

    Object.assign(style, {
      left: '0px',
      top: '0px',
      width: '100%',
      height: '100%'
    });

    current.max = true;
  }

  focusWindow(id);
}

function closeWindow(id) {
  const current = windows[id];

  current.el.remove();
  current.btn.remove();
  delete windows[id];

  if (activeWindowId !== id) {
    return;
  }

  activeWindowId = null;

  const remainingWindow = Object.keys(windows)
    .filter((windowId) => !windows[windowId].min)
    .sort((a, b) => {
      return windows[b].el.style.zIndex - windows[a].el.style.zIndex;
    })[0];

  if (remainingWindow) {
    focusWindow(remainingWindow);
  }
}

function makeWindowDraggable(id, titleBar, windowElement, current) {
  titleBar.addEventListener('pointerdown', (event) => {
    if (event.target.closest('button')) {
      return;
    }

    focusWindow(id);

    if (current.max) {
      return;
    }

    const startX = event.clientX - windowElement.offsetLeft;
    const startY = event.clientY - windowElement.offsetTop;

    const moveWindow = (moveEvent) => {
      const maxLeft = desk.clientWidth - 40;
      const maxTop = desk.clientHeight - 24;
      const nextLeft = moveEvent.clientX - startX;
      const nextTop = moveEvent.clientY - startY;

      windowElement.style.left = `${Math.min(
        Math.max(nextLeft, 80 - windowElement.offsetWidth),
        maxLeft
      )}px`;

      windowElement.style.top = `${Math.min(
        Math.max(nextTop, 0),
        maxTop
      )}px`;
    };

    const stopMoving = () => {
      document.removeEventListener('pointermove', moveWindow);
      document.removeEventListener('pointerup', stopMoving);
      document.removeEventListener('pointercancel', stopMoving);
    };

    document.addEventListener('pointermove', moveWindow);
    document.addEventListener('pointerup', stopMoving);
    document.addEventListener('pointercancel', stopMoving);
  });

  if (!windowElement.classList.contains('dialog')) {
    titleBar.addEventListener('dblclick', (event) => {
      if (!event.target.closest('button')) {
        maximizeWindow(id);
      }
    });
  }
}

function openApp(id, options) {
  const app = options || APPS[id];

  if (windows[id]) {
    focusWindow(id);
    return;
  }

  const viewportWidth = desk.clientWidth;
  const viewportHeight = desk.clientHeight;
  const width = Math.min(app.w, viewportWidth - 8);
  const height = Math.min(app.h, viewportHeight - 8);
  const offset = (windowOffset++ % 6) * 26;

  const left = app.center
    ? (viewportWidth - width) / 2
    : Math.min(90 + offset, viewportWidth - width - 4);

  const top = app.center
    ? (viewportHeight - height) / 2
    : Math.min(20 + offset, viewportHeight - height - 4);

  const windowElement = document.createElement('div');
  windowElement.className = app.dlg ? 'win dialog' : 'win';

  Object.assign(windowElement.style, {
    width: `${width}px`,
    height: `${height}px`,
    left: `${Math.max(0, left)}px`,
    top: `${Math.max(0, top)}px`
  });

  const windowControls = app.dlg
    ? ''
    : `
      <button class="b" data-a="min" aria-label="최소화">_</button>
      <button class="b" data-a="max" aria-label="최대화">□</button>
    `;

  windowElement.innerHTML = `
    <div class="tb">
      <span>${app.i}</span>
      <span class="t">${app.t}</span>
      ${windowControls}
      <button class="b" data-a="close" aria-label="닫기">✕</button>
    </div>
    <div class="body">${app.body}</div>
  `;

  desk.appendChild(windowElement);

  const taskButton = document.createElement('button');
  taskButton.className = 'b task';
  taskButton.textContent = `${app.i} ${app.t}`;
  tasks.appendChild(taskButton);

  const current = windows[id] = {
    el: windowElement,
    btn: taskButton,
    min: false,
    max: false,
    savedStyle: null
  };

  const titleBar = windowElement.firstElementChild;

  makeWindowDraggable(id, titleBar, windowElement, current);

  windowElement.addEventListener('pointerdown', () => {
    if (activeWindowId !== id) {
      focusWindow(id);
    }
  });

  windowElement.addEventListener('click', (event) => {
    const actionButton = event.target.closest('[data-a]');

    if (actionButton) {
      const actions = {
        min: () => minimizeWindow(id),
        max: () => maximizeWindow(id),
        close: () => closeWindow(id)
      };

      actions[actionButton.dataset.a]();
      return;
    }

    if (event.target.closest('[data-close]')) {
      closeWindow(id);
      return;
    }

    const messageButton = event.target.closest('[data-say]');

    if (messageButton) {
      const [title, message] = messageButton.dataset.say.split('|');
      showDialog(title, message);
    }
  });

  taskButton.addEventListener('click', () => {
    if (current.min) {
      focusWindow(id);
    } else if (activeWindowId === id) {
      minimizeWindow(id);
    } else {
      focusWindow(id);
    }
  });

  focusWindow(id);
}

/* =========================================================
   4. 알림 대화상자
   ========================================================= */
function showDialog(title, message) {
  openApp(`dialog-${Date.now()}`, {
    t: title,
    i: '⚠️',
    w: 290,
    h: 140,
    dlg: true,
    center: true,
    body: `
      <div class="dlg">
        <span class="g">⚠️</span>
        <p>${message}</p>
      </div>
      <button class="b go" data-close>확인</button>
    `
  });
}

/* =========================================================
   5. 바탕화면 아이콘 및 시작 메뉴
   ========================================================= */
const icons = $('#icons');

for (const id in APPS) {
  const app = APPS[id];
  const iconButton = document.createElement('button');

  iconButton.className = 'icon';
  iconButton.innerHTML = `
    <span class="g">${app.i}</span>
    <span class="l">${app.t}</span>
  `;

  iconButton.addEventListener('click', (event) => {
    event.stopPropagation();

    document.querySelectorAll('.icon').forEach((icon) => {
      icon.classList.remove('sel');
    });

    iconButton.classList.add('sel');

    if (isTouchDevice) {
      openApp(id);
    }
  });

  iconButton.addEventListener('dblclick', () => openApp(id));
  iconButton.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      openApp(id);
    }
  });

  icons.appendChild(iconButton);
}

desk.addEventListener('click', () => {
  document.querySelectorAll('.icon').forEach((icon) => {
    icon.classList.remove('sel');
  });
});

// 시작 메뉴에 앱 목록 추가
for (const id in APPS) {
  const app = APPS[id];
  const menuButton = document.createElement('button');

  menuButton.innerHTML = `
    <span>${app.i}</span>
    <span>${app.t}</span>
  `;

  menuButton.addEventListener('click', () => {
    menu.classList.remove('open');
    openApp(id);
  });

  menu.appendChild(menuButton);
}

// 시작 메뉴의 시스템 종료 항목
menu.appendChild(document.createElement('hr'));

const shutdownButton = document.createElement('button');
shutdownButton.innerHTML = '<span>⏻</span><span>시스템 종료...</span>';
shutdownButton.addEventListener('click', () => {
  menu.classList.remove('open');
  shutdown();
});

menu.appendChild(shutdownButton);

$('#start').addEventListener('click', (event) => {
  event.stopPropagation();
  menu.classList.toggle('open');
});

/* =========================================================
   6. 시계 및 달력
   ========================================================= */
function updateClock() {
  $('#clock').textContent = new Date().toLocaleTimeString('ko-KR', {
    hour: 'numeric',
    minute: '2-digit'
  });
}

updateClock();
setInterval(updateClock, 15000);

let calendarDate = new Date();

function drawCalendar() {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const today = new Date();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let calendarRows = `
    <tr>
      ${'일월화수목금토'.split('').map((day, index) => {
        const dayClass = index === 0
          ? 'sun'
          : index === 6
            ? 'sat'
            : '';

        return `<th class="${dayClass}">${day}</th>`;
      }).join('')}
    </tr>
    <tr>
  `;

  for (let blank = 0; blank < firstDay; blank++) {
    calendarRows += '<td></td>';
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const weekday = (firstDay + day - 1) % 7;
    const isToday =
      year === today.getFullYear() &&
      month === today.getMonth() &&
      day === today.getDate();

    const dayClass = isToday
      ? 'now'
      : weekday === 0
        ? 'sun'
        : weekday === 6
          ? 'sat'
          : '';

    calendarRows += `<td class="${dayClass}">${day}</td>`;

    if (weekday === 6 && day < daysInMonth) {
      calendarRows += '</tr><tr>';
    }
  }

  cal.innerHTML = `
    <div class="ch">
      <button class="b" data-m="-1">◀</button>
      <b>${year}년 ${month + 1}월</b>
      <button class="b" data-m="1">▶</button>
    </div>
    <table>${calendarRows}</tr></table>
    <div class="cf">
      ${today.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
      })}
    </div>
  `;
}

cal.addEventListener('click', (event) => {
  const monthButton = event.target.closest('[data-m]');

  if (!monthButton) {
    return;
  }

  calendarDate.setMonth(
    calendarDate.getMonth() + Number(monthButton.dataset.m),
    1
  );

  drawCalendar();
});

$('#clock').addEventListener('click', () => {
  calendarDate = new Date();
  drawCalendar();
  cal.classList.toggle('open');
});

// 바깥을 누르면 시작 메뉴와 달력을 닫음
document.addEventListener('pointerdown', (event) => {
  if (!event.target.closest('#menu, #start')) {
    menu.classList.remove('open');
  }

  if (!event.target.closest('#cal, #clock')) {
    cal.classList.remove('open');
  }
});

/* =========================================================
   7. 모바일 터치패드 방식의 가상 커서
   ========================================================= */
if (isTouchDevice) {
  document.documentElement.classList.add('vc');

  const cursor = $('#cur');
  const touchPad = $('#tp');

  const clamp = (value, max) => Math.max(0, Math.min(max, value));

  let cursorX = innerWidth / 2;
  let cursorY = innerHeight / 2;
  let lastTouch = [0, 0];
  let movedDistance = 0;
  let touchStartTime = 0;
  let holdTimer = null;
  let isHolding = false;
  let isMultiTouch = false;
  let previousMultiTouchY = null;
  let lastTapTime = 0;

  function updateCursor() {
    cursor.style.transform = `translate(${cursorX}px, ${cursorY}px)`;
  }

  function getCursorTarget() {
    touchPad.style.pointerEvents = 'none';
    const target = document.elementFromPoint(cursorX, cursorY) || document.body;
    touchPad.style.pointerEvents = '';
    return target;
  }

  function dispatchPointerEvent(element, type, buttons) {
    const EventConstructor = type.startsWith('pointer')
      ? PointerEvent
      : MouseEvent;

    element.dispatchEvent(new EventConstructor(type, {
      bubbles: true,
      cancelable: true,
      view: window,
      clientX: cursorX,
      clientY: cursorY,
      button: 0,
      buttons,
      pointerId: 1,
      pointerType: 'mouse',
      isPrimary: true
    }));
  }

  function scrollAtCursor(deltaY) {
    for (
      let element = getCursorTarget();
      element && element !== document.body;
      element = element.parentElement
    ) {
      const canScroll =
        element.scrollHeight > element.clientHeight &&
        /auto|scroll/.test(getComputedStyle(element).overflowY);

      if (canScroll) {
        element.scrollTop -= deltaY;
        return;
      }
    }
  }

  updateCursor();

  touchPad.addEventListener('touchstart', (event) => {
    event.preventDefault();

    const touch = event.touches[0];
    lastTouch = [touch.clientX, touch.clientY];

    if (event.touches.length > 1) {
      isMultiTouch = true;
      previousMultiTouchY = null;
      clearTimeout(holdTimer);
      return;
    }

    isMultiTouch = false;
    movedDistance = 0;
    isHolding = false;
    previousMultiTouchY = null;
    touchStartTime = Date.now();

    // 길게 누르면 클릭한 상태로 전환되어 창을 끌 수 있음
    holdTimer = setTimeout(() => {
      if (movedDistance > 6) {
        return;
      }

      isHolding = true;
      cursor.classList.add('h');

      const target = getCursorTarget();
      dispatchPointerEvent(target, 'pointerdown', 1);
      dispatchPointerEvent(target, 'mousedown', 1);
    }, 320);
  }, { passive: false });

  touchPad.addEventListener('touchmove', (event) => {
    event.preventDefault();

    const [firstTouch, secondTouch] = event.touches;

    // 두 손가락으로 움직이면 현재 창을 스크롤
    if (secondTouch) {
      const centerY = (firstTouch.clientY + secondTouch.clientY) / 2;

      if (previousMultiTouchY !== null) {
        scrollAtCursor(centerY - previousMultiTouchY);
      }

      previousMultiTouchY = centerY;
      lastTouch = [firstTouch.clientX, firstTouch.clientY];
      return;
    }

    const deltaX = firstTouch.clientX - lastTouch[0];
    const deltaY = firstTouch.clientY - lastTouch[1];

    lastTouch = [firstTouch.clientX, firstTouch.clientY];
    movedDistance += Math.abs(deltaX) + Math.abs(deltaY);

    if (isMultiTouch) {
      return;
    }

    cursorX = clamp(cursorX + deltaX * 1.5, innerWidth);
    cursorY = clamp(cursorY + deltaY * 1.5, innerHeight);
    updateCursor();

    if (isHolding) {
      dispatchPointerEvent(getCursorTarget(), 'pointermove', 1);
    }
  }, { passive: false });

  touchPad.addEventListener('touchend', (event) => {
    event.preventDefault();
    clearTimeout(holdTimer);

    if (event.touches.length) {
      return;
    }

    const target = getCursorTarget();

    if (isHolding) {
      isHolding = false;
      cursor.classList.remove('h');

      dispatchPointerEvent(target, 'pointerup', 0);
      dispatchPointerEvent(target, 'mouseup', 0);

      if (movedDistance < 6) {
        dispatchPointerEvent(target, 'click', 0);
      }

      return;
    }

    if (
      isMultiTouch ||
      movedDistance > 8 ||
      Date.now() - touchStartTime > 300
    ) {
      return;
    }

    dispatchPointerEvent(target, 'pointerdown', 1);
    dispatchPointerEvent(target, 'mousedown', 1);
    dispatchPointerEvent(target, 'pointerup', 0);
    dispatchPointerEvent(target, 'mouseup', 0);
    dispatchPointerEvent(target, 'click', 0);

    const now = Date.now();

    if (now - lastTapTime < 350) {
      dispatchPointerEvent(target, 'dblclick', 0);
      lastTapTime = 0;
    } else {
      lastTapTime = now;
    }
  }, { passive: false });

  touchPad.addEventListener('touchcancel', () => {
    clearTimeout(holdTimer);
    isHolding = false;
    cursor.classList.remove('h');
  });
}

/* =========================================================
   8. 시스템 종료, BIOS, Windows 98 부팅 연출
   ========================================================= */
const wait = (milliseconds) => {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
};

let isShutdownBusy = false;
let audioContext;

function playTone(frequency, duration, type = 'square', volume = 0.05, delay = 0) {
  try {
    audioContext = audioContext || new (
      window.AudioContext || window.webkitAudioContext
    )();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const startTime = audioContext.currentTime + delay;

    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.value = volume;

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(startTime);
    gain.gain.setTargetAtTime(0, startTime + duration * 0.7, 0.05);
    oscillator.stop(startTime + duration + 0.3);
  } catch (error) {
    // 브라우저가 오디오 재생을 지원하지 않아도 화면 연출은 계속 진행
  }
}

async function shutdown() {
  if (isShutdownBusy) {
    return;
  }

  isShutdownBusy = true;
  cal.classList.remove('open');
  sd.className = 'on';
  sd.dataset.s = 'msg';
  scr.className = 'msg';
  scr.innerHTML = '<p>Windows is shutting down...</p>';

  await wait(2300);
  scr.classList.add('crt');
  await wait(850);

  scr.className = '';
  scr.innerHTML = '';
  sd.dataset.s = 'off';
}

async function boot() {
  sd.dataset.s = 'bios';
  scr.className = 'bios';
  scr.innerHTML = '';

  playTone(1000, 0.2);

  const addBiosLine = (text) => {
    const line = document.createElement('div');
    line.textContent = text;
    scr.appendChild(line);
    return line;
  };

  addBiosLine('Portfolio BIOS v1.00  (C) 1995 Portfolio Systems');
  await wait(500);

  addBiosLine('');
  addBiosLine('CPU : Pentium(R) 166MHz');
  await wait(400);

  const memoryLine = addBiosLine('');

  for (let memory = 0; memory <= 16384; memory += 1024) {
    memoryLine.textContent = `Memory Test : ${memory}K`;
    await wait(45);
  }

  memoryLine.textContent += ' OK';
  await wait(300);

  addBiosLine('');
  addBiosLine('Detecting IDE Primary Master ... Portfolio HDD 2.1GB');
  await wait(500);

  addBiosLine('Detecting IDE Primary Slave  ... None');
  await wait(500);

  addBiosLine('');
  addBiosLine('Starting Windows 98...').classList.add('cur');
  await wait(1000);

  sd.dataset.s = 'w98';
  scr.className = 'w98';
  scr.innerHTML = `
    <div class="lg"><i></i><i></i><i></i><i></i></div>
    <h1>Windows<span>98</span></h1>
    <div class="ld"><b></b></div>
  `;

  await wait(3800);

  [523, 659, 784, 1047].forEach((frequency, index) => {
    playTone(
      frequency,
      index === 3 ? 0.8 : 0.3,
      'sine',
      0.12,
      index * 0.22
    );
  });

  await wait(900);
  sd.classList.add('out');
  await wait(650);

  sd.className = '';
  sd.dataset.s = '';
  scr.className = '';
  scr.innerHTML = '';
  isShutdownBusy = false;
}

// 꺼진 화면을 누르면 다시 부팅
sd.addEventListener('click', () => {
  if (sd.dataset.s === 'off') {
    boot();
  }
});

/* =========================================================
   9. 첫 화면 실행
   ========================================================= */
openApp('about');
