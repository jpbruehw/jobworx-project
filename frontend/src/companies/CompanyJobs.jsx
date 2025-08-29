import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import JobList from "../jobs/JobList";
import {
  ListGroup,
  ListGroupItem,
  ListGroupItemText,
  ListGroupItemHeading,
} from "reactstrap";
import JobWorxApi from "../api/api";
import BaseSpinner from "../common/Spinner";
import AlertTemplate from "../common/Alert";
import "./CompanyJobs.css";

const CompanyJobs = () => {
  const { handle } = useParams();

  const [company, setCompany] = useState();

  const [isLoading, setIsLoading] = useState(false);

  const [errors, setErrors] = useState([]);

  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        const company = await JobWorxApi.getCompany(handle);
        setCompany(company || null);
      } catch (err) {
        setErrors([err.message]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [handle]);

  return (
    <>
      {isLoading && <BaseSpinner />}
      {errors.length > 0 && <AlertTemplate messages={errors} />}
      {company ? (
        <div className="CompanyDetail-info">
          <div className="CompanyDetails-Container">
            <ListGroup className="CompanyDetail-stats" flush>
              <ListGroupItem className="CompanyDetail-header">
                <ListGroupItemHeading>
                  <b>{company.name} Details and Vacancies</b>
                </ListGroupItemHeading>
              </ListGroupItem>
              <ListGroupItem>
                <b>Handle: </b>
                <em>@{company.handle}</em>
              </ListGroupItem>
              <ListGroupItem>
                <ListGroupItemText>{company.description}</ListGroupItemText>
              </ListGroupItem>
              <ListGroupItem>
                <ListGroupItemText>
                  <b>Employees: </b>
                  {company.numEmployees}
                </ListGroupItemText>
              </ListGroupItem>
              <ListGroupItem>
                <ListGroupItemText>
                  <b>Website: </b>
                  <a href={company.website} target="_blank">
                    {company.website}
                  </a>
                </ListGroupItemText>
              </ListGroupItem>
              <ListGroupItem>
                <ListGroupItemText>
                  <b>Location: </b>
                  {`${company.city}, ${company.state}`}
                </ListGroupItemText>
              </ListGroupItem>
            </ListGroup>
          </div>
          <h3 className="my-4" style={{ textAlign: "center" }}>
            Current Vacancies:
          </h3>
          {company.jobs.length > 0 ? (
            <JobList jobs={company.jobs} />
          ) : (
            <h4>No open vacancies.</h4>
          )}
        </div>
      ) : (
        <h3>No company found for handle: {handle}</h3>
      )}
    </>
  );
};
export default CompanyJobs;
