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
} from "reactstrap";
import AlertTemplate from "../common/Alert";
import "./LoginForm.css";

/** pass in login function as a prop
 * the login function will be declared later
 * useHistory() to push to another route when done
 * use state to manage both form input and whether error
 * made in submission
 * use alert to signal issue to user
 */
const LoginForm = ({ login }) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [formErrors, setFormErrors] = useState([]);

  const redirectUserHome = () => navigate("/");

  const handleChange = (e) => {
    setFormErrors([]);
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let res = await login(formData);
    if (res.success) {
      redirectUserHome();
    } else {
      setFormErrors(res.errors);
    }
  };

  return (
    <>
      {formErrors.length > 0 && (
        <AlertTemplate color="danger" messages={formErrors} />
      )}
      <Row>
        <Col md={{ size: 6, offset: 3 }}>
          <Container className="LoginForm">
            <h4 className="Form-heading">Login</h4>
            <Form onSubmit={handleSubmit}>
              <FormGroup>
                <Label for="username" hidden>
                  Username
                </Label>
                <Input
                  type="text"
                  name="username"
                  id="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Username"
                  autoComplete="username"
                  required
                />
              </FormGroup>
              <FormGroup>
                <Label for="password" hidden>
                  Password
                </Label>
                <Input
                  type="password"
                  name="password"
                  id="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Password"
                  autoComplete="current-password"
                  required
                />
              </FormGroup>
              <Button className="LoginForm-button" type="submit">
                Login
              </Button>
            </Form>
          </Container>
        </Col>
      </Row>
    </>
  );
};
export default LoginForm;
