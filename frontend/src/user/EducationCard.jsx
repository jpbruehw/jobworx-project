import React, { useContext } from "react";
import UserContext from "../auth/UserContext";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardBody,
  CardTitle,
  CardHeader,
  Button,
  CardText,
} from "reactstrap";
import "./EducationCard.css";

const EducationCard = ({
  eduId,
  eduUsername,
  institution,
  eduStart,
  eduEnd,
  eduType,
  greaterThanOne,
}) => {
  // Use current user to check whether they can edit or delete the experience
  const { currentUser } = useContext(UserContext);
  const navigate = useNavigate();
  const handleRedirectToEdit = (path) => navigate(path);
  // Check if eduEnd exists,
  // If not it means the user is still currently enrolled
  let verifiedEduEnd = eduEnd ? eduEnd : "Today";

  return (
    <>
      <Card
        className={
          greaterThanOne
            ? "EducationCard my-3 mx-3"
            : "Education-card-single my-3 mx-3"
        }
      >
        <CardHeader className="EducationCard-header">
          <b>Institution:</b> {institution}
        </CardHeader>
        <CardBody>
          <CardTitle tag="h5" className="EducationCard-title">
            {eduType}
          </CardTitle>
          <CardText>
            <i>
              Date: {eduStart} - {verifiedEduEnd}
            </i>
          </CardText>
          {currentUser.username === eduUsername ? (
            <Button
              onClick={() =>
                handleRedirectToEdit(
                  `/users/${currentUser.username}/education/edit/${eduId}`
                )
              }
              className="EducationCard-edit-button float-end"
            >
              Edit
            </Button>
          ) : (
            ""
          )}
        </CardBody>
      </Card>
    </>
  );
};
export default EducationCard;
