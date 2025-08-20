class CompletedTasksApp {
    constructor() {
        this.completedTasks = [];
        this.loadTodos();
        this.updateDisplay();
    }

    loadTodos() {
        const saved = localStorage.getItem('dailyTodos');
        if (saved) {
            try {
                const todos = JSON.parse(saved);
                this.completedTasks = todos.completed || [];
            } catch (e) {
                console.error('Error loading todos:', e);
                this.completedTasks = [];
            }
        }
    }

    formatDate(isoString) {
        const date = new Date(isoString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) {
            return `Today at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
        } else if (diffDays === 1) {
            return `Yesterday at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
        } else if (diffDays < 7) {
            return `${diffDays} days ago`;
        } else {
            return date.toLocaleDateString();
        }
    }

    formatTime(minutes) {
        if (!minutes) return '';
        if (minutes < 60) return `${minutes} min`;
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        if (mins === 0) return `${hours} hrs`;
        return `${hours}.${Math.round(mins/60*10)} hrs`;
    }

    renderCompletedTasks() {
        const list = document.getElementById('completed-list');
        const countElement = document.getElementById('completed-count');
        const emptyState = document.getElementById('empty-state');
        
        list.innerHTML = '';
        
        if (this.completedTasks.length === 0) {
            emptyState.style.display = 'block';
            countElement.textContent = '0 tasks';
            return;
        }

        emptyState.style.display = 'none';
        countElement.textContent = `${this.completedTasks.length} task${this.completedTasks.length === 1 ? '' : 's'}`;

        // Sort by completion date (most recent first)
        const sortedTasks = [...this.completedTasks].sort((a, b) => 
            new Date(b.completedAt) - new Date(a.completedAt)
        );

        sortedTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = 'todo-item completed-item';
            
            const sectionBadge = task.originalSection === 'today' ? '📅' : '🔥';
            const timeDisplay = task.estimatedTime ? 
                `<div class="todo-time">${this.formatTime(task.estimatedTime)}</div>` : '';
            
            li.innerHTML = `
                <div class="todo-checkbox completed"></div>
                <div class="todo-content">
                    <div class="todo-text completed">${task.text}</div>
                    <div class="completion-info">
                        <span class="section-badge">${sectionBadge}</span>
                        <span class="completion-date">${this.formatDate(task.completedAt)}</span>
                    </div>
                </div>
                ${timeDisplay}
                <div class="todo-delete" onclick="completedApp.deleteCompletedTask('${task.id}')">×</div>
            `;
            list.appendChild(li);
        });
    }

    deleteCompletedTask(id) {
        this.completedTasks = this.completedTasks.filter(task => task.id !== id);
        this.saveTodos();
        this.updateDisplay();
    }

    saveTodos() {
        const saved = localStorage.getItem('dailyTodos');
        if (saved) {
            try {
                const todos = JSON.parse(saved);
                todos.completed = this.completedTasks;
                localStorage.setItem('dailyTodos', JSON.stringify(todos));
            } catch (e) {
                console.error('Error saving todos:', e);
            }
        }
    }

    updateDisplay() {
        this.renderCompletedTasks();
    }
}

// Initialize app
const completedApp = new CompletedTasksApp();