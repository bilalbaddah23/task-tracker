import { useEffect, useMemo, useState } from "react";
import "./App.css";

type Task = {
  id: number;
  title: string;
  completed: boolean;
  dueDate: string;
};

type Filter = "all" | "completed" | "incomplete";

function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const savedTasks = localStorage.getItem("task-tracker-items");
    if (!savedTasks) return [];

    try {
      return JSON.parse(savedTasks);
    } catch {
      return [];
    }
  });

  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingDueDate, setEditingDueDate] = useState("");

  useEffect(() => {
    localStorage.setItem("task-tracker-items", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    const value = title.trim();
    if (!value) return;

    const newTask: Task = {
      id: Date.now(),
      title: value,
      completed: false,
      dueDate,
    };

    setTasks((current) => [newTask, ...current]);
    setTitle("");
    setDueDate("");
  };

  const deleteTask = (id: number) => {
    setTasks((current) => current.filter((task) => task.id !== id));
  };

  const toggleTask = (id: number) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const startEdit = (task: Task) => {
    setEditingId(task.id);
    setEditingTitle(task.title);
    setEditingDueDate(task.dueDate);
  };

  const saveEdit = (id: number) => {
    const value = editingTitle.trim();
    if (!value) return;

    setTasks((current) =>
      current.map((task) =>
        task.id === id
          ? { ...task, title: value, dueDate: editingDueDate }
          : task
      )
    );

    setEditingId(null);
    setEditingTitle("");
    setEditingDueDate("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingTitle("");
    setEditingDueDate("");
  };

  const clearCompleted = () => {
    setTasks((current) => current.filter((task) => !task.completed));
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "completed" && task.completed) ||
        (filter === "incomplete" && !task.completed);

      const matchesSearch = task.title
        .toLowerCase()
        .includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [tasks, filter, search]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.completed).length;
  const incompleteTasks = totalTasks - completedTasks;

  return (
    <div className="page">
      <div className="background-shape shape-1"></div>
      <div className="background-shape shape-2"></div>

      <main className="app">
        <header className="header">
          <div>
            <h1>Task Tracker</h1>
            <p className="subtitle">
              Manage your tasks, track progress, and keep everything organized
              in one clean workspace.
            </p>
          </div>
        </header>

        <section className="stats">
          <div className="stat-card">
            <span>Total Tasks</span>
            <strong>{totalTasks}</strong>
          </div>
          <div className="stat-card">
            <span>Completed</span>
            <strong>{completedTasks}</strong>
          </div>
          <div className="stat-card">
            <span>Incomplete</span>
            <strong>{incompleteTasks}</strong>
          </div>
        </section>

        <section className="panel create-panel">
          <div className="panel-title-row">
            <h2>Add New Task</h2>
          </div>

          <div className="input-grid">
            <input
              type="text"
              placeholder="Enter task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addTask();
              }}
            />

            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />

            <button className="primary-btn" onClick={addTask}>
              Add Task
            </button>
          </div>
        </section>

        <section className="panel tools-panel">
          <div className="tools-grid">
            <input
              className="search-input"
              type="text"
              placeholder="Search tasks"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="filter-buttons">
              <button
                className={filter === "all" ? "filter-btn active" : "filter-btn"}
                onClick={() => setFilter("all")}
              >
                All
              </button>
              <button
                className={
                  filter === "completed" ? "filter-btn active" : "filter-btn"
                }
                onClick={() => setFilter("completed")}
              >
                Completed
              </button>
              <button
                className={
                  filter === "incomplete" ? "filter-btn active" : "filter-btn"
                }
                onClick={() => setFilter("incomplete")}
              >
                Incomplete
              </button>
            </div>

            <button className="danger-btn" onClick={clearCompleted}>
              Clear Completed
            </button>
          </div>
        </section>

        <section className="task-section">
          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <h3>No tasks found</h3>
              <p>Try adding a task or changing the current search and filter.</p>
            </div>
          ) : (
            <ul className="task-list">
              {filteredTasks.map((task) => (
                <li className="task-card" key={task.id}>
                  {editingId === task.id ? (
                    <div className="edit-grid">
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEdit(task.id);
                          if (e.key === "Escape") cancelEdit();
                        }}
                      />

                      <input
                        type="date"
                        value={editingDueDate}
                        onChange={(e) => setEditingDueDate(e.target.value)}
                      />

                      <div className="task-actions">
                        <button
                          className="save-btn"
                          onClick={() => saveEdit(task.id)}
                        >
                          Save
                        </button>
                        <button className="cancel-btn" onClick={cancelEdit}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="task-main">
                        <button
                          className={
                            task.completed ? "status-btn done" : "status-btn"
                          }
                          onClick={() => toggleTask(task.id)}
                          aria-label="Toggle task status"
                        >
                          {task.completed ? "✓" : ""}
                        </button>

                        <div className="task-content">
                          <p
                            className={
                              task.completed ? "task-title completed" : "task-title"
                            }
                          >
                            {task.title}
                          </p>

                          <div className="task-meta">
                            <span className="status-badge">
                              {task.completed ? "Completed" : "In Progress"}
                            </span>

                            {task.dueDate && (
                              <span className="date-badge">
                                Due: {task.dueDate}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="task-actions">
                        <button
                          className="edit-btn"
                          onClick={() => startEdit(task)}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => deleteTask(task.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;