import { useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./JobCard.css";
import JobWorxApi from "../api/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faLocationDot,
  faCalendarDays,
  faWallet,
  faSitemap,
  faBuilding,
  faGear,
} from "@fortawesome/free-solid-svg-icons";
import {
  Card,
  CardTitle,
  CardSubtitle,
  Button,
  CardBody,
  Badge,
  CardText,
} from "reactstrap";
import UserContext from "../auth/UserContext";

/** Shows information about a job
 * these are rendered by the JobList component
 * and the FiveMostRecent component on the homepage
 * it shows the information about the job as well
 * as letting the user apply to the job
 * the function to apply to jobs and check if applied
 * is handled in the context
 */

const JobCard = ({
  id,
  title,
  minSalary,
  maxSalary,
  description,
  seniority,
  category,
  city,
  state,
  benefits,
  dateCreated,
  companyHandle,
}) => {
  const { hasAppliedToJob, applyToJob, currentUser, userCompany } =
    useContext(UserContext);
  const [applied, setApplied] = useState();

  const navigate = useNavigate();
  const redirectToEditJob = (path) => {
    const absolutePath = `/${path}`;
    navigate(absolutePath);
  };

  useEffect(() => {
    setApplied(hasAppliedToJob(id));
  }, [id, hasAppliedToJob, userCompany]);

  /** Function to handle deletion of a job
   *  Conditional logic is in the JSX
   */
  const handleDelete = async () => {
    try {
      await JobWorxApi.deleteJob(id);
      window.location.reload();
    } catch (err) {
      console.error("Error deleting job:", err);
    }
  };
  /** Function to apply
   *  this function is passed down from context
   */
  const handleApply = async () => {
    if (hasAppliedToJob(id)) return;
    await applyToJob(id);
    setApplied(true);
  };
  /** Function to properly format salary
   *  takes an int and converts it to salary
   */
  const currFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  });

  /** Function to properly format benefits
   *  Benefits are stored as a coma separated list
   *  the format is a list but the data is stored as a string
   *  i.e. (401(k) Matching,Unlimited PTO,Work from Home) =>
   *  [401(k) Matching, Unlimited PTO, Work from Home]
   *  Goal is to split into an array then create a list of pills
   */
  let benefitsStringToArray;
  if (benefits.includes(",")) {
    benefitsStringToArray = benefits.split(",");
  } else {
    benefitsStringToArray = [benefits.trim()];
  }

  /** Create date attribute
   *  this shows the user how long ago the job was posted
   *  1. calculate diff in milliseconds
   *  2. convert milliseconds to days
   *  3. compare with posted date
   */
  const postedDate = new Date(dateCreated);
  const timeDifference = Date.now() - postedDate;
  const daysSincePost = Math.max(
    Math.floor(timeDifference / (1000 * 60 * 60 * 24)),
    0
  );

  return (
    <div className="JobCard-container">
      <Card className="JobCard my-4">
        <CardBody>
          <CardTitle tag="h3" className="JobCard-title">
            {title.replace(/\b\w/g, (match) => match.toUpperCase())}
          </CardTitle>
          <div className="JobCard-title-placeholder"></div>
          <ul className="JobCard-info-list">
            <li>
              <FontAwesomeIcon icon={faBuilding} />
              <i>
                {" "}
                <a href={`/companies/${companyHandle}`}>@{companyHandle}</a>
              </i>
            </li>
            <li>
              <FontAwesomeIcon icon={faGear} />{" "}
              {category.replace(/\b\w/g, (match) => match.toUpperCase())}
            </li>
            <li>
              <FontAwesomeIcon icon={faLocationDot} />
              {` ${city.replace(/\b\w/g, (match) =>
                match.toUpperCase()
              )}, ${state}`}
            </li>
            <li>
              <FontAwesomeIcon icon={faWallet} />{" "}
              {minSalary !== null && maxSalary !== null
                ? `${currFormatter
                    .format(minSalary)
                    .slice(0, -3)}-${currFormatter
                    .format(maxSalary)
                    .slice(0, -3)}`
                : maxSalary !== null
                ? `${currFormatter.format(maxSalary).slice(0, -3)}`
                : minSalary !== null
                ? `${currFormatter.format(minSalary).slice(0, -3)}`
                : "N/A"}
            </li>
            <li>
              <FontAwesomeIcon icon={faSitemap} />{" "}
              {seniority.replace(/\b\w/g, (match) => match.toUpperCase())}
            </li>
          </ul>
          <div className="JobCard-benefits mb-3">
            {benefitsStringToArray
              ? benefitsStringToArray.map((b, index) => (
                  <Badge
                    key={index}
                    className="JobCard-benefits-items"
                    color=""
                    pill
                  >
                    {b}
                  </Badge>
                ))
              : ""}
          </div>
          <CardSubtitle>
            <FontAwesomeIcon icon={faCalendarDays} />{" "}
            {`Posted ${daysSincePost} day(s) ago.`}
          </CardSubtitle>
          <hr />
          <CardText>{description}</CardText>
          {currentUser && currentUser.company && userCompany ? (
            userCompany.handle === companyHandle ? (
              <div className="JobCard-admin-buttons my-2">
                <Button
                  className="JobCard-button mb-2 text-uppercase float-end"
                  style={{ marginLeft: "1vw" }}
                  onClick={handleDelete}
                >
                  Delete Listing
                </Button>
                <Button
                  className="JobCard-button text-uppercase float-end"
                  onClick={() => redirectToEditJob(`jobs/edit/${id}`)}
                >
                  Edit
                </Button>
              </div>
            ) : (
              <Button
                className="JobCard-button text-uppercase float-end"
                onClick={handleApply}
                disabled={applied}
              >
                {applied ? "Applied" : "Apply"}
              </Button>
            )
          ) : (
            <Button
              className="JobCard-button text-uppercase float-end"
              onClick={handleApply}
              disabled={!currentUser || applied}
            >
              {applied ? "Applied" : "Apply"}
            </Button>
          )}
        </CardBody>
      </Card>
    </div>
  );
};
export default JobCard;
