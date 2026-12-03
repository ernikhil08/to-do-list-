// FocusFlow — To-Do List Application

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const toast = document.getElementById("toast");

let tasks = loadTasks();
let activeFilter = "all";
let toastTimer;

// Display current date
document.getElementById("todayDate").textContent =
  new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });

// Load saved tasks
function loadTasks() {
  try {
    return JSON.parse(
      localStorage.getItem("focusflowTasks")
    ) || [];
  } catch (error) {
    console.error("Could not load saved tasks:", error);
    return [];
  }
}

// Save tasks in Local Storage
function saveTasks() {
  localStorage.setItem(
    "focusflowTasks",
    JSON.stringify(tasks)
  );
}

// Show notification
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 1900);
}

// Add a new task
function addTask(text) {
  const cleanText = text.trim();

  if (!cleanText) {
    showToast("Please write a task first.");
    return;
  }

  tasks.unshift({
    id: (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : String(Date.now() + Math.random()),

    text: cleanText,
    completed: false
  });

  saveTasks();
  renderTasks();

  showToast("Task added. You've got this!");
}

// Mark task as completed or active
function toggleTask(id) {
  tasks = tasks.map(task =>
    task.id === id
      ? { ...task, completed: !task.completed }
      : task
  );

  saveTasks();
  renderTasks();
}

// Delete an individual task
function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);

  saveTasks();
  renderTasks();

  showToast("Task removed.");
}

// Clear all completed tasks
function clearCompletedTasks() {
  const before = tasks.length;

  tasks = tasks.filter(task => !task.completed);

  if (tasks.length === before) {
    showToast("There are no completed tasks to clear.");
    return;
  }

  saveTasks();
  renderTasks();

  showToast("Completed tasks cleared.");
}

// Filter tasks
function getVisibleTasks() {
  if (activeFilter === "active") {
    return tasks.filter(task => !task.completed);
  }

  if (activeFilter === "completed") {
    return tasks.filter(task => task.completed);
  }

  return tasks;
}

// Create a task element
function createTaskElement(task) {
  const item = document.createElement("li");

  item.className = `task-item${
    task.completed ? " done" : ""
  }`;

  // Checkbox
  const checkbox = document.createElement("input");

  checkbox.type = "checkbox";
  checkbox.className = "task-check";
  checkbox.checked = task.completed;

  checkbox.setAttribute(
    "aria-label",
    task.completed
      ? "Mark task as active"
      : "Mark task as completed"
  );

  checkbox.addEventListener("change", () => {
    toggleTask(task.id);
  });

  // Task text
  const taskText = document.createElement("span");

  taskText.className = "task-text";
  taskText.textContent = task.text;

  // Delete button
  const deleteButton = document.createElement("button");

  deleteButton.type = "button";
  deleteButton.className = "delete-button";
  deleteButton.innerHTML = "&times;";

  deleteButton.setAttribute(
    "aria-label",
    "Delete task"
  );

  deleteButton.addEventListener("click", () => {
    deleteTask(task.id);
  });

  item.append(checkbox, taskText, deleteButton);

  return item;
}

// Update task counters and progress
function updateSummary() {
  const completed = tasks.filter(
    task => task.completed
  ).length;

  const active = tasks.length - completed;

  const percent = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  document.getElementById("allCount").textContent =
    tasks.length;

  document.getElementById("activeCount").textContent =
    active;

  document.getElementById("completedCount").textContent =
    completed;

  document.getElementById("progressValue").textContent =
    `${percent}%`;

  document.getElementById("progressRing")
    .style.setProperty("--progress", `${percent}%`);

  document.getElementById("remainingText").textContent =
    active === 0
      ? (tasks.length
          ? "Amazing work — everything is complete!"
          : "Ready when you are.")
      : `${active} task${active === 1 ? "" : "s"} left to go.`;
}

// Display tasks on the screen
function renderTasks() {
  taskList.replaceChildren();

  const visibleTasks = getVisibleTasks();

  visibleTasks.forEach(task => {
    taskList.appendChild(
      createTaskElement(task)
    );
  });

  emptyState.hidden = visibleTasks.length > 0;

  updateSummary();
}

// Form submit event
taskForm.addEventListener("submit", event => {
  event.preventDefault();

  addTask(taskInput.value);

  taskInput.value = "";
  taskInput.focus();
});

// Filter button events
document.querySelectorAll(".filter").forEach(button => {

  button.addEventListener("click", () => {

    activeFilter = button.dataset.filter;

    document.querySelectorAll(".filter")
      .forEach(filter => {
        filter.classList.remove("active");
      });

    button.classList.add("active");

    renderTasks();
  });

});

// Clear completed button event
document.getElementById("clearCompleted")
  .addEventListener("click", clearCompletedTasks);

// Initial display
renderTasks();