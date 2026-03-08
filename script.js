// ToDoアイテムを管理するクラス
class ToDoApp {
    constructor() {
        // DOM要素の取得
        this.todoInput = document.getElementById('todoInput');
        this.addBtn = document.getElementById('addBtn');
        this.todoList = document.getElementById('todoList');
        this.clearBtn = document.getElementById('clearBtn');
        this.totalCountSpan = document.getElementById('totalCount');
        this.completeCountSpan = document.getElementById('completeCount');

        // ToDoデータを保存する配列
        this.todos = [];

        // 現在のフィルター状態
        this.currentFilter = 'all';

        // ローカルストレージのキー
        this.storageKey = 'todos';

        // 初期化処理
        this.init();
    }

    // 初期化
    init() {
        // ローカルストレージからToDoを読み込む
        this.loadFromStorage();

        // イベントリスナーを設定
        this.setupEventListeners();

        // ToDoリストを表示
        this.render();
    }

    // イベントリスナーを設定
    setupEventListeners() {
        // 追加ボタンクリック
        this.addBtn.addEventListener('click', () => this.addToDo());

        // Enterキーで追加
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addToDo();
            }
        });

        // クリアボタンクリック
        this.clearBtn.addEventListener('click', () => this.clearCompleted());

        // フィルターボタンクリック
        document.querySelectorAll('.filter-btn').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                // アクティブクラスを更新
                document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
                e.target.classList.add('active');

                // フィルターを更新してレンダリング
                this.currentFilter = e.target.dataset.filter;
                this.render();
            });
        });
    }

    // ToDoを追加
    addToDo() {
        // 入力値を取得してトリム
        const text = this.todoInput.value.trim();

        // 空の場合は処理しない
        if (text === '') {
            alert('ToDoを入力してください');
            return;
        }

        // 新しいToDoオブジェクトを作成
        const newToDo = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date()
        };

        // ToDoを配列に追加
        this.todos.push(newToDo);

        // ローカルストレージに保存
        this.saveToStorage();

        // 入力フィールドをクリア
        this.todoInput.value = '';
        this.todoInput.focus();

        // 画面を再レンダリング
        this.render();
    }

    // ToDoを削除
    deleteToDo(id) {
        // 指定されたIDのToDoを配列から削除
        this.todos = this.todos.filter((todo) => todo.id !== id);

        // ローカルストレージに保存
        this.saveToStorage();

        // 画面を再レンダリング
        this.render();
    }

    // ToDoの完了状態を切り替え
    toggleToDo(id) {
        // 指定されたIDのToDoを見つけて完了状態を反転
        const todo = this.todos.find((t) => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
        }

        // ローカルストレージに保存
        this.saveToStorage();

        // 画面を再レンダリング
        this.render();
    }

    // 完了したToDoをすべて削除
    clearCompleted() {
        // 完了していないToDoだけを残す
        const initialLength = this.todos.length;
        this.todos = this.todos.filter((todo) => !todo.completed);

        // 削除されたToDoがない場合は処理しない
        if (this.todos.length === initialLength) {
            alert('削除する完了済みToDoがありません');
            return;
        }

        // ローカルストレージに保存
        this.saveToStorage();

        // 画面を再レンダリング
        this.render();
    }

    // 統計情報を更新
    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter((t) => t.completed).length;

        this.totalCountSpan.textContent = `合計: ${total}`;
        this.completeCountSpan.textContent = `完了: ${completed}`;
    }

    // フィルター済みのToDoを取得
    getFilteredToDos() {
        switch (this.currentFilter) {
            case 'active':
                // 完了していないToDoのみ
                return this.todos.filter((t) => !t.completed);
            case 'completed':
                // 完了したToDoのみ
                return this.todos.filter((t) => t.completed);
            case 'all':
            default:
                // すべてのToDo
                return this.todos;
        }
    }

    // 画面をレンダリング
    render() {
        // フィルター済みのToDoを取得
        const filteredToDos = this.getFilteredToDos();

        // ToDoリストをクリア
        this.todoList.innerHTML = '';

        // ToDoがない場合はメッセージを表示
        if (this.todos.length === 0) {
            this.todoList.innerHTML = '<li class="empty-message">ToDoはまだありません</li>';
        } else if (filteredToDos.length === 0) {
            this.todoList.innerHTML = '<li class="empty-message">該当するToDoがありません</li>';
        } else {
            // ToDoを画面に表示
            filteredToDos.forEach((todo) => {
                const li = document.createElement('li');

                // 完了状態でクラスを追加
                if (todo.completed) {
                    li.classList.add('completed');
                }

                // HTML要素を作成
                li.innerHTML = `
                    <input type="checkbox" ${todo.completed ? 'checked' : ''}>
                    <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                    <button class="delete-btn">削除</button>
                `;

                // チェックボックスのイベント
                li.querySelector('input[type="checkbox"]').addEventListener('change', () => {
                    this.toggleToDo(todo.id);
                });

                // 削除ボタンのイベント
                li.querySelector('.delete-btn').addEventListener('click', () => {
                    this.deleteToDo(todo.id);
                });

                // ToDoリストに追加
                this.todoList.appendChild(li);
            });
        }

        // 統計情報を更新
        this.updateStats();
    }

    // XSS対策：HTMLをエスケープ
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ローカルストレージに保存
    saveToStorage() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.todos));
    }

    // ローカルストレージから読み込み
    loadFromStorage() {
        const stored = localStorage.getItem(this.storageKey);
        if (stored) {
            try {
                this.todos = JSON.parse(stored);
            } catch (e) {
                console.error('ローカルストレージの読み込みエラー:', e);
                this.todos = [];
            }
        }
    }
}

// ページ読み込み時にアプリを初期化
document.addEventListener('DOMContentLoaded', () => {
    new ToDoApp();
});
