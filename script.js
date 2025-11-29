// Todo Manager
class TodoManager {
    constructor() {
        this.todos = this.loadTodos();
        this.currentView = 'list';
        this.currentFilter = 'all';
        this.currentDate = new Date();
        this.editingTodoId = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.render();
        this.setTodayDate();
    }

    setupEventListeners() {
        // Add todo
        document.getElementById('addBtn').addEventListener('click', () => this.addTodo());
        document.getElementById('todoInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // View toggle
        document.querySelectorAll('.toggle-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchView(e.target.dataset.view));
        });

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });

        // Calendar navigation
        document.getElementById('prevMonth').addEventListener('click', () => this.changeMonth(-1));
        document.getElementById('nextMonth').addEventListener('click', () => this.changeMonth(1));

        // Modal
        document.getElementById('saveEdit').addEventListener('click', () => this.saveEdit());
        document.getElementById('cancelEdit').addEventListener('click', () => this.closeModal());
    }

    // Local Storage
    loadTodos() {
        const stored = localStorage.getItem('todos');
        return stored ? JSON.parse(stored) : [];
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    // Todo CRUD
    addTodo() {
        const input = document.getElementById('todoInput');
        const dateInput = document.getElementById('todoDate');
        const text = input.value.trim();
        
        if (!text) {
            alert('할 일을 입력해주세요!');
            return;
        }

        const date = dateInput.value || this.formatDate(new Date());

        const todo = {
            id: Date.now(),
            text: text,
            date: date,
            completed: false
        };

        this.todos.push(todo);
        this.saveTodos();
        input.value = '';
        dateInput.value = '';
        this.render();
    }

    editTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (!todo) return;

        this.editingTodoId = id;
        document.getElementById('editInput').value = todo.text;
        document.getElementById('editDate').value = todo.date;
        document.getElementById('editModal').classList.add('active');
    }

    saveEdit() {
        const text = document.getElementById('editInput').value.trim();
        const date = document.getElementById('editDate').value;

        if (!text) {
            alert('할 일을 입력해주세요!');
            return;
        }

        const todo = this.todos.find(t => t.id === this.editingTodoId);
        if (todo) {
            todo.text = text;
            todo.date = date;
            this.saveTodos();
            this.render();
        }

        this.closeModal();
    }

    deleteTodo(id) {
        if (confirm('정말 삭제하시겠습니까?')) {
            this.todos = this.todos.filter(t => t.id !== id);
            this.saveTodos();
            this.render();
        }
    }

    closeModal() {
        document.getElementById('editModal').classList.remove('active');
        this.editingTodoId = null;
    }

    // View Management
    switchView(view) {
        this.currentView = view;
        
        // Update buttons
        document.querySelectorAll('.toggle-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === view);
        });

        // Update views
        document.getElementById('listView').classList.toggle('active', view === 'list');
        document.getElementById('calendarView').classList.toggle('active', view === 'calendar');

        this.render();
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });

        this.render();
    }

    // Render
    render() {
        if (this.currentView === 'list') {
            this.renderList();
        } else {
            this.renderCalendar();
        }
    }

    renderList() {
        const list = document.getElementById('todoList');
        const filteredTodos = this.getFilteredTodos();

        if (filteredTodos.length === 0) {
            list.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📝</div>
                    <div class="empty-state-text">할 일이 없습니다</div>
                </div>
            `;
            return;
        }

        list.innerHTML = filteredTodos.map(todo => `
            <li class="todo-item" data-id="${todo.id}">
                <div class="todo-content">
                    <div class="todo-text">${this.escapeHtml(todo.text)}</div>
                    <div class="todo-date">📅 ${this.formatDateKorean(todo.date)}</div>
                </div>
                <div class="todo-actions">
                    <button class="btn-edit" onclick="todoManager.editTodo(${todo.id})">수정</button>
                    <button class="btn-delete" onclick="todoManager.deleteTodo(${todo.id})">삭제</button>
                </div>
            </li>
        `).join('');
    }

    renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();

        // Update header
        document.getElementById('currentMonth').textContent = 
            `${year}년 ${month + 1}월`;

        const calendar = document.getElementById('calendar');
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const prevLastDay = new Date(year, month, 0);
        
        const firstDayOfWeek = firstDay.getDay();
        const lastDate = lastDay.getDate();
        const prevLastDate = prevLastDay.getDate();

        let html = '';

        // Day headers
        const dayHeaders = ['일', '월', '화', '수', '목', '금', '토'];
        dayHeaders.forEach(day => {
            html += `<div class="calendar-day-header">${day}</div>`;
        });

        // Previous month days
        for (let i = firstDayOfWeek - 1; i >= 0; i--) {
            html += `<div class="calendar-day other-month">
                <div class="day-number">${prevLastDate - i}</div>
            </div>`;
        }

        // Current month days
        const today = new Date();
        for (let day = 1; day <= lastDate; day++) {
            const dateStr = this.formatDate(new Date(year, month, day));
            const dayTodos = this.todos.filter(t => t.date === dateStr);
            const isToday = today.getFullYear() === year && 
                          today.getMonth() === month && 
                          today.getDate() === day;

            html += `
                <div class="calendar-day ${isToday ? 'today' : ''}" data-date="${dateStr}">
                    <div class="day-number">${day}</div>
                    <div class="day-todos">
                        ${dayTodos.map(todo => `
                            <div class="day-todo-item" title="${this.escapeHtml(todo.text)}">
                                ${this.escapeHtml(todo.text)}
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        // Next month days
        const totalCells = firstDayOfWeek + lastDate;
        const remainingCells = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
        for (let day = 1; day <= remainingCells; day++) {
            html += `<div class="calendar-day other-month">
                <div class="day-number">${day}</div>
            </div>`;
        }

        calendar.innerHTML = html;
    }

    // Helpers
    getFilteredTodos() {
        const today = this.formatDate(new Date());
        
        switch (this.currentFilter) {
            case 'today':
                return this.todos.filter(t => t.date === today);
            case 'upcoming':
                return this.todos.filter(t => t.date >= today).sort((a, b) => 
                    a.date.localeCompare(b.date));
            default:
                return this.todos.sort((a, b) => a.date.localeCompare(b.date));
        }
    }

    formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    formatDateKorean(dateStr) {
        const [year, month, day] = dateStr.split('-');
        return `${year}년 ${parseInt(month)}월 ${parseInt(day)}일`;
    }

    setTodayDate() {
        document.getElementById('todoDate').value = this.formatDate(new Date());
    }

    changeMonth(delta) {
        this.currentDate.setMonth(this.currentDate.getMonth() + delta);
        this.renderCalendar();
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize
let todoManager;
document.addEventListener('DOMContentLoaded', () => {
    todoManager = new TodoManager();
});

