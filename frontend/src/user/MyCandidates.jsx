import React, { useEffect, useContext, useState } from "react";
import AlertTemplate from "../common/Alert";
import BaseSpinner from "../common/Spinner";
import JobWorxApi from "../api/api";
import CandidateList from "./CandidateList";
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
} from "reactstrap";
import UserContext from "../auth/UserContext";
import "./MyCandidates.css";

const MyCandidates = () => {
  const { currentUser } = useContext(UserContext);

  const [open, setOpen] = useState(false);

  const toggle = (id) => {
    if (open === id) {
      setOpen();
      document.activeElement.blur();
    } else {
      setOpen(id);
      document.activeElement.blur();
    }
  };

  const [isLoading, setIsLoading] = useState(false);

  const [jobData, setJobData] = useState([]);

  const [uniqueTitles, setUniqueTitles] = useState([]);

  const [errors, setErrors] = useState([]);

  useEffect(() => {
    const getUniqueTitles = () => {
      if (jobData && Array.isArray(jobData)) {
        const titleSet = new Set(jobData.map((job) => job.title));
        setUniqueTitles(Array.from(titleSet));
      }
    };
    getUniqueTitles();
  }, [jobData]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const res = await JobWorxApi.getMyJobApplicants(
          currentUser.username,
          currentUser.company
        );
        setJobData(res);
      } catch (err) {
        setErrors([err.message]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [currentUser]);

  const filterApplicants = (title) => {
    return jobData
      .filter((j) => j.title === title && j.username) // check if there is user info for job
      .map((a) => {
        // we don't need the job title for candidate list
        const { title, ...applicantData } = a;
        return applicantData;
      });
  };

  return (
    <div className="MyCandidates">
      {isLoading ? (
        <BaseSpinner />
      ) : uniqueTitles.length > 0 ? (
        <div className="MyCandidates-container">
          {errors.length > 0 && <AlertTemplate messages={errors} />}
          <h1 className="MyCandidates-title my-4">View applicants by job.</h1>
          <Accordion open={open} toggle={toggle} className="MyCandidates-list">
            {uniqueTitles.map((t) => (
              <AccordionItem
                key={t}
                style={{
                  borderRadius: "0px",
                  borderBottom: "1px black solid",
                }}
              >
                <AccordionHeader targetId={t} tag="h1">
                  {t}
                </AccordionHeader>
                <AccordionBody
                  accordionId={t}
                  style={{
                    maxHeight: "40vh",
                    overflowY: "auto",
                    fontSize: "1.2em",
                    backgroundColor: "#f3f3f3",
                    borderBottom: "1px black solid",
                    borderRadius: "0px",
                  }}
                >
                  {jobData.filter((j) => j.title === t && j.username).length >
                  0 ? (
                    <div className="MyCandidates-candidate-list">
                      <CandidateList users={filterApplicants(t)} />
                    </div>
                  ) : (
                    <p>No applicants yet.</p>
                  )}
                </AccordionBody>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      ) : (
        <h3>No jobs yet.</h3>
      )}
    </div>
  );
};
export default MyCandidates;
