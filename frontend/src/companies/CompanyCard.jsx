import { useNavigate } from "react-router-dom";
import {
  Row,
  Col,
  Card,
  CardTitle,
  CardBody,
  Button,
  CardSubtitle,
  CardText,
  CardImg,
} from "reactstrap";
import "./CompanyCard.css";

const CompanyCard = ({
  id,
  name,
  description,
  city,
  state,
  website,
  handle,
}) => {
  const navigate = useNavigate();

  const handleRedirect = (path) => {
    navigate(path);
  };

  // Check if http//: is already in the website URL
  const verifiedUrl =
    website.includes("http://") || website.includes("https://")
      ? website
      : "https://" + website;

  // convert name to path for demo version logo
  const getCompanyLogo = (name) => {
    return name.toLowerCase().split(" ").join("-");
  };
  return (
    <>
      <Card id={id} className="CompanyCard my-3">
        <Row>
          <Col md={8}>
            <CardBody className="CompanyCard-body">
              <CardTitle tag="h2">{name}</CardTitle>
              <div className="CompanyCard-info">
                <CardSubtitle>
                  <i>@{handle}</i>
                </CardSubtitle>
                <CardSubtitle>{`${city}, ${state}`}</CardSubtitle>
                <CardSubtitle>
                  <a
                    href={verifiedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {website}
                  </a>
                </CardSubtitle>
              </div>
              <CardText>{description}</CardText>
              <Button
                block
                className="CompanyCard-button text-uppercase float-end"
                onClick={() => handleRedirect(`/companies/${handle}`)}
              >
                View Positions
              </Button>
            </CardBody>
          </Col>
          <Col md={4}>
            <CardImg
              className="CompanyCard-logo"
              src={
                getCompanyLogo(name)
                  ? `/sample-uploads/logos/${getCompanyLogo(name)}.png`
                  : "/assets/logos/health-tech.png"
              }
              alt={`${name} Logo`}
            />
          </Col>
        </Row>
      </Card>
    </>
  );
};
export default CompanyCard;
