import React, { useState, useEffect, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Form, FormGroup, Label, Input, Button, Row, Col } from "reactstrap";
import formYearsArray from "../common/FormYearsArray";
import "./EducationExperienceForm.css";
import UserContext from "../auth/UserContext";
import AlertTemplate from "../common/Alert";
import JobWorxApi from "../api/api";

const AddExperienceEducationForm = ({ edOrExp, editOrCreate }) => {
  // Initialize the form data
  const [formData, setFormData] = useState();
  // Initialize Errors
  const [errors, setErrors] = useState(false);
  // Create link to navigate to user's page
  const navigate = useNavigate();
  const redirectToUserPage = (path) => {
    navigate(path);
  };
  // Use current user to check whether they can edit or delete the experience
  const { currentUser } = useContext(UserContext);

  // Use the useParams hook to get the values from URL parameters
  const { roleId } = useParams();
  const { eduId } = useParams();

  // Handle form change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Create new array of available years to pass into selects
  const selectYears = formYearsArray();

  // Query the information and set form data dynamically
  useEffect(() => {
    if (editOrCreate === "edit" && edOrExp === "education") {
      const fetchEducationEditData = async () => {
        try {
          const res = await JobWorxApi.getEducationEntry(
            currentUser.username,
            eduId
          );
          setFormData({
            eduType: res.eduType,
            institution: res.institution,
            eduStart: res.eduStart,
            eduEnd: res.eduEnd,
          });
        } catch (err) {
          setErrors([err]);
        }
      };
      fetchEducationEditData();
    } else if (editOrCreate === "create" && edOrExp === "education") {
      setFormData({
        eduType: "",
        institution: "",
        eduStart: "",
        eduEnd: "",
      });
    } else if (editOrCreate === "edit" && edOrExp === "experience") {
      const fetchExperienceEditData = async () => {
        try {
          const res = await JobWorxApi.getExperienceEntry(
            currentUser.username,
            roleId
          );
          setFormData({
            role: res.role,
            roleStart: res.roleStart,
            roleEnd: res.roleEnd,
            description: res.description,
            company: res.company,
          });
        } catch (err) {
          setErrors([err]);
        }
      };
      fetchExperienceEditData();
    } else {
      setFormData({
        role: "",
        roleStart: "",
        roleEnd: "",
        description: "",
        company: "",
      });
    }
  }, [roleId, eduId, editOrCreate, edOrExp, currentUser.username]);

  // Functions to handle education create/update/delete
  const handleEducationCreate = async (e) => {
    e.preventDefault();
    // Convert the strings for the years to int
    formData.eduStart = parseInt(formData.eduStart);
    if (formData.eduEnd !== "--") {
      formData.eduEnd = parseInt(formData.eduEnd);
    } else {
      formData.eduEnd = "";
    }
    try {
      await JobWorxApi.createEducationEntry(formData, currentUser.username);
      redirectToUserPage(`/users/view/${currentUser.username}`);
    } catch (err) {
      setErrors([err]);
    }
  };
  const handleEducationUpdate = async (e) => {
    e.preventDefault();
    // Convert the strings for the years to int
    formData.eduStart = parseInt(formData.eduStart);
    if (formData.eduEnd !== "--") {
      formData.eduEnd = parseInt(formData.eduEnd);
    } else {
      formData.eduEnd = "";
    }
    try {
      await JobWorxApi.editEducationEntry(
        currentUser.username,
        eduId,
        formData
      );
      redirectToUserPage(`/users/view/${currentUser.username}`);
    } catch (err) {
      setErrors([err]);
    }
  };
  const handleEducationDelete = async (e) => {
    e.preventDefault();
    try {
      await JobWorxApi.deleteEducationEntry(currentUser.username, eduId);
      redirectToUserPage(`/users/view/${currentUser.username}`);
    } catch (err) {
      setErrors(["Error deleting entry, try again."]);
    }
  };
  // Form for education
  if (edOrExp === "education" && formData) {
    return (
      <>
        {" "}
        {errors.length > 0 && <AlertTemplate messages={errors} />}
        <div className="Form-container">
          <Form
            onSubmit={
              editOrCreate === "create"
                ? handleEducationCreate
                : handleEducationUpdate
            }
            className="EducationForm"
          >
            <h2>
              {editOrCreate === "create"
                ? "Create Education Entry"
                : "Edit/Delete Education Entry"}
            </h2>
            <FormGroup>
              <Label for="eduType">Degree Type</Label>
              <Input
                id="eduType"
                type="text"
                name="eduType"
                value={formData.eduType}
                onChange={handleChange}
                placeholder="e.g. Bachelor of Science in Business Administration"
                required
              />
            </FormGroup>
            <FormGroup>
              <Label for="institution">Institution</Label>
              <Input
                id="institution"
                type="text"
                name="institution"
                onChange={handleChange}
                value={formData.institution}
                required
              />
            </FormGroup>
            <Row>
              <Col md={6}>
                <FormGroup>
                  <Label for="eduStart">Start Year</Label>
                  <Input
                    type="select"
                    id="eduStart"
                    name="eduStart"
                    onChange={handleChange}
                    value={formData.eduStart}
                    required
                  >
                    {selectYears
                      .map((y, i) => (
                        <option key={i} value={y}>
                          {y}
                        </option>
                      ))
                      .slice(1)}
                  </Input>
                </FormGroup>
              </Col>
              <Col md={6}>
                <FormGroup>
                  <Label for="eduEnd">End Year</Label>
                  <Input
                    type="select"
                    id="eduEnd"
                    name="eduEnd"
                    onChange={handleChange}
                    value={formData.eduEnd}
                    required
                  >
                    {selectYears.map((y, i) => (
                      <option key={i} value={y}>
                        {y}
                      </option>
                    ))}
                  </Input>
                </FormGroup>
              </Col>
            </Row>
            <div className="Form-buttons">
              <Button>{editOrCreate === "create" ? "Submit" : "Update"}</Button>
              {editOrCreate === "edit" && (
                <Button onClick={handleEducationDelete}>Delete</Button>
              )}
            </div>
          </Form>
        </div>
      </>
    );
  }
  // Functions to handle experience create/update/delete
  const handleExperienceCreate = async (e) => {
    e.preventDefault();
    // Convert the strings for the years to int
    formData.roleStart = +formData.roleStart;
    if (formData.roleEnd !== "--") {
      formData.roleEnd = +formData.roleEnd;
    } else {
      formData.roleEnd = "";
    }
    try {
      await JobWorxApi.createExperienceEntry(currentUser.username, formData);
      redirectToUserPage(`/users/view/${currentUser.username}`);
    } catch (err) {
      setErrors([err]);
    }
  };
  const handleExperienceUpdate = async (e) => {
    e.preventDefault();
    // Convert the strings for the years to int
    formData.roleStart = +formData.roleStart;
    if (formData.roleEnd !== "--") {
      formData.roleEnd = +formData.roleEnd;
    } else {
      formData.roleEnd = "";
    }
    try {
      await JobWorxApi.editExperienceEntry(
        currentUser.username,
        roleId,
        formData
      );
      redirectToUserPage(`/users/view/${currentUser.username}`);
    } catch (err) {
      setErrors([err]);
    }
  };
  const handleExperienceDelete = async (e) => {
    e.preventDefault();
    try {
      await JobWorxApi.deleteExperienceEntry(currentUser.username, roleId);
      redirectToUserPage(`/users/view/${currentUser.username}`);
    } catch (err) {
      setErrors(["Error deleting entry, try again."]);
    }
  };
  // Experience form
  if (edOrExp === "experience" && formData) {
    return (
      <>
        {errors.length > 0 && <AlertTemplate messages={errors} />}
        <div className="Form-container">
          <Form
            onSubmit={
              editOrCreate === "create"
                ? handleExperienceCreate
                : handleExperienceUpdate
            }
            className="ExperienceForm"
          >
            <h2>
              {editOrCreate === "create"
                ? "Create Experience Entry"
                : "Edit/Delete Experience Entry"}
            </h2>
            <FormGroup>
              <Label for="role">Role Name</Label>
              <Input
                id="role"
                type="text"
                name="role"
                onChange={handleChange}
                value={formData.role}
                required
              />
            </FormGroup>
            <Row>
              <Col md={6}>
                <FormGroup>
                  <Label for="roleStart">Role Start</Label>
                  <Input
                    type="select"
                    id="roleStart"
                    name="roleStart"
                    onChange={handleChange}
                    value={formData.roleStart}
                    required
                  >
                    {selectYears
                      .map((y, i) => (
                        <option key={i} value={y}>
                          {y}
                        </option>
                      ))
                      .slice(1)}
                  </Input>
                </FormGroup>
              </Col>
              <Col md={6}>
                <FormGroup>
                  <Label for="roleEnd"> Role End</Label>
                  <Input
                    type="select"
                    id="roleEnd"
                    name="roleEnd"
                    onChange={handleChange}
                    value={formData.roleEnd}
                  >
                    {selectYears.map((y, i) => (
                      <option key={i} value={y}>
                        {y}
                      </option>
                    ))}
                  </Input>
                </FormGroup>
              </Col>
            </Row>
            <FormGroup>
              <Label for="company">Company</Label>
              <Input
                type="text"
                id="ExperienceForm-company-input"
                name="company"
                onChange={handleChange}
                value={formData.company}
              />
            </FormGroup>
            <FormGroup>
              <Label for="description">Description</Label>
              <Input
                type="textarea"
                id="description"
                name="description"
                onChange={handleChange}
                value={formData.description}
              />
              {
                <p className="description-feedback">
                  {250 - formData.description.length} characters remaining
                </p>
              }
            </FormGroup>
            <div className="Form-buttons">
              <Button>{editOrCreate === "create" ? "Submit" : "Update"}</Button>
              {editOrCreate === "edit" && (
                <Button onClick={handleExperienceDelete}>Delete</Button>
              )}
            </div>
          </Form>
        </div>
      </>
    );
  }
};
export default AddExperienceEducationForm;
