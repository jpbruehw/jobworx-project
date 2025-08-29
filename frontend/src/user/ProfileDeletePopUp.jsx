import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Modal, ModalHeader, ModalBody, ModalFooter } from "reactstrap";
import AlertTemplate from "../common/Alert";
import JobWorxApi from "../api/api";
import "./ProfileDeletePopUp.css";

const ProfileDeletePopUp = ({ username, logout }) => {
  /** This modal is a pop up that lets user delete profile
   *  if the user confirms, then the user is deleted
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
      await JobWorxApi.deleteUser(username);
      logout();
    } catch (err) {
        console.error(err)
      setErrors(["Unable to delete profile, try again."]);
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
        id="DeleteProfile-button"
      >
        Delete Profile
      </Button>
      <Modal isOpen={modal} toggle={toggle} id="delete-modal-dialog">
        <ModalHeader toggle={toggle}>Delete User Profile</ModalHeader>
        <ModalBody id="delete-modal-body">
          Are you sure you want to delete your profile? Once you do this, it
          cannot be reversed.
        </ModalBody>
        <ModalFooter>
          <Button color="primary" onClick={toggle}>
            Cancel
          </Button>{" "}
          <Button color="danger" onClick={handleDelete}>
            Delete Profile
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};
export default ProfileDeletePopUp;
