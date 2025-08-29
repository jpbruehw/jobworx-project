import React, { useState, useContext } from "react";
import AlertTemplate from "../common/Alert";
import JobWorxApi from "../api/api";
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
import ProfileDeletePopUp from "./ProfileDeletePopUp";
import stateAndTerritoryAbbreviations from "../common/statesTerritories";
import "./ProfileForm.css";
import UserContext from "../auth/UserContext";

/** Form to let user update information
 *  if the user is an admin, it lets them add managing company
 *
 */

const ProfileForm = ({ logout }) => {
  const { currentUser, setCurrentUser } = useContext(UserContext);

  const [formData, setFormData] = useState({
    firstName: currentUser.firstName,
    lastName: currentUser.lastName,
    email: currentUser.email,
    username: currentUser.username,
    gender: currentUser.gender || "",
    bio: currentUser.bio || "",
    city: currentUser.city,
    state: currentUser.state,
    linkedinUrl: currentUser.linkedinUrl || "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const [formErrors, setFormErrors] = useState([]);

  const [saveConfirmed, setSaveConfirmed] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveConfirmed(false);
    // make sure passwords match when submitting
    if (formData.password !== formData.confirmPassword) {
      setFormErrors(["Passwords do not match"]);
      return;
    }

    const profileData = {};

    if (formData.password !== "") {
      profileData.password = formData.password;
    }
    if (formData.byteaProfilePic) {
      profileData.byteaProfilePic = formData.byteaProfilePic;
      // delete formData.byteaProfilePic;
    }
    if (formData.byteaResume) {
      profileData.byteaResume = formData.byteaResume;
      // delete formData.byteaResume;
    }

    Object.keys(formData).forEach((key) => {
      if (
        formData[key] !== currentUser[key] &&
        formData[key] !== null &&
        key !== "password" &&
        key !== "confirmPassword"
      ) {
        profileData[key] = formData[key];
      }
    });

    if (!Object.keys(profileData).length) {
      return;
    }

    try {
      const updatedUser = await JobWorxApi.updateUserInfo(
        currentUser.username,
        profileData
      );
      setCurrentUser(updatedUser);
      setSaveConfirmed(true);
    } catch (err) {
      setFormErrors([err.message]);
    }
  };

  /** This function handles the conversion of the profile pic
   *  it first checks the file extension to ensure it is valid pic
   *  then it converts the data to base64 encoded data then binary data
   */
  const handleProfilePicConversion = async (e) => {
    const file = e.target.files[0];
    // Check that a file is selected
    if (file) {
      try {
        // Ensure the file has the correct extension
        const validExtensions = ["jpg", "jpeg", "png"];
        const extension = file.name.split(".").pop().toLowerCase();
        if (!validExtensions.includes(extension)) {
          setFormErrors([
            "Invalid file format. Please upload a valid image file.",
          ]);
          return;
        }
        // Call function on file to convert to base64 string
        const base64Data = await convertFileToBase64(file);
        // Check the length of base64Data
        // Convert binary data for storage in the database
        // Set data
        setFormData((prevData) => ({
          ...prevData,
          byteaProfilePic: base64Data,
        }));
        // Clear form errors
        setFormErrors([]);
      } catch (err) {
        console.error(err)
        setFormErrors(["Error uploading file. Try again."]);
      }
    }
  };

  /** Function to let users upload a new resume */
  const handlePdfConversion = async (e) => {
    const file = e.target.files[0];
    // Check that a file is selected
    if (file) {
      try {
        // Ensure the file has the correct extension
        const validExtension = "pdf";
        const extension = file.name.split(".").pop().toLowerCase();
        if (validExtension !== extension) {
          setFormErrors([
            "Invalid file format. Please upload a valid pdf file.",
          ]);
          return;
        }
        // Call function on file to convert to base64 string
        const base64Data = await convertFileToBase64(file);
        // Check the length of base64Data
        // Convert binary data for storage in the database
        // Set data
        setFormData((prevData) => ({
          ...prevData,
          byteaResume: base64Data,
        }));
        // Clear form errors
        setFormErrors([]);
      } catch (err) {
        console.error(err)
        setFormErrors(["Error uploading file. Try again."]);
      }
    }
  };

  /** Helper function to convert data to base64 string*/
  const convertFileToBase64 = async (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      // Once the file loads, this event method is called
      reader.onload = () => {
        // This lets us extract the base64 string from data url
        // i.e. "data:image/png;base64,..."
        const base64Data = reader.result.split(",")[1];
        resolve(base64Data);
      };

      reader.onerror = () => {
        reject(new Error("Error reading file."));
      };
      // Initialize the reading of the file as string
      reader.readAsDataURL(file);
    });
  };

  return (
    <>
      {formErrors.length > 0 && (
        <AlertTemplate color="danger" messages={formErrors} />
      )}
      {saveConfirmed && (
        <AlertTemplate
          color="success"
          messages={["Profile updated successfully."]}
        />
      )}
      <Container className="ProfileForm-container">
        <Form onSubmit={handleSubmit} className="ProfileForm">
          <h2>My Information</h2>
          <Row>
            <Col md={currentUser.company ? 6 : 12}>
              <FormGroup>
                <Label for="username">Username</Label>
                <Input
                  type="text"
                  id="username-edit-form"
                  name="username"
                  value={formData.username}
                  readOnly
                  disabled
                />
                <FormText>Username cannot be changed</FormText>
              </FormGroup>
            </Col>
            {currentUser.company && (
              <Col md={6}>
                <FormGroup>
                  <Label for="company">My Company</Label>
                  <Input
                    type="text"
                    id="company"
                    name="company"
                    value={currentUser.company}
                    readOnly
                    disabled
                  />
                  <FormText>Contact support to change organization.</FormText>
                </FormGroup>
              </Col>
            )}
          </Row>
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
                <Label for="gender">Gender</Label>
                <Input
                  type="select"
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                >
                  <option value="">--</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="non-binary">Non-Binary</option>
                  <option value="other">Other</option>
                </Input>
              </FormGroup>
            </Col>
            <Col md={6}>
              <FormGroup>
                <Label for="email">Email</Label>
                <Input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="linkedinUrl">LinkedIn Profile</Label>
            <Input
              type="text"
              id="linkedinUrl"
              name="linkedinUrl"
              value={formData.linkedinUrl}
            />
          </FormGroup>
          <FormGroup>
            <Label for="bio">Bio</Label>
            <Input
              id="bio"
              type="textarea"
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              invalid={formData.bio.length > 200}
            />
            <FormText>
              {200 - formData.bio.length} Characters Remaining.
            </FormText>
            <FormFeedback invalid="true">
              Input exceeds 200 character limit
            </FormFeedback>
          </FormGroup>
          <Row>
            <Col md={8}>
              <FormGroup>
                <Label>City</Label>
                <Input
                  id="city"
                  type="text"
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
                  id="state"
                  type="select"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                >
                  {stateAndTerritoryAbbreviations.map((st, i) => (
                    <option key={i} value={st}>
                      {st}
                    </option>
                  ))}
                </Input>
              </FormGroup>
            </Col>
          </Row>
          <FormGroup>
            <Label for="byteaProfilePic">Change Profile Picture</Label>
            <Input
              id="byteaProfilePic"
              type="file"
              name="byteaProfilePic"
              onChange={handleProfilePicConversion}
            />
          </FormGroup>
          <FormGroup>
            <Label for="byteaResume">Upload New Resume</Label>
            <Input
              id="byteaResume"
              type="file"
              name="byteaResume"
              onChange={handlePdfConversion}
            />
            <FormText>Only PDF Submissions Accepted.</FormText>
          </FormGroup>
          <FormGroup>
            <Label for="password">New Password</Label>
            <Input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              valid={
                formData.password.length >= 5 && formData.password.length <= 25
              }
              invalid={
                (formData.password.length > 0 &&
                  formData.password.length < 5) ||
                formData.password.length >= 20 ||
                /\s/.test(formData.password)
              }
              autoComplete="off"
            />
            <FormFeedback invalid="true">
              Cannot contain spaces or be longer than 20 characters.
            </FormFeedback>
          </FormGroup>
          <FormGroup>
            <Label for="confirmPassword">Confirm New Password</Label>
            <Input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              invalid={formData.password !== formData.confirmPassword}
              valid={
                formData.confirmPassword.length > 5 &&
                formData.confirmPassword.length <= 20 &&
                formData.confirmPassword === formData.password
              }
              autoComplete="off"
            />
            <FormFeedback invalid="true">Passwords must match.</FormFeedback>
          </FormGroup>
          <div className="ProfileForm-buttons">
            <Button type="submit" className="text-uppercase">
              Update
            </Button>
            <ProfileDeletePopUp
              username={currentUser.username}
              logout={logout}
            />
          </div>
        </Form>
      </Container>
    </>
  );
};
export default ProfileForm;
