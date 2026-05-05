import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  React.useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="hero-section">
      <div className="container text-center py-5">
        <h1 className="display-4 mb-4">Welcome to Team Task Manager</h1>
        <p className="lead mb-4">
          Collaborate with your team, manage projects, and track tasks
          efficiently.
        </p>
        <div className="btn-group" role="group">
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={() => navigate("/login")}
          >
            Login
          </button>
          <button
            type="button"
            className="btn btn-success btn-lg"
            onClick={() => navigate("/signup")}
          >
            Sign Up
          </button>
        </div>

        <div className="row mt-5">
          <div className="col-md-4">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">📁 Manage Projects</h5>
                <p className="card-text">
                  Create and manage multiple projects with your team members.
                </p>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">✅ Track Tasks</h5>
                <p className="card-text">
                  Create, assign, and track tasks with status updates and
                  priorities.
                </p>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">📊 Monitor Progress</h5>
                <p className="card-text">
                  View dashboards and analytics to monitor project progress.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
