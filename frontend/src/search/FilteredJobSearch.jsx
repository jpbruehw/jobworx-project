import { useState, useEffect } from "react";
import { Form, FormGroup, Label, Input, Button, Row, Col } from "reactstrap";
import NoResultsFound from "../common/NoResultsFound";
import stateAndTerritoryAbbreviations from "../common/statesTerritories";
import JobList from "../jobs/JobList";
import BaseSpinner from "../common/Alert";
import JobWorxApi from "../api/api";
import AlertTemplate from "../common/Alert";
import "./FilteredJobSearch.css";

const FilteredJobSearch = () => {
  const [formData, setFormData] = useState({
    minSalary: "",
    maxSalary: "",
    city: "",
    state: "",
    title: "",
    company: "",
    category: "",
    seniority: "",
  });

  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState([]);

  const handleChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const results = await JobWorxApi.getJobs();
        setJobs(results);
      } catch (err) {
        let message = `Error fetching results: ${err}`;
        setErrors((prevError) => [...prevError, message]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const queryData = {};

    if (formData.minSalary) {
      queryData.minSalary = formData.minSalary;
    }
    if (formData.maxSalary) {
      queryData.maxSalary = formData.maxSalary;
    }
    if (formData.company) {
      queryData.company = formData.company;
    }
    if (formData.city) {
      queryData.city = formData.city;
    }
    if (formData.state && formData.state !== "--") {
      queryData.state = formData.state;
    }
    if (formData.title) {
      queryData.title = formData.title;
    }
    if (formData.category && formData.category !== "--") {
      queryData.category = formData.category;
    }
    if (formData.seniority && formData.seniority !== "--") {
      queryData.seniority = formData.seniority;
    }

    try {
      setIsLoading(true);
      const results = await JobWorxApi.getJobs(queryData);
      setJobs(results);
    } catch (err) {
      let message = `Error fetching results: ${err}`;
      setErrors((prevError) => [...prevError, message]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="JobSearch-container">
        {errors.length > 0 && <AlertTemplate messages={errors} />}
        <Form onSubmit={handleSubmit} className="JobSearch-form">
          <h3>Find Open Positions.</h3>
          <p>Please Enter at least one search criteria.</p>
          <FormGroup>
            <Label for="title">Title</Label>
            <Input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
            />
          </FormGroup>
          <FormGroup>
            <Label for="company">Company</Label>
            <Input
              type="text"
              id="company-job-search-input"
              name="company"
              value={formData.company}
              onChange={handleChange}
            />
          </FormGroup>
          <Row>
            <Col md={6}>
              <FormGroup>
                <Label for="minSalary">Minimum Salary</Label>
                <Input
                  type="number"
                  id="minSalary"
                  name="minSalary"
                  value={formData.minSalary}
                  onChange={handleChange}
                />
              </FormGroup>
            </Col>
            <Col md={6}>
              <FormGroup>
                <Label for="maxSalary">Maximum Salary</Label>
                <Input
                  type="number"
                  id="maxSalary"
                  name="maxSalary"
                  value={formData.maxSalary}
                  onChange={handleChange}
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col md={6}>
              <FormGroup>
                <Label for="city">City</Label>
                <Input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                />
              </FormGroup>
            </Col>
            <Col md={6}>
              <FormGroup>
                <Label for="state">State</Label>
                <Input
                  type="select"
                  id="state"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                >
                  {stateAndTerritoryAbbreviations.map((s, i) => (
                    <option key={i} value={s}>
                      {s}
                    </option>
                  ))}
                </Input>
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col md={6}>
              <FormGroup>
                <Label>Seniority</Label>
                <Input
                  type="select"
                  id="seniority"
                  name="seniority"
                  value={formData.seniority}
                  onChange={handleChange}
                >
                  <option value="--">--</option>
                  <option value="junior">Junior</option>
                  <option value="associate">Associate</option>
                  <option value="senior">Senior</option>
                </Input>
              </FormGroup>
            </Col>
            <Col md={6}>
              <FormGroup>
                <Label>Category</Label>
                <Input
                  type="select"
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                >
                  <option value="--">--</option>
                  <option value="full-time">Full-Time</option>
                  <option value="part-time">Part-Time</option>
                </Input>
              </FormGroup>
            </Col>
          </Row>
          <Button
            type="submit"
            className="JobSearch-form-button text-uppercase float-end"
          >
            Search
          </Button>
        </Form>
      </div>
      {isLoading ? (
        <BaseSpinner />
      ) : jobs.length ? (
        <JobList jobs={jobs} />
      ) : (
        <NoResultsFound />
      )}
    </>
  );
};
export default FilteredJobSearch;
