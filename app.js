// Kanban Board Application
class KanbanApp {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentEditingTaskId = null;
        this.initEventListeners();
        this.renderAllTasks();
    }

    // Load tasks from localStorage
    loadTasks() {
        const tasksJson = localStorage.getItem('kanban_tasks');
        return tasksJson ? JSON.parse(tasksJson) : [];
    }

    // Save tasks to localStorage
    saveTasks() {
        localStorage.setItem('kanban_tasks', JSON.stringify(this.tasks));
    }

    // Generate unique ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Initialize event listeners
    initEventListeners() {
        // Add task button
        document.getElementById('addTaskBtn').addEventListener('click', () => this.addTask());

        // Enter key to add task
        document.getElementById('taskInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });

        // Edit modal buttons
        document.getElementById('saveEditBtn').addEventListener('click', () => this.saveEdit());
        document.getElementById('cancelEditBtn').addEventListener('click', () => this.closeEditModal());

        // Close modal on outside click
        document.getElementById('editModal').addEventListener('click', (e) => {
            if (e.target.id === 'editModal') {
                this.closeEditModal();
            }
        });

        // Enter key to save edit
        document.getElementById('editTaskInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.saveEdit();
            }
        });

        // Setup drag and drop for all task lists
        document.querySelectorAll('.task-list').forEach(list => {
            list.addEventListener('dragover', (e) => this.handleDragOver(e));
            list.addEventListener('drop', (e) => this.handleDrop(e));
            list.addEventListener('dragenter', (e) => this.handleDragEnter(e));
            list.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        });
    }

    // Add new task
    addTask() {
        const input = document.getElementById('taskInput');
        const prioritySelect = document.getElementById('prioritySelect');
        const text = input.value.trim();

        if (!text) {
            alert('タスクを入力してください');
            return;
        }

        const task = {
            id: this.generateId(),
            text: text,
            status: prioritySelect.value,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.renderTask(task);
        this.updateTaskCount(task.status);

        // Clear input
        input.value = '';
        input.focus();
    }

    // Render a single task
    renderTask(task) {
        const taskCard = document.createElement('div');
        taskCard.className = 'task-card';
        taskCard.draggable = true;
        taskCard.dataset.taskId = task.id;

        const createdDate = new Date(task.createdAt);
        const timestamp = this.formatDate(createdDate);

        taskCard.innerHTML = `
            <div class="task-content">
                <div class="task-text">${this.escapeHtml(task.text)}</div>
                <div class="task-actions">
                    <button class="task-btn edit-btn" onclick="kanbanApp.editTask('${task.id}')" title="編集">✏️</button>
                    <button class="task-btn delete-btn" onclick="kanbanApp.deleteTask('${task.id}')" title="削除">🗑️</button>
                </div>
            </div>
            <div class="task-timestamp">${timestamp}</div>
        `;

        // Add drag event listeners
        taskCard.addEventListener('dragstart', (e) => this.handleDragStart(e));
        taskCard.addEventListener('dragend', (e) => this.handleDragEnd(e));

        const taskList = document.getElementById(task.status);
        taskList.appendChild(taskCard);
    }

    // Render all tasks
    renderAllTasks() {
        // Clear all task lists
        document.querySelectorAll('.task-list').forEach(list => {
            list.innerHTML = '';
        });

        // Render tasks
        this.tasks.forEach(task => {
            this.renderTask(task);
        });

        // Update all counts
        ['todo_h', 'todo_m', 'todo_l', 'doing', 'waiting', 'done'].forEach(status => {
            this.updateTaskCount(status);
        });
    }

    // Edit task
    editTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        this.currentEditingTaskId = taskId;
        document.getElementById('editTaskInput').value = task.text;
        document.getElementById('editModal').classList.add('show');
        document.getElementById('editTaskInput').focus();
    }

    // Save edited task
    saveEdit() {
        const newText = document.getElementById('editTaskInput').value.trim();

        if (!newText) {
            alert('タスクを入力してください');
            return;
        }

        const task = this.tasks.find(t => t.id === this.currentEditingTaskId);
        if (task) {
            task.text = newText;
            this.saveTasks();
            this.renderAllTasks();
        }

        this.closeEditModal();
    }

    // Close edit modal
    closeEditModal() {
        document.getElementById('editModal').classList.remove('show');
        this.currentEditingTaskId = null;
    }

    // Delete task
    deleteTask(taskId) {
        if (!confirm('このタスクを削除してもよろしいですか？')) {
            return;
        }

        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        const status = task.status;
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.saveTasks();

        const taskCard = document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskCard) {
            taskCard.remove();
        }

        this.updateTaskCount(status);
    }

    // Update task count for a column
    updateTaskCount(status) {
        const count = this.tasks.filter(t => t.status === status).length;
        const column = document.querySelector(`[data-status="${status}"]`);
        if (column) {
            const countElement = column.querySelector('.task-count');
            countElement.textContent = count;
        }
    }

    // Drag and drop handlers
    handleDragStart(e) {
        e.target.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', e.target.innerHTML);
        e.dataTransfer.setData('taskId', e.target.dataset.taskId);
    }

    handleDragEnd(e) {
        e.target.classList.remove('dragging');
    }

    handleDragOver(e) {
        if (e.preventDefault) {
            e.preventDefault();
        }
        e.dataTransfer.dropEffect = 'move';
        return false;
    }

    handleDragEnter(e) {
        if (e.target.classList.contains('task-list')) {
            e.target.classList.add('drag-over');
        }
    }

    handleDragLeave(e) {
        if (e.target.classList.contains('task-list')) {
            e.target.classList.remove('drag-over');
        }
    }

    handleDrop(e) {
        if (e.stopPropagation) {
            e.stopPropagation();
        }
        e.preventDefault();

        const taskList = e.target.closest('.task-list');
        if (!taskList) return;

        taskList.classList.remove('drag-over');

        const taskId = e.dataTransfer.getData('taskId');
        const newStatus = taskList.id;

        // Update task status
        const task = this.tasks.find(t => t.id === taskId);
        if (task && task.status !== newStatus) {
            const oldStatus = task.status;
            task.status = newStatus;
            this.saveTasks();

            // Update UI
            const taskCard = document.querySelector(`[data-task-id="${taskId}"]`);
            if (taskCard) {
                taskCard.remove();
                this.renderTask(task);
                this.updateTaskCount(oldStatus);
                this.updateTaskCount(newStatus);
            }
        }

        return false;
    }

    // Utility functions
    formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}/${month}/${day} ${hours}:${minutes}`;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app when DOM is loaded
let kanbanApp;
document.addEventListener('DOMContentLoaded', () => {
    kanbanApp = new KanbanApp();
});
