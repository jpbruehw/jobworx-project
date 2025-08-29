import React, { useState, useEffect, useContext } from "react";
import UserContext from "../auth/UserContext";
import AlertTemplate from "../common/Alert";
import BaseSpinner from "../common/Spinner";
import JobWorxApi from "../api/api";
import CompanyDeletePopUp from "./CompanyDeletePopUp";
import "./CompanyForm.css";
import stateAndTerritoryAbbreviations from "../common/statesTerritories";
import {
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  FormText,
  Row,
  Col,
} from "reactstrap";

const CompanyForm = () => {
  const { currentUser, setCurrentUser } = useContext(UserContext);

  const [formData, setFormData] = useState({
    handle: "",
    name: "",
    description: "",
    numEmployees: "",
    byteaLogo: "",
    city: "",
    state: "",
    website: "",
  });

  const [isLoading, setIsLoading] = useState(false);

  const [formErrors, setFormErrors] = useState([]);

  const [successfulUpdateMessages, setSuccessfulUpdate] = useState([]);

  const [isEditMode, setIsEditMode] = useState(false);

  useEffect(() => {
    if (currentUser && currentUser.company) {
      const fetchData = async () => {
        try {
          setIsLoading(true);
          const companyDetails = await JobWorxApi.getCompany(
            currentUser.company
          );
          setFormData({
            handle: companyDetails.handle,
            name: companyDetails.name,
            description: companyDetails.description,
            numEmployees: companyDetails.numEmployees,
            city: companyDetails.city,
            state: companyDetails.state,
            website: companyDetails.website,
          });
          setIsEditMode(true);
        } catch (err) {
          setFormErrors(["Unable to retrieve company data."]);
          console.error(err)
        } finally {
          setIsLoading(false);
        }
      };
      fetchData();
    }
  }, [currentUser]);

  /** Adds some simple validation rules
   *  Helps validate certain inputs before submission
   */
  const validationRules = {
    handle: {
      isValid: (value) =>
        value.length <= 25 && value.length !== 0 && !/\s/.test(value),
      errorMessage:
        "Handle must be 25 characters or less and contain no spaces",
    },
    numEmployees: {
      isValid: (value) => !isNaN(value) && value !== " ",
      errorMessage: "Employees must be a valid number (e.g. 35).",
    },
    state: {
      isValid: (value) => value && value !== "--",
      errorMessage: "State/territory cannot be blank.",
    },
  };
  /** This function handles the conversion of the logo
   *  it first checks the file extension to ensure it is valid pic
   *  then it converts the data to base64 encoded data then binary data
   */
  const handleFileConversion = async (e) => {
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
        //const binaryConversion = Buffer.from(base64Data, "base64");
        //        // Set data
        setFormData((prevData) => ({
          ...prevData,
          byteaLogo: base64Data,
        }));
        // Clear form errors
        setFormErrors([]);
      } catch (err) {
        setFormErrors(["Error uploading file. Try again."]);
        console.error(err)
      }
    }
  };
  /** Helper function to convert data to base64 string*/
  const convertFileToBase64 = (file) => {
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

  /** This function handles the submission of all inputs besides the company logo */
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (validationRules[name]) {
      const { isValid, errorMessage } = validationRules[name];

      setFormData((prevData) => ({
        ...prevData,
        [name]: value,
      }));

      if (isValid(value)) {
        setFormErrors([]);
      } else {
        setFormErrors([errorMessage]);
      }
    } else {
      setFormData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
    }
  };

  // Helper function to validate form inputs
  // this form checks all values again before submission and update
  const validateFormInputs = (data) => {
    const errors = [];

    for (const [fieldName, rules] of Object.entries(validationRules)) {
      const { isValid, errorMessage } = rules;
      const value = data[fieldName];

      if (!isValid(value)) {
        errors.push(errorMessage);
      }
    }

    return errors;
  };
  // handle submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Perform validation on all inputs before submission
      const validationErrors = validateFormInputs(formData);

      if (validationErrors.length === 0) {
        setIsLoading(true);

        await JobWorxApi.createCompany({
          ...formData,
          numEmployees: parseInt(formData.numEmployees, 10),
        });

        const updatedUser = await JobWorxApi.updateUserInfo(
          currentUser.username,
          {
            company: formData.handle,
          }
        );

        setCurrentUser(updatedUser);
      } else {
        setFormErrors(validationErrors);
      }
    } catch (err) {
      setFormErrors([err.message]);
    } finally {
      setIsLoading(false);
    }
  };
  // handle update
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      // Perform validation on all inputs before submission
      const validationErrors = validateFormInputs(formData);

      if (validationErrors.length === 0) {
        setIsLoading(true);
        const res = await JobWorxApi.updateCompany(formData.handle, {
          name: formData.name,
          description: formData.description,
          website: formData.website,
          city: formData.city,
          state: formData.state,
          numEmployees: +formData.numEmployees,
          byteaLogo: formData.byteaLogo,
        });
        // Give user feedback if successful update
        if (res) {
          setSuccessfulUpdate(["Company sucessfully updated."]);
        }
      } else {
        setFormErrors(validationErrors);
      }
    } catch (err) {
      setFormErrors([err.message]);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) return <BaseSpinner />;

  return (
    <>
      {formErrors.length > 0 && (
        <AlertTemplate color="danger" messages={formErrors} />
      )}
      {successfulUpdateMessages.length > 0 && (
        <AlertTemplate color="success" messages={successfulUpdateMessages} />
      )}
      <Form
        onSubmit={isEditMode ? handleUpdate : handleSubmit}
        className="CompanyForm mt-5 pb-3"
      >
        <h2 className="CompanyForm-heading">
          {isEditMode ? "Edit" : "Add"} Organization
        </h2>
        <FormGroup>
          <Label for="handle">Company Handle</Label>
          <Input
            id="handle"
            type="text"
            value={formData.handle}
            name="handle"
            onChange={handleChange}
            required
            className={isEditMode ? "handle-disabled" : ""}
            valid={
              !isEditMode &&
              formData.handle.length <= 25 &&
              formData.handle.length > 0 &&
              !/\s/.test(formData.handle)
            }
            invalid={formData.handle.length > 25 || /\s/.test(formData.handle)}
            disabled={isEditMode}
          />
          {isEditMode ? (
            ""
          ) : (
            <FormText>
              25 characters or less, no uppercase letters or spaces.
            </FormText>
          )}
        </FormGroup>
        <FormGroup>
          <Label for="name">Company Name</Label>
          <Input
            id="name"
            type="text"
            value={formData.name}
            name="name"
            onChange={handleChange}
            required
          />
        </FormGroup>
        <FormGroup>
          <Label for="website">Website</Label>
          <Input
            id="website"
            type="text"
            name="website"
            value={formData.website}
            onChange={handleChange}
          />
        </FormGroup>
        <FormGroup>
          <Label for="description">Description</Label>
          <Input
            id="description"
            type="textarea"
            value={formData.description}
            name="description"
            placeholder=" e.g. Management consultants helping business owners increase revenue."
            onChange={handleChange}
            required
          />
        </FormGroup>
        <Row>
          <Col md={8}>
            <FormGroup>
              <Label for="city">City</Label>
              <Input
                id="city"
                type="text"
                value={formData.city}
                name="city"
                onChange={handleChange}
                required
              />
            </FormGroup>
          </Col>
          <Col md={4}>
            <FormGroup>
              <Label for="state">State/Territory</Label>
              <Input
                id="state"
                type="select"
                value={formData.state}
                name="state"
                onChange={handleChange}
                defaultValue={formData.state}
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
          <Label for="numEmployees">Total Employees</Label>
          <Input
            id="numEmployees"
            type="number"
            value={formData.numEmployees}
            name="numEmployees"
            onChange={handleChange}
          />
        </FormGroup>
        <FormGroup>
          <Label for="byteaLogo">Choose Logo</Label>
          <Input
            id="byteaLogo"
            type="file"
            name="byteaLogo"
            onChange={handleFileConversion}
          />
        </FormGroup>
        {isEditMode ? (
          <div className="CompanyForm-edit-buttons">
            <CompanyDeletePopUp
              companyHandle={currentUser.company}
              style={{ width: "100%" }}
            />{" "}
            <Button className="CompanyForm-button text-uppercase" type="submit">
              Update
            </Button>
          </div>
        ) : (
          <Button className="CompanyForm-button text-uppercase float-end">
            Submit
          </Button>
        )}
      </Form>
    </>
  );
};
export default CompanyForm;
