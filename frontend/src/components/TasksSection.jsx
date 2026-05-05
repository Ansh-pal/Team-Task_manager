import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import TaskCard from "./TaskCard";
import CreateTaskModal from "./CreateTaskModal";
import UpdateTaskModal from "./UpdateTaskModal";
import "../styles/Tasks.css";

const TasksSection = ({ projectId, projectMembers, isAdmin }) => {
  const { token, user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all"); // all, todo, inprogress, done
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, [projectId]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/tasks?projectId=${projectId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch tasks");
      }

      setTasks(data.tasks || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/tasks/${taskId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update task");
      }

      setTasks(tasks.map((t) => (t._id === taskId ? data.task : t)));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/tasks/${taskId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete task");
      }

      setTasks(tasks.filter((t) => t._id !== taskId));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditTask = (task) => {
    setSelectedTask(task);
    setShowUpdateModal(true);
  };

  const handleTaskCreated = (newTask) => {
    setTasks([newTask, ...tasks]);
    setShowCreateModal(false);
  };

  const handleTaskUpdated = (updatedTask) => {
    setTasks(tasks.map((t) => (t._id === updatedTask._id ? updatedTask : t)));
    setShowUpdateModal(false);
  };

  const getFilteredTasks = () => {
    if (filter === "all") return tasks;
    if (filter === "todo") return tasks.filter((t) => t.status === "To Do");
    if (filter === "inprogress")
      return tasks.filter((t) => t.status === "In Progress");
    if (filter === "done") return tasks.filter((t) => t.status === "Done");
    return tasks;
  };

  const filteredTasks = getFilteredTasks();
  const taskStats = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === "To Do").length,
    inprogress: tasks.filter((t) => t.status === "In Progress").length,
    done: tasks.filter((t) => t.status === "Done").length,
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border text-primary spinner-sm" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="tasks-section">
      <div className="tasks-header">
        <div>
          <h5 className="mb-0">Tasks in this Project</h5>
          <small className="text-muted">
            Total: {taskStats.total} | To Do: {taskStats.todo} | In Progress:{" "}
            {taskStats.inprogress} | Done: {taskStats.done}
          </small>
        </div>

        {isAdmin && (
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowCreateModal(true)}
          >
            + New Task
          </button>
        )}
      </div>

      {error && (
        <div
          className="alert alert-danger alert-dismissible fade show"
          role="alert"
        >
          {error}
          <button
            type="button"
            className="btn-close"
            onClick={() => setError("")}
          ></button>
        </div>
      )}

      <div className="tasks-filters mb-3">
        <button
          className={`btn btn-sm ${filter === "all" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => setFilter("all")}
        >
          All ({taskStats.total})
        </button>
        <button
          className={`btn btn-sm ${filter === "todo" ? "btn-secondary" : "btn-outline-secondary"}`}
          onClick={() => setFilter("todo")}
        >
          To Do ({taskStats.todo})
        </button>
        <button
          className={`btn btn-sm ${filter === "inprogress" ? "btn-warning" : "btn-outline-warning"}`}
          onClick={() => setFilter("inprogress")}
        >
          In Progress ({taskStats.inprogress})
        </button>
        <button
          className={`btn btn-sm ${filter === "done" ? "btn-success" : "btn-outline-success"}`}
          onClick={() => setFilter("done")}
        >
          Done ({taskStats.done})
        </button>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="alert alert-info text-center">
          <p>
            {tasks.length === 0
              ? "No tasks yet. Create one to get started!"
              : "No tasks in this filter."}
          </p>
        </div>
      ) : (
        <div className="tasks-grid">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              isAdmin={isAdmin}
              canUpdateStatus={task.assignedTo?._id === user?._id}
              onStatusChange={handleStatusChange}
              onEdit={() => handleEditTask(task)}
              onDelete={() => handleDeleteTask(task._id)}
              projectMembers={projectMembers}
            />
          ))}
        </div>
      )}

      {showCreateModal && (
        <CreateTaskModal
          projectId={projectId}
          projectMembers={projectMembers}
          onClose={() => setShowCreateModal(false)}
          onTaskCreated={handleTaskCreated}
        />
      )}

      {showUpdateModal && selectedTask && (
        <UpdateTaskModal
          task={selectedTask}
          projectMembers={projectMembers}
          onClose={() => setShowUpdateModal(false)}
          onTaskUpdated={handleTaskUpdated}
        />
      )}
    </div>
  );
};

export default TasksSection;
