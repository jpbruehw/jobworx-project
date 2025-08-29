import React, { useContext } from "react";
import UserContext from "../auth/UserContext";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardBody,
  CardTitle,
  CardHeader,
  CardText,
  Button,
} from "reactstrap";
import "./ExperienceCard.css";

const ExperienceCard = ({
  roleUsername,
  roleId,
  roleTitle,
  roleStart,
  roleEnd,
  description,
  company,
}) => {
  // Use current user to check whether they can edit or delete the experience
  const { currentUser } = useContext(UserContext);
  const navigate = useNavigate();
  const handleRedirectToEdit = (path) => navigate(path);
  // Check if roleEnd exists
  // if not, it means it is users current role
  let verifiedRoleEnd = roleEnd ? roleEnd : "Today";

  return (
    <>
      <Card id={roleId} className="ExperienceCard my-3 mx-3">
        <CardHeader className="ExperienceCard-header">
          {
            <i>
              {company}: {roleStart} - {verifiedRoleEnd}
            </i>
          }
        </CardHeader>
        <CardBody>
          <CardTitle tag="h4">{roleTitle}</CardTitle>
          <CardText>{description}</CardText>
          {currentUser.username === roleUsername ? (
            <Button
              onClick={() =>
                handleRedirectToEdit(
                  `/users/${currentUser.username}/experience/edit/${roleId}`
                )
              }
              className="ExperienceCard-edit-button float-end"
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
export default ExperienceCard;
