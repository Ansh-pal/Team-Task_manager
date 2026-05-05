import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AddMemberModal from "../components/AddMemberModal";
import TasksSection from "../components/TasksSection";
import "../styles/ProjectDetails.css";

const ProjectDetails = () => {
  const { projectId } = useParams();
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);

  useEffect(() => {
    fetchProject();
  }, [projectId]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/projects/${projectId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch project");
      }

      setProject(data.project);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMemberRemoved = (memberId) => {
    setProject({
      ...project,
      members: project.members.filter((m) => m._id !== memberId),
    });
  };

  const handleMemberAdded = (newMember) => {
    setProject({
      ...project,
      members: [...project.members, newMember],
    });
    setShowAddMemberModal(false);
  };

  const removeMember = async (memberId) => {
    if (!window.confirm("Are you sure you want to remove this member?")) {
      return;
    }

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/projects/${projectId}/members/${memberId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to remove member");
      }

      handleMemberRemoved(memberId);
    } catch (err) {
      setError(err.message);
    }
  };

  const isAdmin = project && project.admin._id === user?._id;

  if (loading) {
    return (
      <div className="container my-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container my-5">
        <div className="alert alert-danger">{error || "Project not found"}</div>
        <button
          className="btn btn-primary"
          onClick={() => navigate("/projects")}
        >
          Back to Projects
        </button>
      </div>
    );
  }

  return (
    <div className="container my-5">
      <button
        className="btn btn-secondary mb-4"
        onClick={() => navigate("/projects")}
      >
        ← Back to Projects
      </button>

      <div className="project-header mb-4">
        <h1>{project.name}</h1>
        <p className="text-muted">{project.description}</p>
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

      <div className="row">
        <div className="col-md-8">
          <div className="card mb-4">
            <div className="card-body">
              <h5 className="card-title">Project Information</h5>
              <div className="project-info">
                <p>
                  <strong>Project Name:</strong> {project.name}
                </p>
                <p>
                  <strong>Description:</strong>{" "}
                  {project.description || "No description"}
                </p>
                <p>
                  <strong>Admin:</strong> {project.admin.name} (
                  {project.admin.email})
                </p>
                <p>
                  <strong>Created:</strong>{" "}
                  {new Date(project.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <TasksSection
                projectId={projectId}
                projectMembers={project.members}
                isAdmin={isAdmin}
              />
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Team Members ({project.members.length})</h5>
              {isAdmin && (
                <button
                  className="btn btn-sm btn-primary"
                  onClick={() => setShowAddMemberModal(true)}
                >
                  + Add
                </button>
              )}
            </div>
            <div className="card-body">
              <div className="members-list">
                {project.members.map((member) => (
                  <div
                    key={member._id}
                    className="member-item d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <p className="mb-1 fw-bold">{member.name}</p>
                      <small className="text-muted">{member.email}</small>
                      {project.admin._id === member._id && (
                        <span className="badge bg-info ms-2">Admin</span>
                      )}
                    </div>
                    {isAdmin && project.admin._id !== member._id && (
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => removeMember(member._id)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showAddMemberModal && (
        <AddMemberModal
          projectId={projectId}
          onClose={() => setShowAddMemberModal(false)}
          onMemberAdded={handleMemberAdded}
        />
      )}
    </div>
  );
};

export default ProjectDetails;
