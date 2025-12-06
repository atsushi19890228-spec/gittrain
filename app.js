// グローバル変数
let tasks = [];
let completedTasks = new Set();

// LocalStorageのキー
const STORAGE_KEY = 'taskCompletionStatus';

// 初期化
document.addEventListener('DOMContentLoaded', async () => {
    await loadTasks();
    loadCompletedTasks();
    renderTasks();
    updateProgress();
    initializeEventListeners();
});

// タスクデータの読み込み
async function loadTasks() {
    try {
        const response = await fetch('tasks.json');
        tasks = await response.json();
    } catch (error) {
        console.error('タスクデータの読み込みに失敗しました:', error);
        tasks = [];
    }
}

// 完了済みタスクの読み込み
function loadCompletedTasks() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        completedTasks = new Set(JSON.parse(saved));
    }
}

// 完了済みタスクの保存
function saveCompletedTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...completedTasks]));
}

// イベントリスナーの初期化
function initializeEventListeners() {
    // 検索
    document.getElementById('search-input').addEventListener('input', filterTasks);

    // フィルター
    document.getElementById('frequency-filter').addEventListener('change', filterTasks);
    document.getElementById('status-filter').addEventListener('change', filterTasks);

    // ボタン
    document.getElementById('reset-btn').addEventListener('click', resetProgress);
    document.getElementById('export-btn').addEventListener('click', exportProgress);
}

// タスクの表示
function renderTasks(filteredTasks = tasks) {
    const taskList = document.getElementById('task-list');

    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🔍</div>
                <div class="empty-state-text">該当する業務が見つかりません</div>
            </div>
        `;
        return;
    }

    taskList.innerHTML = filteredTasks.map(task => {
        const isCompleted = completedTasks.has(task.id);
        return `
            <div class="task-item ${isCompleted ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-header">
                    <input
                        type="checkbox"
                        class="task-checkbox"
                        data-task-id="${task.id}"
                        ${isCompleted ? 'checked' : ''}
                    >
                    <div class="task-title">
                        <h3>
                            <span class="task-id">No.${task.id}</span>
                            ${task.name}
                            <span class="task-frequency">${task.frequency}</span>
                        </h3>
                        <p class="task-description">${task.description}</p>
                    </div>
                </div>
                <div class="task-details">
                    ${task.tools !== 'ー' ? `
                        <div class="detail-item">
                            <div class="detail-label">使用ツール</div>
                            <div class="detail-value">${task.tools}</div>
                        </div>
                    ` : ''}
                    ${task.approver !== 'ー' && task.approver ? `
                        <div class="detail-item">
                            <div class="detail-label">承認者・報告先</div>
                            <div class="detail-value">${task.approver}</div>
                        </div>
                    ` : ''}
                    ${task.storage ? `
                        <div class="detail-item">
                            <div class="detail-label">保存先</div>
                            <div class="detail-value">
                                <a href="${task.storage}" target="_blank" rel="noopener noreferrer">リンクを開く</a>
                            </div>
                        </div>
                    ` : ''}
                    ${task.notes ? `
                        <div class="detail-item">
                            <div class="detail-label">注意点・特記事項</div>
                            <div class="detail-value">${task.notes}</div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');

    // チェックボックスのイベントリスナーを追加
    document.querySelectorAll('.task-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', handleCheckboxChange);
    });
}

// チェックボックスの変更処理
function handleCheckboxChange(event) {
    const taskId = parseInt(event.target.dataset.taskId);
    const taskItem = event.target.closest('.task-item');

    if (event.target.checked) {
        completedTasks.add(taskId);
        taskItem.classList.add('completed');
    } else {
        completedTasks.delete(taskId);
        taskItem.classList.remove('completed');
    }

    saveCompletedTasks();
    updateProgress();
}

// 進捗の更新
function updateProgress() {
    const total = tasks.length;
    const completed = completedTasks.size;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    document.getElementById('progress-text').textContent = `${completed} / ${total} 完了`;
    document.getElementById('progress-percentage').textContent = `${percentage}%`;
    document.getElementById('progress-fill').style.width = `${percentage}%`;
}

// フィルタリング
function filterTasks() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    const frequencyFilter = document.getElementById('frequency-filter').value;
    const statusFilter = document.getElementById('status-filter').value;

    let filtered = tasks;

    // 検索フィルター
    if (searchTerm) {
        filtered = filtered.filter(task =>
            task.name.toLowerCase().includes(searchTerm) ||
            task.description.toLowerCase().includes(searchTerm)
        );
    }

    // 頻度フィルター
    if (frequencyFilter) {
        filtered = filtered.filter(task =>
            task.frequency.includes(frequencyFilter)
        );
    }

    // 状態フィルター
    if (statusFilter === 'completed') {
        filtered = filtered.filter(task => completedTasks.has(task.id));
    } else if (statusFilter === 'incomplete') {
        filtered = filtered.filter(task => !completedTasks.has(task.id));
    }

    renderTasks(filtered);
}

// 進捗のリセット
function resetProgress() {
    if (confirm('すべてのチェックをリセットしますか？この操作は取り消せません。')) {
        completedTasks.clear();
        saveCompletedTasks();
        renderTasks();
        updateProgress();
    }
}

// 進捗のエクスポート
function exportProgress() {
    const total = tasks.length;
    const completed = completedTasks.size;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    let exportText = '業務習得チェックリスト - 進捗レポート\n';
    exportText += '='.repeat(50) + '\n\n';
    exportText += `作成日時: ${new Date().toLocaleString('ja-JP')}\n`;
    exportText += `総業務数: ${total}\n`;
    exportText += `習得済み: ${completed}\n`;
    exportText += `未習得: ${total - completed}\n`;
    exportText += `進捗率: ${percentage}%\n\n`;

    exportText += '習得済み業務一覧\n';
    exportText += '-'.repeat(50) + '\n';

    const completedTasksList = tasks.filter(task => completedTasks.has(task.id));
    if (completedTasksList.length > 0) {
        completedTasksList.forEach(task => {
            exportText += `No.${task.id}: ${task.name} (${task.frequency})\n`;
            exportText += `  ${task.description}\n\n`;
        });
    } else {
        exportText += '習得済みの業務はありません\n\n';
    }

    exportText += '未習得業務一覧\n';
    exportText += '-'.repeat(50) + '\n';

    const incompleteTasksList = tasks.filter(task => !completedTasks.has(task.id));
    if (incompleteTasksList.length > 0) {
        incompleteTasksList.forEach(task => {
            exportText += `No.${task.id}: ${task.name} (${task.frequency})\n`;
            exportText += `  ${task.description}\n\n`;
        });
    } else {
        exportText += 'すべての業務を習得しました！\n\n';
    }

    // テキストファイルとしてダウンロード
    const blob = new Blob([exportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `業務習得進捗_${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
}
