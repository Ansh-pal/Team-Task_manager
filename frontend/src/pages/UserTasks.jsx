import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import TaskCard from "../components/TaskCard";
import "../styles/Tasks.css";

const UserTasks = () => {
  const { token, user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchUserTasks();
  }, []);

  const fetchUserTasks = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/tasks/user/assigned`,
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
      <div className="container my-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container my-5">
      <div className="mb-4">
        <h1>My Assigned Tasks</h1>
        <p className="text-muted">
          Total: {taskStats.total} | To Do: {taskStats.todo} | In Progress:{" "}
          {taskStats.inprogress} | Done: {taskStats.done}
        </p>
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

      <div className="tasks-filters mb-4">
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
              ? "No tasks assigned to you yet."
              : "No tasks in this filter."}
          </p>
        </div>
      ) : (
        <div className="tasks-grid">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              isAdmin={false}
              canUpdateStatus={task.assignedTo?._id === user?._id}
              onStatusChange={handleStatusChange}
              onEdit={() => {}}
              onDelete={() => {}}
              projectMembers={[]}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default UserTasks;
