class TodoApp {
    constructor() {
        this.todos = {
            today: [],
            backburner: [],
            completed: []
        };
        this.currentEditingId = null;
        this.loadTodos();
        this.updateDisplay();
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    addTodo(section, text, estimatedTime = null) {
        const todo = {
            id: this.generateId(),
            text: text.trim(),
            completed: false,
            estimatedTime: estimatedTime,
            createdAt: new Date().toISOString()
        };
        
        this.todos[section].push(todo);
        this.saveTodos();
        this.updateDisplay();
        return todo;
    }

    toggleTodo(section, id) {
        const todo = this.todos[section].find(t => t.id === id);
        if (todo) {
            if (!todo.completed) {
                // Mark as completed and move to completed array
                todo.completed = true;
                todo.completedAt = new Date().toISOString();
                todo.originalSection = section;
                
                // Move to completed array and remove from current section
                this.todos.completed.push(todo);
                this.todos[section] = this.todos[section].filter(t => t.id !== id);
            }
            this.saveTodos();
            this.updateDisplay();
        }
    }

    deleteTodo(section, id) {
        this.todos[section] = this.todos[section].filter(t => t.id !== id);
        this.saveTodos();
        this.updateDisplay();
    }

    editTodo(section, id, newText) {
        const todo = this.todos[section].find(t => t.id === id);
        if (todo) {
            todo.text = newText.trim();
            this.saveTodos();
            this.updateDisplay();
        }
    }

    calculateSectionTime(section) {
        const todos = this.todos[section];
        let totalMinutes = 0;
        
        todos.forEach(todo => {
            if (!todo.completed && todo.estimatedTime) {
                totalMinutes += todo.estimatedTime;
            }
        });

        if (totalMinutes === 0) return '0 hours';
        
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        
        if (hours === 0) return `${minutes} min`;
        if (minutes === 0) return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
        return `${hours}.${Math.round(minutes/60*10)} hours`;
    }

    renderTodos() {
        ['today', 'backburner'].forEach(section => {
            const list = document.getElementById(`${section}-list`);
            const timeElement = document.getElementById(`${section}-time`);
            
            list.innerHTML = '';
            
            this.todos[section].forEach(todo => {
                const li = document.createElement('li');
                li.className = 'todo-item';
                li.innerHTML = `
                    <div class="todo-checkbox ${todo.completed ? 'completed' : ''}" 
                         onclick="app.toggleTodo('${section}', '${todo.id}')"></div>
                    <div class="todo-text ${todo.completed ? 'completed' : ''}"
                         onclick="app.startEdit('${section}', '${todo.id}')">${todo.text}</div>
                    ${todo.estimatedTime ? `<div class="todo-time">${this.formatTime(todo.estimatedTime)}</div>` : ''}
                    <div class="todo-delete" onclick="app.deleteTodo('${section}', '${todo.id}')">×</div>
                `;
                list.appendChild(li);
            });

            timeElement.textContent = this.calculateSectionTime(section);
        });
    }

    formatTime(minutes) {
        if (minutes < 60) return `${minutes} min`;
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        if (mins === 0) return `${hours} hrs`;
        return `${hours}.${Math.round(mins/60*10)} hrs`;
    }

    startEdit(section, id) {
        if (this.currentEditingId) return;
        
        const todo = this.todos[section].find(t => t.id === id);
        if (!todo || todo.completed) return;

        this.currentEditingId = id;
        const todoElements = document.querySelectorAll('.todo-text');
        
        todoElements.forEach(element => {
            if (element.textContent === todo.text) {
                const input = document.createElement('input');
                input.type = 'text';
                input.value = todo.text;
                input.className = 'todo-text editing';
                
                input.addEventListener('blur', () => this.finishEdit(section, id, input.value));
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') input.blur();
                    if (e.key === 'Escape') {
                        this.currentEditingId = null;
                        this.updateDisplay();
                    }
                });
                
                element.parentNode.replaceChild(input, element);
                input.focus();
                input.select();
            }
        });
    }

    finishEdit(section, id, newText) {
        if (newText.trim() && newText.trim() !== '') {
            this.editTodo(section, id, newText);
        }
        this.currentEditingId = null;
        this.updateDisplay();
    }

    showAddInput(section) {
        const list = document.getElementById(`${section}-list`);
        const addButton = list.parentNode.querySelector('.add-item');
        
        if (addButton.querySelector('.new-item-input')) return;

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'new-item-input';
        input.placeholder = 'Enter task name...';
        
        input.addEventListener('blur', () => this.finishAdd(section, input));
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.finishAdd(section, input);
            if (e.key === 'Escape') {
                input.remove();
                addButton.style.display = 'flex';
            }
        });

        addButton.style.display = 'none';
        addButton.parentNode.insertBefore(input, addButton);
        input.focus();
    }

    finishAdd(section, input) {
        // Prevent double execution
        if (input.dataset.processing) return;
        input.dataset.processing = 'true';
        
        const text = input.value.trim();
        if (text) {
            this.addTodo(section, text);
        }
        input.remove();
        const addButton = document.querySelector(`#${section}-list`).parentNode.querySelector('.add-item');
        addButton.style.display = 'flex';
    }

    updateDisplay() {
        this.renderTodos();
    }

    saveTodos() {
        localStorage.setItem('dailyTodos', JSON.stringify(this.todos));
    }

    loadTodos() {
        const saved = localStorage.getItem('dailyTodos');
        if (saved) {
            try {
                this.todos = JSON.parse(saved);
                // Ensure completed array exists for backward compatibility
                if (!this.todos.completed) {
                    this.todos.completed = [];
                }
            } catch (e) {
                console.error('Error loading todos:', e);
                this.todos = { today: [], backburner: [], completed: [] };
            }
        }
    }
}

// Global functions for HTML onclick handlers
function addNewItem(section) {
    app.showAddInput(section);
}

// Initialize app
const app = new TodoApp();

// Handle PWA shortcuts
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get('action') === 'add-today') {
    setTimeout(() => {
        app.showAddInput('today');
    }, 100);
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey) {
        if (e.key === 'n') {
            e.preventDefault();
            app.showAddInput('today');
        }
    }
});

// Auto-save every 30 seconds
setInterval(() => {
    app.saveTodos();
}, 30000);