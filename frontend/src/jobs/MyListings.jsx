import React, { useEffect, useState, useContext } from "react";
import JobList from "./JobList";
import BaseSpinner from "../common/Spinner";
import AlertTemplate from "../common/Alert";
import UserContext from "../auth/UserContext";
import JobWorxApi from "../api/api";
import "./MyListings.css";

const MyListings = () => {
  const { currentUser } = useContext(UserContext);

  const [myJobs, setMyJobs] = useState([]);

  const [isLoading, setIsLoading] = useState(false);

  const [errors, setErrors] = useState([]);

  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        const postedJobs = await JobWorxApi.getPostedJobs(currentUser.username);
        setMyJobs(postedJobs);
      } catch (err) {
        setErrors(err.message);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [currentUser]);

  return (
    <>
      {isLoading && <BaseSpinner />}
      {errors.length > 0 && <AlertTemplate messages={errors} />}
      <h2 style={{ textAlign: "center", marginTop: "5vh" }}>My Listings</h2>
      {myJobs && myJobs.length > 0 ? (
        <JobList jobs={myJobs} />
      ) : (
        <h5 style={{ textAlign: "center" }}>No listings yet.</h5>
      )}
    </>
  );
};
export default MyListings;
