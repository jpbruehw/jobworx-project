import React, { useState, useContext, useEffect } from "react";
import { useParams } from "react-router-dom";
import AlertTemplate from "../common/Alert";
import BaseSpinner from "../common/Spinner";
import stateAndTerritoryAbbreviations from "../common/statesTerritories";
import JobWorxApi from "../api/api";
import {
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  Row,
  Col,
  InputGroup,
  InputGroupText,
  FormText,
} from "reactstrap";
import "./JobForm.css";
import UserContext from "../auth/UserContext";

const JobForm = () => {
  const { currentUser } = useContext(UserContext);

  // set up errors, success, and loading state
  const [errors, setErrors] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState([]);
  const [jobCreated, setJobCreated] = useState(false);

  // Use this same form to either edit or to create new
  // if there is an id in the url, if there is, it is edit mode
  const { jobId } = useParams();
  const [isEditMode, setIsEditMode] = useState(false);

  /** Sets the initial form data to empty for the default case */
  const defaultFormState = {
    title: "",
    minSalary: "",
    maxSalary: "",
    description: "",
    category: "",
    seniority: "",
    city: "",
    state: "",
    benefits: "",
    companyHandle: currentUser.company,
  };
  const [formData, setFormData] = useState(defaultFormState);
  /** This sets the initial form data when there is */
  useEffect(() => {
    if (jobId !== undefined && currentUser.company) {
      const fetchCompanyData = async () => {
        try {
          setIsLoading(true);
          const job = await JobWorxApi.getJob(jobId);
          setFormData({
            title: job.title,
            minSalary: job.minSalary,
            maxSalary: job.maxSalary,
            description: job.description,
            seniority: job.seniority,
            category: job.category,
            city: job.city,
            state: job.state,
            benefits: job.benefits.split(",").join(", "),
            companyHandle: job.company.handle,
          });
          setIsEditMode(true);
        } catch (err) {
          setErrors([
            "Error retrieving company data, check internet connection.",
          ]);
          console.error("JobForm-errors:", err);
        } finally {
          setIsLoading(false);
        }
      };
      fetchCompanyData();
    }
  }, [jobId, currentUser]);

  const handleBenefitsConversion = (benefitsString) => {
    const formattedBenefitsString = benefitsString
      .split(",")
      .map((b) => b.trim())
      .join(",");

    setFormData((prevData) => ({
      ...prevData,
      benefits: formattedBenefitsString,
    }));
  };

  /** General form update function */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
    setErrors([]);
  };

  /** Helper function to provide some basic validation for the inputs */
  const isValid = (data) => {
    if (data.state === "--" || data.state === "") {
      setErrors(["State cannot be left empty."]);
      return false;
    } else if (data.seniority === "--" || data.seniority === "") {
      setErrors(["Seniority cannot be left empty."]);
      return false;
    } else if (data.category === "--" || data.category === "") {
      setErrors(["Category cannot be left empty."]);
      return false;
    } else if (
      data.minSalary &&
      data.maxSalary &&
      data.minSalary > data.maxSalary
    ) {
      setErrors(["Minimum salary cannot be less than max salary."]);
    } else {
      return true;
    }
  };

  const handleSubmit = async (e) => {
    setJobCreated(false);
    e.preventDefault();
    // First verify that the companyHandle exists
    // also make sure form is not in edit mode
    if (formData.companyHandle && !isEditMode) {
      try {
        // if there are benefits, convert them to format to be stored
        if (formData.benefits) {
          handleBenefitsConversion(formData.benefits);
        }
        setIsLoading(true);
        // Check the initial validation to make sure inputs are valid
        if (isValid(formData)) {
          const job = await JobWorxApi.createJob({
            ...formData,
            minSalary: parseInt(formData.minSalary, 10),
            maxSalary: parseInt(formData.maxSalary, 10),
          });
          // If there is a successful response, show alert confirming job creation
          if (job) {
            setJobCreated(true);
            setFormData(defaultFormState);
          }
        }
      } catch (err) {
        console.error("Error in handleSubmit:", err);
        setErrors(["Unable to create job. Try again."]);
      } finally {
        setIsLoading(false);
      }
    } else {
      // Basic validation if user without company tries to create job
      setErrors(["Company profile must be created to post jobs"]);
    }
  };

  /** Function to handle update of job
   *  converts everything to the necessary format
   *  and calls the update function
   */
  const handleJobUpdate = async (e) => {
    e.preventDefault();
    try {
      setSuccess([]);
      setIsLoading(true);
      if (isValid(formData)) {
        // Exclude companyHandle from formData
        const { companyHandle, ...jobData } = formData;
        const editedJobEntry = await JobWorxApi.editJobEntry(
          currentUser.username,
          jobId,
          {
            ...jobData,
            maxSalary: parseInt(jobData.maxSalary, 10),
            minSalary: parseInt(jobData.minSalary, 10),
          }
        );
        if (editedJobEntry) {
          setSuccess(["Job successfully updated."]);
        }
      }
    } catch (err) {
      console.error(err)
      setErrors(["Unable to update job. Contact support if issue persists."]);
    } finally {
      setIsLoading(false);
    }
  };
  /** Function to handle deletion of a job
   *  Conditional logic is in the JSX
   */
  const handleDelete = async () => {
    try {
      let res = await JobWorxApi.deleteJob(jobId);
      if (res) {
        window.location.reload();
        setSuccess(["Successfully deleted job listing."]);
      }
    } catch (err) {
      setErrors(["Error deleting job. Try again."]);
    }
  };

  return (
    <>
      {errors.length > 0 && <AlertTemplate messages={errors} />}
      {success.length > 0 && (
        <AlertTemplate color="success" messages={success} />
      )}
      {jobCreated && (
        <AlertTemplate
          color="success"
          showLinkToJobs={true}
          messages={[]}
          username={currentUser.username}
        />
      )}
      {isLoading && <BaseSpinner />}
      <Form
        className="JobForm"
        onSubmit={isEditMode ? handleJobUpdate : handleSubmit}
      >
        {isEditMode ? (
          <h3>Edit {formData.title}</h3>
        ) : (
          <h3>Add New Job Listing</h3>
        )}
        <FormGroup>
          <Label for="companyHandle">My Company</Label>
          <Input
            type="text"
            id="companyHandle"
            name="companyHandle"
            value={formData.companyHandle || "None"}
            disabled
          />
        </FormGroup>
        <FormGroup>
          <Label for="title">Title</Label>
          <Input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </FormGroup>
        <Row>
          <Col md={8}>
            <FormGroup>
              <Label for="city">City</Label>
              <Input
                type="text"
                id="city"
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
              />
            </FormGroup>
          </Col>
          <Col md={4}>
            <FormGroup>
              <Label for="state">State</Label>
              <Input
                type="select"
                id="state"
                name="state"
                value={formData.state}
                onChange={handleChange}
                required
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
              <Label for="minSalary">Min. Salary</Label>
              <InputGroup className="JobForm-salary">
                <InputGroupText id="dollar-sign">$</InputGroupText>
                <Input
                  type="number"
                  id="minSalary"
                  name="minSalary"
                  step={1000}
                  value={formData.minSalary}
                  onChange={handleChange}
                />
              </InputGroup>
            </FormGroup>
          </Col>
          <Col md={6}>
            <FormGroup>
              <Label for="maxSalary">Max Salary</Label>
              <InputGroup className="JobForm-salary">
                <InputGroupText id="dollar-sign">$</InputGroupText>
                <Input
                  type="number"
                  id="maxSalary"
                  name="maxSalary"
                  step={1000}
                  value={formData.maxSalary}
                  onChange={handleChange}
                />
              </InputGroup>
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
                required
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
                required
              >
                <option value="--">--</option>
                <option value="full-time">Full-Time</option>
                <option value="part-time">Part-Time</option>
              </Input>
            </FormGroup>
          </Col>
        </Row>
        <FormGroup>
          <Label for="benefits">Benefits</Label>
          <Input
            type="text"
            id="benefits"
            name="benefits"
            value={formData.benefits}
            onChange={handleChange}
          />
          <FormText>Separate multiple benefits with commas.</FormText>
        </FormGroup>
        <FormGroup>
          <Label for="description">Description</Label>
          <Input
            type="textarea"
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
          />
        </FormGroup>
        {isEditMode ? (
          <div className="EditButtons">
            <Button>Update</Button>{" "}
            <Button onClick={handleDelete}>Delete</Button>
          </div>
        ) : (
          <Button className="JobForm-button float-end" type="submit">
            Create Listing
          </Button>
        )}
      </Form>
    </>
  );
};
export default JobForm;
