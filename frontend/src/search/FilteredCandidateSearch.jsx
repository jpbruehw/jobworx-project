import { useState, useEffect } from "react";
import { Form, FormGroup, Label, Input, Button, Row, Col } from "reactstrap";
import CandidateList from "../user/CandidateList";
import NoResultsFound from "../common/NoResultsFound";
import statesTerritories from "../common/statesTerritories";
import BaseSpinner from "../common/Alert";
import JobWorxApi from "../api/api";
import AlertTemplate from "../common/Alert";
import "./FilteredCandidateSearch.css";

const FilteredCompanySearch = () => {
  // Set up various states
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    city: "",
    state: "",
  });
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState([]);

  // Function to handle changes to form
  const handleChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // useEffect to get all the candidate data initially
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const results = await JobWorxApi.getUsers();
        setUsers(results);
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

    if (formData.firstName) {
      queryData.firstName = formData.firstName;
    }
    if (formData.lastName) {
      queryData.lastName = formData.lastName;
    }
    if (formData.city) {
      queryData.city = formData.city;
    }
    if (formData.state !== "--" && formData.state) {
      queryData.state = formData.state;
    }

    try {
      setIsLoading(true);
      const results = await JobWorxApi.getUsers(queryData);
      setUsers(results);
    } catch (err) {
      let message = `Error fetching results: ${err}`;
      setErrors((prevError) => [...prevError, message]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="CandidateSearch-container">
      {errors.length > 0 && <AlertTemplate messages={errors} />}
      <Form onSubmit={handleSubmit} className="CandidateSearchForm">
        <h2>Find Candidates</h2>
        <Row>
          <Col md={6}>
            <FormGroup>
              <Label for="firstName">First Name</Label>
              <Input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
              />
            </FormGroup>
          </Col>
          <Col md={6}>
            <FormGroup>
              <Label for="lastName">Last Name</Label>
              <Input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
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
                {statesTerritories.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Input>
            </FormGroup>
          </Col>
        </Row>
        <Button
          type="submit"
          className="CandidateSearch-button text-uppercase float-end"
        >
          Search
        </Button>
      </Form>
      {isLoading ? (
        <BaseSpinner />
      ) : users.length ? (
        <CandidateList users={users} />
      ) : (
        <div className="NoResults-container">
          <NoResultsFound />
        </div>
      )}
    </div>
  );
};
export default FilteredCompanySearch;
