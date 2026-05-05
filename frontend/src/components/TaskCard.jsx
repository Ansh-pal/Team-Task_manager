import React from "react";

const TaskCard = ({
  task,
  isAdmin,
  canUpdateStatus,
  onStatusChange,
  onEdit,
  onDelete,
  projectMembers,
}) => {
  const getStatusBadgeColor = (status) => {
    switch (status) {
      case "To Do":
        return "secondary";
      case "In Progress":
        return "warning";
      case "Done":
        return "success";
      default:
        return "light";
    }
  };

  const getPriorityBadgeColor = (priority) => {
    switch (priority) {
      case "Low":
        return "info";
      case "Medium":
        return "warning";
      case "High":
        return "danger";
      default:
        return "light";
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const isOverdue =
    new Date(task.dueDate) < new Date() && task.status !== "Done";

  return (
    <div className="task-card">
      <div className="task-header">
        <div className="task-title-section">
          <h6 className="task-title">{task.title}</h6>
          <span className={`badge bg-${getStatusBadgeColor(task.status)} me-2`}>
            {task.status}
          </span>
          <span className={`badge bg-${getPriorityBadgeColor(task.priority)}`}>
            {task.priority}
          </span>
        </div>

        <div className="task-actions">
          {isAdmin && (
            <>
              <button
                className="btn btn-sm btn-outline-primary"
                onClick={onEdit}
                title="Edit task"
              >
                ✏️
              </button>
              <button
                className="btn btn-sm btn-outline-danger"
                onClick={onDelete}
                title="Delete task"
              >
                🗑️
              </button>
            </>
          )}
        </div>
      </div>

      <p className="task-description">{task.description}</p>

      <div className="task-meta">
        <div className="task-meta-item">
          <small className="text-muted">📅 Due:</small>
          <small className={isOverdue ? "text-danger fw-bold" : "text-muted"}>
            {formatDate(task.dueDate)}
            {isOverdue && " ⚠️"}
          </small>
        </div>

        <div className="task-meta-item">
          <small className="text-muted">👤 Assigned:</small>
          <small className="text-muted">
            {task.assignedTo?.name || "Unassigned"}
          </small>
        </div>

        <div className="task-meta-item">
          <small className="text-muted">📝 By:</small>
          <small className="text-muted">{task.createdBy?.name}</small>
        </div>
      </div>

      {canUpdateStatus && !isAdmin && (
        <div className="task-status-update mt-3">
          <label className="form-label mb-2">
            <small>Update Status:</small>
          </label>
          <select
            className="form-select form-select-sm"
            value={task.status}
            onChange={(e) => onStatusChange(task._id, e.target.value)}
          >
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </select>
        </div>
      )}
    </div>
  );
};

export default TaskCard;
