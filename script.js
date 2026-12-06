
// =================================
// 1. GET HTML ELEMENTS
// =================================

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const dateInput = document.getElementById("dateInput");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const submitBtn = document.getElementById("submitBtn");

// =================================
// 2. APPLICATION STATE
// =================================

let tasks = loadFromLocalStorage();

let currentFilter = "All";
let editingTaskId = null;

// =================================
// 3. LOAD DATA FROM LOCAL STORAGE
// =================================

function loadFromLocalStorage() {
    try {
        const savedTasks = localStorage.getItem("myTasks");
        const parsedTasks = savedTasks
            ? JSON.parse(savedTasks)
            : [];

        return Array.isArray(parsedTasks)
            ? parsedTasks
            : [];

    } catch (error) {
        console.error("Unable to load tasks:", error);
        return [];
    }
}

// =================================
// 4. SAVE DATA TO LOCAL STORAGE
// =================================

function saveToLocalStorage() {
    localStorage.setItem(
        "myTasks",
        JSON.stringify(tasks)
    );
}

// =================================
// 5. CREATE TASK
// =================================

taskForm.addEventListener("submit", function(e) {

    e.preventDefault();

    const title = taskInput.value.trim();
    const category = categoryInput.value;
    const dueDate = dateInput.value;

    if (!title) {
        alert("Please enter a task!");
        return;
    }

    if (editingTaskId !== null) {

        // UPDATE TASK

        tasks = tasks.map(task => {

            if (task.id === editingTaskId) {
                return {
                    ...task,
                    title,
                    category,
                    dueDate
                };
            }

            return task;
        });

        editingTaskId = null;
        submitBtn.textContent = "Add Task";

    } else {

        // CREATE NEW TASK

        const newTask = {
            id: crypto.randomUUID(),
            title: title,
            category: category,
            dueDate: dueDate,
            completed: false
        };

        tasks.unshift(newTask);
    }

    saveToLocalStorage();

    taskForm.reset();

    renderTasks();
});

// =================================
// 6. READ / DISPLAY TASKS
// =================================

function renderTasks() {

    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();

    const filteredTasks = tasks.filter(task => {

        const matchesSearch =
            task.title.toLowerCase().includes(searchText);

        const matchesFilter =
            currentFilter === "All" ||
            (currentFilter === "Active" && !task.completed) ||
            (currentFilter === "Completed" && task.completed);

        return matchesSearch && matchesFilter;
    });

    document.getElementById("emptyMessage").style.display =
        filteredTasks.length === 0 ? "block" : "none";

    filteredTasks.forEach(task => {

        const taskElement = document.createElement("div");

        taskElement.className = "task-item";

        if (task.completed) {
            taskElement.classList.add("completed");
        }

        // Build elements safely without HTML injection

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Complete task");

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const details = document.createElement("p");

        details.textContent =
            task.category + " | Due: " +
            (task.dueDate || "Not set");

        const category = document.createElement("span");
        category.className = "category";
        category.textContent = task.category;

        info.append(title, details, category);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editBtn = document.createElement("button");
        editBtn.className = "edit-btn";
        editBtn.textContent = "Edit";

        editBtn.addEventListener("click", () => {
            editTask(task.id);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", () => {
            deleteTask(task.id);
        });

        actions.append(editBtn, deleteBtn);

        taskElement.append(checkbox, info, actions);

        taskList.appendChild(taskElement);
    });

    updateStatistics();
}

// =================================
// 7. UPDATE TASK
// =================================

function editTask(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    taskInput.value = task.title;
    categoryInput.value = task.category;
    dateInput.value = task.dueDate;

    editingTaskId = id;

    submitBtn.textContent = "Update Task";

    taskInput.focus();
}

// =================================
// 8. DELETE TASK
// =================================

function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    tasks = tasks.filter(task => task.id !== id);

    if (editingTaskId === id) {
        editingTaskId = null;
        taskForm.reset();
        submitBtn.textContent = "Add Task";
    }

    saveToLocalStorage();

    renderTasks();
}

// =================================
// 9. MARK TASK AS COMPLETED
// =================================

function toggleTask(id) {

    tasks = tasks.map(task => {

        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveToLocalStorage();

    renderTasks();
}

// =================================
// 10. FILTER TASKS
// =================================

document.querySelectorAll(".filter-btn")
    .forEach(button => {

        button.addEventListener("click", function() {

            document.querySelectorAll(".filter-btn")
                .forEach(btn => btn.classList.remove("active"));

            this.classList.add("active");

            currentFilter = this.dataset.filter;

            renderTasks();
        });
    });

// =================================
// 11. SEARCH TASKS
// =================================

searchInput.addEventListener("input", function() {

    renderTasks();

});

// =================================
// 12. DASHBOARD STATISTICS
// =================================

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const active = total - completed;

    document.getElementById("totalTasks")
        .textContent = total;

    document.getElementById("activeTasks")
        .textContent = active;

    document.getElementById("completedTasks")
        .textContent = completed;
}

// =================================
// 13. INITIALIZE APPLICATION
// =================================

renderTasks();
