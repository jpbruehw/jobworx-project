import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardTitle,
  CardSubtitle,
  Button,
  Container,
  CardBody,
  CardText,
} from "reactstrap";
import "./CandidateCard.css";

/** Shows information about the candidate
 *  admins will be able to view the candidate's email
 *  shows basic information about the candidate
 */

const CandidateCard = ({ username, firstName, lastName, city, state, bio }) => {
  // Create link to navigate to user's page
  const navigate = useNavigate();
  const redirectToUserPage = (path) => {
    navigate(path);
  };
  return (
    <Container className="CandidateCard-container my-3">
      <Card className="CandidateCard">
        <CardBody>
          <CardTitle tag="h4">
            {firstName} {lastName}
          </CardTitle>
          <CardSubtitle className="CandidateCard-username">
            <i>@{username}</i>
          </CardSubtitle>
          <CardSubtitle>{`${city}, ${state}`}</CardSubtitle>
          <hr />
          <CardText>{bio}</CardText>
          <Button
            onClick={() => redirectToUserPage(`/users/view/${username}`)}
            className="CandidateCard-button float-end"
          >
            View
          </Button>
        </CardBody>
      </Card>
    </Container>
  );
};
export default CandidateCard;
