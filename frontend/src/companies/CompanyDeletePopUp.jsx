import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Modal, ModalHeader, ModalBody, ModalFooter } from "reactstrap";
import AlertTemplate from "../common/Alert";
import JobWorxApi from "../api/api";
import "./CompanyDeletePopUp.css";

const CompanyDeletePopUp = ({ companyHandle }) => {
  /** This modal is a pop up that lets user delete the company they manage
   *  if the user confirms, then the company is deleted
   */

  const [modal, setModal] = useState(false);
  const [errors, setErrors] = useState([]);

  const toggle = () => setModal(!modal);

  // Handle redirect to home after deletion
  const navigate = useNavigate();
  const handleRedirectHome = () => navigate("/");

  // Function handle deletion
  const handleDelete = async () => {
    try {
      await JobWorxApi.deleteCompany(companyHandle);
    } catch (err) {
      setErrors([`Unable to delete company: ${companyHandle}, try again`]);
      console.error(err)
    } finally {
      handleRedirectHome();
    }
  };

  return (
    <div>
      {errors.length > 0 && <AlertTemplate messages={errors} />}
      <Button
        color="danger"
        onClick={toggle}
        className="text-uppercase"
        style={{ boxShadow: "5px 5px 0px rgba(0, 0, 0, 0.2)" }}
        id="company-delete-button"
      >
        Delete Company
      </Button>
      <Modal isOpen={modal} toggle={toggle}>
        <ModalHeader toggle={toggle}>Delete Company</ModalHeader>
        <ModalBody>
          Are you sure you want to delete this company? Once you do this, it
          cannot be reversed.
        </ModalBody>
        <ModalFooter>
          <Button color="primary" onClick={toggle}>
            Cancel
          </Button>{" "}
          <Button color="danger" onClick={handleDelete}>
            Delete Company
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};
export default CompanyDeletePopUp;
