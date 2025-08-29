import { useState, useEffect } from "react";
import {
  Container,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  Row,
  Col,
} from "reactstrap";
import CompanyList from "../companies/CompanyList";
import NoResultsFound from "../common/NoResultsFound";
import BaseSpinner from "../common/Alert";
import JobWorxApi from "../api/api";
import AlertTemplate from "../common/Alert";
import stateAndTerritoryAbbreviation from "../common/statesTerritories";
import "./FilteredCompanySearch.css";

/** This component renders the company list
 *  also allows the user to filter results
 *  based on several inputs
 *  isMounted is used to keep track of dom components
 *  and prevent memory leaks
 */

const FilteredCompanySearch = () => {
  const [formData, setFormData] = useState({
    minEmployees: "",
    maxEmployees: "",
    name: "",
    city: "",
    state: "",
  });
  const [companies, setCompanies] = useState([]);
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
        setErrors([]);
        setIsLoading(true);
        const results = await JobWorxApi.getCompanies();
        setCompanies(results);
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

    if (formData.maxEmployees) {
      queryData.maxEmployees = formData.maxEmployees;
    }
    if (formData.minEmployees) {
      queryData.minEmployees = formData.minEmployees;
    }
    if (formData.name) {
      queryData.name = formData.name;
    }
    if (formData.city) {
      queryData.city = formData.city;
    }
    if (formData.state && formData.state !== "--") {
      queryData.state = formData.state;
    }

    try {
      setErrors([]);
      setIsLoading(true);
      const results = await JobWorxApi.getCompanies(queryData);
      setCompanies(results);
    } catch (err) {
      let message = `Error fetching results: ${err}`;
      setErrors((prevError) => [...prevError, message]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container className="CompanySearch-container">
      {errors.length > 0 && <AlertTemplate messages={errors} />}
      <Form onSubmit={handleSubmit} className="CompanySearch-form">
        <h2>Find Companies with Open Positions.</h2>
        <Row>
          <FormGroup>
            <Label for="name">Company Name</Label>
            <Input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
            />
          </FormGroup>
        </Row>
        <Row>
          <Col md={6}>
            <FormGroup>
              <Label for="minEmployees">Minimum Employees</Label>
              <Input
                type="text"
                id="minEmployees"
                name="minEmployees"
                value={formData.minEmployees}
                onChange={handleChange}
              />
            </FormGroup>
          </Col>
          <Col md={6}>
            <FormGroup>
              <Label for="maxEmployees">Max Employees</Label>
              <Input
                type="text"
                id="maxEmployees"
                name="maxEmployees"
                value={formData.maxEmployees}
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
                {stateAndTerritoryAbbreviation.map((s, i) => (
                  <option key={i} value={s}>
                    {s}
                  </option>
                ))}
              </Input>
            </FormGroup>
          </Col>
        </Row>
        <Button
          type="submit"
          className="CompanySearch-button text-uppercase float-end"
        >
          Search
        </Button>
      </Form>
      {isLoading ? (
        <BaseSpinner />
      ) : companies.length ? (
        <div className="CompanyList-container">
          <CompanyList companies={companies} />
        </div>
      ) : (
        <NoResultsFound />
      )}
    </Container>
  );
};
export default FilteredCompanySearch;
