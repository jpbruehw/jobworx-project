import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  Row,
  Col,
  FormText,
  FormFeedback,
} from "reactstrap";
import stateAndTerritoryAbbreviations from "../common/statesTerritories";
import AlertTemplate from "../common/Alert";
import "./RegisterForm.css";

/** Registration form for users
 *  Lets users register either an admin
 *  user account based on form
 *  this will let users make job listings as well
 *  useHistory to redirect to profile after signup
 *  signup function is passed in
 */

const RegisterForm = ({ signup }) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    firstName: "",
    lastName: "",
    email: "",
    city: "",
    state: "",
    isAdmin: false,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    // convert literal string value to boolean
    // if value is string true, then evaluates to true, else false
    // otherwise return value
    // => is this isAdmin, if yes, is the val true? otherwise return org val
    const updatedValue = name === "isAdmin" ? value === "true" : value;
    setFormData((prevData) => ({
      ...prevData,
      [name]: updatedValue,
    }));
  };

  const isInvalidPassword = (password, passwordLength) => {
    return (passwordLength > 0 && passwordLength < 5) || /\s/.test(password);
  };

  const isValidPassword = (password, passwordLength) => {
    return passwordLength > 5 && passwordLength <= 20 && !/\s/.test(password);
  };

  const [formErrors, setFormErrors] = useState([]);

  const redirectToHome = () => navigate(`/`);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormErrors([]);
    // Check that state is not blank
    if (
      formData.state !== "--" &&
      isValidPassword(formData.password, formData.password.length)
    ) {
      let res = await signup(formData);
      if (res.success) {
        redirectToHome();
      } else {
        setFormErrors([
          "Unable to process request, contact support if issue persists.",
        ]);
      }
    } else {
      setFormErrors(["Unable to process request, some inputs are invalid."]);
    }
  };

  return (
    <>
      {formErrors.length > 0 && (
        <AlertTemplate color="danger" messages={formErrors} />
      )}
      <Container className="RegisterForm">
        <h2 className="Form-heading">Register</h2>
        <Form onSubmit={handleSubmit}>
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
                  required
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
                  required
                />
              </FormGroup>
            </Col>
          </Row>
          <Row>
            <Col md={6}>
              <FormGroup>
                <Label for="username">Username</Label>
                <Input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </FormGroup>
            </Col>
            <Col md={6}>
              <FormGroup>
                <Label for="password">Password</Label>
                <Input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  invalid={isInvalidPassword(
                    formData.password,
                    formData.password.length
                  )}
                  valid={isValidPassword(
                    formData.password,
                    formData.password.length
                  )}
                />
                <FormText>
                  Password must be at least five characters, max 20.
                </FormText>
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="email">Email</Label>
            <Input
              type="email"
              id="email"
              name="email"
              value={formData.email}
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
                  invalid={formData.state === "--"}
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
          <FormGroup>
            <Label for="admin-bool">Account Type</Label>
            <Input
              type="select"
              id="admin-bool"
              name="isAdmin"
              value={formData.isAdmin}
              onChange={handleChange}
              required
            >
              <option value="false">Personal</option>
              <option value="true">Enterprise</option>
            </Input>
            {formData.isAdmin && (
              <FormFeedback>
                Add company details on user page after registration.
              </FormFeedback>
            )}
            <FormText>
              Select <span className="enterprise-tag">Enterprise</span> to
              manage an organization and make job listings.
            </FormText>
          </FormGroup>
          <Row className="text-center">
            <Col>
              <Button className="RegisterForm-button float-end" type="submit">
                Submit
              </Button>
            </Col>
          </Row>
        </Form>
      </Container>
    </>
  );
};
export default RegisterForm;
