import React, { useContext, useState, useEffect } from "react";
import JobList from "../jobs/JobList";
import JobWorxApi from "../api/api";
import BaseSpinner from "../common/Spinner";
import AlertTemplate from "../common/Alert";
import "./MyApplications.css";
import UserContext from "../auth/UserContext";

const MyApplications = () => {
  const { currentUser } = useContext(UserContext);

  const [isLoading, setIsLoading] = useState(false);

  const [jobs, setJobs] = useState([]);

  const [errors, setErrors] = useState([]);

  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        const appliedJobs = await JobWorxApi.getAppliedJobs(
          currentUser.username
        );
        setJobs(appliedJobs);
      } catch (err) {
        setErrors([err.message]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [currentUser]);

  return (
    <div>
      {errors.length > 0 && <AlertTemplate messages={errors} />}
      {isLoading && <BaseSpinner />}
      <h3 className="MyApplications-heading">My Applications</h3>
      {jobs.length > 0 ? (
        <JobList jobs={jobs} />
      ) : (
        <h4>No applications yet.</h4>
      )}
    </div>
  );
};
export default MyApplications;
