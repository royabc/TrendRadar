// 任务数据结构
let tasks = [];

// DOM 元素
const taskInput = document.getElementById('taskInput');
const urgencySelect = document.getElementById('urgency');
const importanceSelect = document.getElementById('importance');
const addTaskBtn = document.getElementById('addTask');
const clearAllBtn = document.getElementById('clearAll');
const quadrantViewBtn = document.getElementById('quadrantView');
const listViewBtn = document.getElementById('listView');
const quadrantViewContainer = document.getElementById('quadrantViewContainer');
const listViewContainer = document.getElementById('listViewContainer');
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');

// 象限映射
const quadrantMap = {
    'important-urgent': 'q1',
    'important-notUrgent': 'q2',
    'notImportant-urgent': 'q3',
    'notImportant-notUrgent': 'q4'
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    renderTasks();
    updateStats();
});

// 添加任务
addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

// 清空所有任务
clearAllBtn.addEventListener('click', () => {
    if (confirm('确定要清空所有任务吗？')) {
        tasks = [];
        saveTasks();
        renderTasks();
        updateStats();
    }
});

// 视图切换
quadrantViewBtn.addEventListener('click', () => {
    quadrantViewBtn.classList.add('active');
    listViewBtn.classList.remove('active');
    quadrantViewContainer.classList.add('active');
    listViewContainer.classList.remove('active');
});

listViewBtn.addEventListener('click', () => {
    listViewBtn.classList.add('active');
    quadrantViewBtn.classList.remove('active');
    listViewContainer.classList.add('active');
    quadrantViewContainer.classList.remove('active');
});

// 添加任务函数
function addTask() {
    const text = taskInput.value.trim();
    if (!text) {
        alert('请输入任务内容！');
        return;
    }

    const urgency = urgencySelect.value;
    const importance = importanceSelect.value;
    
    const task = {
        id: Date.now(),
        text: text,
        urgency: urgency,
        importance: importance,
        completed: false,
        createdAt: new Date().toLocaleString('zh-CN')
    };

    tasks.push(task);
    taskInput.value = '';
    saveTasks();
    renderTasks();
    updateStats();
}

// 删除任务
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
    updateStats();
}

// 切换完成状态
function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// 获取象限
function getQuadrant(urgency, importance) {
    return quadrantMap[`${importance}-${urgency}`];
}

// 渲染任务
function renderTasks() {
    // 清空所有列表
    document.querySelectorAll('.task-list').forEach(list => {
        list.innerHTML = '';
    });

    if (tasks.length === 0) {
        // 显示空状态
        showEmptyState();
        return;
    }

    // 排序：未完成的在前，已完成的在后
    const sortedTasks = [...tasks].sort((a, b) => {
        if (a.completed !== b.completed) {
            return a.completed ? 1 : -1;
        }
        return b.id - a.id; // 新任务在前
    });

    // 四象限视图
    const quadrantLists = {
        q1: document.querySelector('[data-quadrant="q1"]'),
        q2: document.querySelector('[data-quadrant="q2"]'),
        q3: document.querySelector('[data-quadrant="q3"]'),
        q4: document.querySelector('[data-quadrant="q4"]')
    };

    // 完整列表
    const fullList = document.getElementById('fullList');

    sortedTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        
        // 添加到对应象限
        const quadrant = getQuadrant(task.urgency, task.importance);
        quadrantLists[quadrant].appendChild(taskElement.cloneNode(true));
        
        // 添加到完整列表
        fullList.appendChild(taskElement);
    });

    // 为克隆的元素重新绑定事件
    bindTaskEvents();
}

// 创建任务元素
function createTaskElement(task) {
    const div = document.createElement('div');
    div.className = `task-item ${task.completed ? 'completed' : ''}`;
    div.dataset.id = task.id;

    div.innerHTML = `
        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
        <div class="task-content">
            <div class="task-text">${escapeHtml(task.text)}</div>
            <div class="task-time">创建于：${task.createdAt}</div>
        </div>
        <button class="delete-btn">删除</button>
    `;

    return div;
}

// 绑定事件
function bindTaskEvents() {
    document.querySelectorAll('.task-item').forEach(item => {
        const id = parseInt(item.dataset.id);
        
        const checkbox = item.querySelector('.task-checkbox');
        checkbox.addEventListener('change', () => toggleComplete(id));
        
        const deleteBtn = item.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => deleteTask(id));
    });
}

// 更新统计
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    
    totalTasksEl.textContent = `总任务：${total}`;
    completedTasksEl.textContent = `已完成：${completed}`;
}

// 显示空状态
function showEmptyState() {
    const emptyMessage = '<div class="empty-state">暂无任务，添加一个开始吧！</div>';
    
    document.querySelectorAll('.task-list').forEach(list => {
        list.innerHTML = emptyMessage;
    });
}

// 保存到 localStorage
function saveTasks() {
    localStorage.setItem('todoTasks', JSON.stringify(tasks));
}

// 从 localStorage 加载
function loadTasks() {
    const saved = localStorage.getItem('todoTasks');
    if (saved) {
        tasks = JSON.parse(saved);
    }
}

// HTML 转义
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
