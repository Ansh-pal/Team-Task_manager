import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { dashboardAPI } from "../services/api";
import "../styles/Dashboard.css";

const Dashboard = () => {
  const { user } = useAuth();
  const isManager = (user?.role || "manager") === "manager";
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const response = await dashboardAPI.getStats();
        setDashboard(response.data?.dashboard || null);
        setError("");
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to load dashboard data. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const completionPercent = useMemo(() => {
    if (!dashboard?.summary?.totalTasks) return 0;
    const done = dashboard.tasksByStatus?.Done || 0;
    return Math.round((done / dashboard.summary.totalTasks) * 100);
  }, [dashboard]);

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
    <div className="container my-5 dashboard-page">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
        <div>
          <h1 className="dashboard-title mb-1">Welcome, {user?.name}</h1>
          <p className="text-muted mb-0">Here is your team task overview.</p>
        </div>
        <div className="dashboard-actions d-flex gap-2">
          {isManager && (
            <Link className="btn btn-outline-primary" to="/projects">
              Open Projects
            </Link>
          )}
          <Link className="btn btn-primary" to="/tasks">
            My Tasks
          </Link>
        </div>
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

      {!dashboard ? (
        <div className="alert alert-info">No dashboard data available yet.</div>
      ) : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-lg-3">
              <div className="stat-card">
                <div className="stat-label">Total Tasks</div>
                <div className="stat-value">{dashboard.summary.totalTasks}</div>
              </div>
            </div>
            <div className="col-sm-6 col-lg-3">
              <div className="stat-card">
                <div className="stat-label">My Tasks</div>
                <div className="stat-value">
                  {dashboard.summary.myTasksCount}
                </div>
              </div>
            </div>
            <div className="col-sm-6 col-lg-3">
              <div className="stat-card warning">
                <div className="stat-label">Overdue</div>
                <div className="stat-value">
                  {dashboard.summary.overdueTasks}
                </div>
              </div>
            </div>
            <div className="col-sm-6 col-lg-3">
              <div className="stat-card danger">
                <div className="stat-label">High Priority Open</div>
                <div className="stat-value">
                  {dashboard.summary.highPriorityTasks}
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4 mb-4">
            <div className="col-lg-6">
              <div className="card dashboard-card h-100">
                <div className="card-body">
                  <h5 className="card-title">Task Status Breakdown</h5>
                  <div className="status-row mt-3">
                    <span>To Do</span>
                    <strong>{dashboard.tasksByStatus["To Do"]}</strong>
                  </div>
                  <div className="progress mb-3">
                    <div
                      className="progress-bar bg-secondary"
                      style={{
                        width: `${
                          dashboard.summary.totalTasks
                            ? Math.round(
                                (dashboard.tasksByStatus["To Do"] /
                                  dashboard.summary.totalTasks) *
                                  100,
                              )
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>

                  <div className="status-row">
                    <span>In Progress</span>
                    <strong>{dashboard.tasksByStatus["In Progress"]}</strong>
                  </div>
                  <div className="progress mb-3">
                    <div
                      className="progress-bar bg-warning"
                      style={{
                        width: `${
                          dashboard.summary.totalTasks
                            ? Math.round(
                                (dashboard.tasksByStatus["In Progress"] /
                                  dashboard.summary.totalTasks) *
                                  100,
                              )
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>

                  <div className="status-row">
                    <span>Done</span>
                    <strong>{dashboard.tasksByStatus.Done}</strong>
                  </div>
                  <div className="progress mb-3">
                    <div
                      className="progress-bar bg-success"
                      style={{ width: `${completionPercent}%` }}
                    ></div>
                  </div>

                  <div className="completion-badge">
                    Overall completion: <strong>{completionPercent}%</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="card dashboard-card h-100">
                <div className="card-body">
                  <h5 className="card-title">Member Workload</h5>
                  {dashboard.tasksPerMember.length === 0 ? (
                    <p className="text-muted mb-0">No assigned tasks yet.</p>
                  ) : (
                    <div className="table-responsive mt-3">
                      <table className="table table-sm align-middle mb-0">
                        <thead>
                          <tr>
                            <th>Member</th>
                            <th>Email</th>
                            <th className="text-end">Tasks</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dashboard.tasksPerMember.map((member) => (
                            <tr key={member.userId || member.email}>
                              <td>{member.name}</td>
                              <td className="text-muted">{member.email}</td>
                              <td className="text-end fw-semibold">
                                {member.taskCount}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4 mb-4">
            <div className="col-lg-7">
              <div className="card dashboard-card h-100">
                <div className="card-body">
                  <h5 className="card-title">Project Progress</h5>
                  {dashboard.projectStats.length === 0 ? (
                    <p className="text-muted mb-0">No projects available.</p>
                  ) : (
                    <div className="project-progress-list mt-3">
                      {dashboard.projectStats.map((project) => (
                        <div
                          className="project-progress-item"
                          key={project.projectId}
                        >
                          <div className="d-flex justify-content-between">
                            <div className="fw-semibold">
                              {project.projectName}
                            </div>
                            <div>{project.completionPercentage}%</div>
                          </div>
                          <div className="small text-muted mb-1">
                            {project.completedTasks}/{project.totalTasks} tasks
                            done
                          </div>
                          <div className="progress">
                            <div
                              className="progress-bar bg-info"
                              style={{
                                width: `${project.completionPercentage}%`,
                              }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="card dashboard-card h-100">
                <div className="card-body">
                  <h5 className="card-title">Overdue Tasks</h5>
                  {dashboard.overdueTasks.length === 0 ? (
                    <p className="text-muted mb-0">
                      No overdue tasks. Nice work.
                    </p>
                  ) : (
                    <div className="overdue-list mt-3">
                      {dashboard.overdueTasks.slice(0, 6).map((task) => (
                        <div className="overdue-item" key={task._id}>
                          <div className="fw-semibold">{task.title}</div>
                          <div className="small text-muted">
                            {task.projectId?.name} |{" "}
                            {task.assignedTo?.name || "Unassigned"}
                          </div>
                          <div className="small text-danger">
                            Due {new Date(task.dueDate).toLocaleDateString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="alert alert-light border">
            Logged in as <strong>{user?.email}</strong>. Unassigned tasks:{" "}
            <strong>{dashboard.summary.unassignedTasks}</strong>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
