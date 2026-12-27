// Get saved tasks from the browser, or start with an empty list.
let tasks = JSON.parse(localStorage.getItem("campusTasks")) || [];

// Save the tasks in local storage.
function saveTasks() {
    localStorage.setItem("campusTasks", JSON.stringify(tasks));
}

// Show tasks on the Tasks page.
function renderTasks() {
    const taskList = document.getElementById("taskList");
    if (!taskList) return;

    const emptyState = document.getElementById("emptyState");
    const taskCount = document.getElementById("taskCount");

    taskList.innerHTML = "";

    tasks.forEach(function (task) {
        const item = document.createElement("li");
        item.className = task.completed ? "task-item completed" : "task-item";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Mark task as completed");

        checkbox.addEventListener("change", function () {
            task.completed = checkbox.checked;
            saveTasks();
            renderTasks();
            updateDashboard();
        });

        const taskText = document.createElement("span");
        taskText.textContent = task.name;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function () {
            tasks = tasks.filter(function (currentTask) {
                return currentTask.id !== task.id;
            });
            saveTasks();
            renderTasks();
            updateDashboard();
        });

        item.appendChild(checkbox);
        item.appendChild(taskText);
        item.appendChild(deleteButton);
        taskList.appendChild(item);
    });

    emptyState.hidden = tasks.length > 0;
    taskCount.textContent = tasks.length + (tasks.length === 1 ? " task" : " tasks");
}

// Add a new task when the form is submitted.
const taskForm = document.getElementById("taskForm");

if (taskForm) {
    taskForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const taskInput = document.getElementById("taskInput");
        const taskName = taskInput.value.trim();

        if (taskName === "") return;

        tasks.push({
            id: Date.now(),
            name: taskName,
            completed: false
        });

        saveTasks();
        renderTasks();
        updateDashboard();
        taskForm.reset();
        taskInput.focus();
    });
}

// Update the numbers and progress bar on the Dashboard.
function updateDashboard() {
    const totalElement = document.getElementById("totalTasks");
    if (!totalElement) return;

    const completed = tasks.filter(function (task) {
        return task.completed;
    }).length;

    const total = tasks.length;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("progressPercent").textContent = percentage + "%";
    document.getElementById("progressFill").style.width = percentage + "%";

    document.getElementById("progressMessage").textContent =
        total === 0 ? "Add your first task to get started." :
            percentage === 100 ? "Amazing! All tasks are complete." :
                "Keep going. You're making progress!";
}

// Dark mode: remember the user's choice.
const themeToggle = document.getElementById("themeToggle");

if (themeToggle) {
    if (localStorage.getItem("campusTheme") === "dark") {
        document.body.classList.add("dark");
        themeToggle.textContent = "🔆";
    }

    themeToggle.addEventListener("click", function () {
        document.body.classList.toggle("dark");

        const isDark = document.body.classList.contains("dark");
        localStorage.setItem("campusTheme", isDark ? "dark" : "light");
        themeToggle.textContent = isDark ? "🔆" : "🌙";
    });
}

// Pomodoro timer: 25 minutes.
let timeLeft = 25 * 60;
let timerInterval = null;

function updateTimerDisplay() {
    const timerDisplay = document.getElementById("timerDisplay");
    if (!timerDisplay) return;

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

const startTimer = document.getElementById("startTimer");
const pauseTimer = document.getElementById("pauseTimer");
const resetTimer = document.getElementById("resetTimer");

if (startTimer && pauseTimer && resetTimer) {
    startTimer.addEventListener("click", function () {
        if (timerInterval !== null) return;

        document.getElementById("timerMessage").textContent = "Focus time. You can do it!";

        timerInterval = setInterval(function () {
            timeLeft--;
            updateTimerDisplay();

            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                timerInterval = null;

                let sessions = Number(localStorage.getItem("campusSessions")) || 0;
                sessions++;
                localStorage.setItem("campusSessions", sessions);

                document.getElementById("timerMessage").textContent =
                    "Session complete! Time for a short break.";
                updateSessionCount();
                updateDashboard();
            }
        }, 1000);
    });

    pauseTimer.addEventListener("click", function () {
        clearInterval(timerInterval);
        timerInterval = null;
        document.getElementById("timerMessage").textContent = "Timer paused.";
    });

    resetTimer.addEventListener("click", function () {
        clearInterval(timerInterval);
        timerInterval = null;
        timeLeft = 25 * 60;
        updateTimerDisplay();
        document.getElementById("timerMessage").textContent = "Timer reset. Ready when you are.";
    });
}

// Show the number of completed study sessions.
function updateSessionCount() {
    const sessions = Number(localStorage.getItem("campusSessions")) || 0;

    const plannerSessions = document.getElementById("plannerSessions");
    const dashboardSessions = document.getElementById("studySessions");

    if (plannerSessions) plannerSessions.textContent = sessions;
    if (dashboardSessions) dashboardSessions.textContent = sessions;
}

// Run page setup functions.
renderTasks();
updateDashboard();
updateTimerDisplay();
updateSessionCount();
