const monthNames = [
    "Январь",
    "Февраль",
    "Март",
    "Апрель",
    "Май",
    "Июнь",
    "Июль",
    "Август",
    "Сентябрь",
    "Октябрь",
    "Ноябрь",
    "Декабрь"
];

const ideaMessages = [
    "Сегодня идеально подойдёт прогулка, музыка и одно маленькое завершённое дело.",
    "Попробуй посвятить день чему-то новому: фильму, идее или вкусной еде.",
    "Лучшая миссия на сегодня: сделать важное спокойно и без суеты.",
    "Пора устроить себе продуктивный день с приятным финалом.",
    "Сегодняшний вайб: чуть-чуть магии, чуть-чуть порядка и побольше хорошего настроения.",
    "Сделай одну вещь, которую давно откладывал(а), и день уже станет лучше."
];

const calendarGrid = document.getElementById("calendarGrid");
const calendarTitle = document.getElementById("calendarTitle");
const selectedDateLabel = document.getElementById("selectedDateLabel");
const dayNote = document.getElementById("dayNote");
const saveNoteBtn = document.getElementById("saveNoteBtn");
const randomIdeaBtn = document.getElementById("randomIdeaBtn");
const prevMonthBtn = document.getElementById("prevMonthBtn");
const nextMonthBtn = document.getElementById("nextMonthBtn");
const calendarMessage = document.getElementById("calendarMessage");

const storageKey = "calendar-notes";
const now = new Date();
let currentMonth = now.getMonth();
let currentYear = now.getFullYear();
let selectedDateKey = formatDateKey(currentYear, currentMonth, now.getDate());

function formatDateKey(year, month, day) {
    const monthValue = String(month + 1).padStart(2, "0");
    const dayValue = String(day).padStart(2, "0");
    return `${year}-${monthValue}-${dayValue}`;
}

function readNotes() {
    try {
        return JSON.parse(localStorage.getItem(storageKey) || "{}");
    } catch (_error) {
        return {};
    }
}

function saveNotes(notes) {
    localStorage.setItem(storageKey, JSON.stringify(notes));
}

function updateSelectedDayInfo() {
    const [year, month, day] = selectedDateKey.split("-");
    selectedDateLabel.textContent = `Выбранный день: ${day}.${month}.${year}`;
    const notes = readNotes();
    dayNote.value = notes[selectedDateKey] || "";
}

function createDayCell(dayNumber, dateKey, isCurrentMonth, isToday) {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "day-cell";
    cell.textContent = dayNumber;

    const notes = readNotes();
    const hasNote = Boolean(notes[dateKey]);

    if (!isCurrentMonth) {
        cell.classList.add("day-cell-muted");
    }

    if (dateKey === selectedDateKey) {
        cell.classList.add("day-cell-selected");
    }

    if (isToday) {
        cell.classList.add("day-cell-today");
    }

    if (hasNote) {
        const marker = document.createElement("span");
        marker.className = "day-note-marker";
        cell.appendChild(marker);
    }

    cell.addEventListener("click", () => {
        selectedDateKey = dateKey;
        renderCalendar();
        updateSelectedDayInfo();
    });

    return cell;
}

function renderCalendar() {
    if (!calendarGrid || !calendarTitle) {
        return;
    }

    calendarGrid.innerHTML = "";
    calendarTitle.textContent = `${monthNames[currentMonth]} ${currentYear}`;

    const firstDay = new Date(currentYear, currentMonth, 1);
    const startWeekDay = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();

    for (let i = startWeekDay - 1; i >= 0; i -= 1) {
        const dayNumber = prevMonthDays - i;
        const prevMonthDate = new Date(currentYear, currentMonth, dayNumber);
        const dateKey = formatDateKey(
            prevMonthDate.getFullYear(),
            prevMonthDate.getMonth(),
            prevMonthDate.getDate()
        );
        calendarGrid.appendChild(createDayCell(dayNumber, dateKey, false, false));
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
        const isToday =
            day === now.getDate() &&
            currentMonth === now.getMonth() &&
            currentYear === now.getFullYear();
        const dateKey = formatDateKey(currentYear, currentMonth, day);
        calendarGrid.appendChild(createDayCell(day, dateKey, true, isToday));
    }

    const totalCells = calendarGrid.children.length;
    const remainingCells = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);

    for (let day = 1; day <= remainingCells; day += 1) {
        const nextMonthDate = new Date(currentYear, currentMonth + 1, day);
        const dateKey = formatDateKey(
            nextMonthDate.getFullYear(),
            nextMonthDate.getMonth(),
            nextMonthDate.getDate()
        );
        calendarGrid.appendChild(createDayCell(day, dateKey, false, false));
    }
}

if (calendarGrid) {
    renderCalendar();
    updateSelectedDayInfo();

    prevMonthBtn.addEventListener("click", () => {
        currentMonth -= 1;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear -= 1;
        }
        renderCalendar();
    });

    nextMonthBtn.addEventListener("click", () => {
        currentMonth += 1;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear += 1;
        }
        renderCalendar();
    });

    saveNoteBtn.addEventListener("click", () => {
        const notes = readNotes();
        notes[selectedDateKey] = dayNote.value.trim();
        saveNotes(notes);
        renderCalendar();
        calendarMessage.textContent = "Заметка сохранена.";
    });

    randomIdeaBtn.addEventListener("click", () => {
        const idea = ideaMessages[Math.floor(Math.random() * ideaMessages.length)];
        calendarMessage.textContent = idea;
    });
}
