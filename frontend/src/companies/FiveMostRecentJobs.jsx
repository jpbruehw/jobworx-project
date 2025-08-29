import React, { useState, useEffect } from "react";
import JobList from "../jobs/JobList";
import BaseSpinner from "../common/Spinner";
import "./FiveMostRecentJobs.css";
import JobWorxApi from "../api/api";

const FiveMostRecentJobs = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        const jobs = await JobWorxApi.mostRecentJobs();
        setJobs(jobs);
      } catch (err) {
        console.error("Error fetching most recent jobs:", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="FivMostRecentJobs">
      <h3>Just in! Jump on these new listings:</h3>
      {isLoading ? (
        <BaseSpinner />
      ) : jobs.length > 0 ? (
        <JobList jobs={jobs} />
      ) : (
        <p>Oops! Unable to get jobs.</p>
      )}
    </div>
  );
};
export default FiveMostRecentJobs;
