import React, { useState, useEffect, useMemo } from "react";
import AlertTemplate from "../common/Alert";
import BaseSpinner from "../common/Spinner";
import ExperienceList from "./ExperienceList";
import EducationList from "./EducationList";
import CandidateResume from "./CandidateResume";
import JobWorxApi from "../api/api";
import { Tooltip } from "reactstrap";
import { useParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLinkedin } from "@fortawesome/free-brands-svg-icons";
import {
  faLocationDot,
  faUser,
  faPersonHalfDress,
  faEnvelope,
} from "@fortawesome/free-solid-svg-icons";
import "./FullProfile.css";

const FullProfile = () => {
  // Get the username from the URL params
  const { username } = useParams();

  const [errors, setErrors] = useState([]);

  const [isLoading, setIsLoading] = useState(false);

  const [userData, setUserData] = useState();

  const [emailCopied, setEmailCopied] = useState(false);

  // Function to let user copy email to clipboard
  const copyEmailToClipboard = async (email) => {
    try {
      await navigator.clipboard.writeText(email);
      setEmailCopied(!emailCopied);
    } catch (err) {
      console.error("Unable to copy email to clipboard.", err);
    }
  };

  // This tooltip shows the user if the email has been copied
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const toggleTooltip = () => setTooltipOpen(!tooltipOpen);

  useEffect(() => {
    if (emailCopied) {
      toggleTooltip();
      const timeoutId = setTimeout(() => setEmailCopied(false), 2000);

      // Clear the timeout when the component unmounts or when emailCopied changes
      return () => clearTimeout(timeoutId);
    }
  }, [emailCopied]);

  const profilePicPath = useMemo(() => {
    const gender = Math.random() > 0.5 ? "man" : "woman";
    const version = Math.floor(Math.random() * 5) + 1;
    return `${gender}-${version}.jpg`;
  }, []);

  // Set up useEffect
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const res = await JobWorxApi.getAllUserInfo(username);
        setUserData(res);
      } catch (err) {
        setErrors(["Unable to Get user data", err.message]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [username]);

  // Render loading spinner while data is being fetched
  if (isLoading) {
    return <BaseSpinner />;
  }

  // Render the user data if available
  if (userData) {
    // Extract the different parts of the user data
    const { profileData, experienceData, educationData } = userData;

    // Check the length of educationData, if 1, then card needs to be longer
    let greaterThanOne = educationData.length > 1;

    return (
      <div className="FullProfile-Container">
        {errors.length > 1 && <AlertTemplate messages={errors} />}
        <div className="FullProfile-content">
          <div className="FullProfile-img-container">
            <img
              src={`/sample-uploads/profile-pictures/${profilePicPath}`}
              alt={`${profileData.firstName} Profile`}
              className="FullProfile-img"
            />
          </div>
          <h1>{`${profileData.firstName} ${profileData.lastName}`}</h1>
          <CandidateResume />
          <div className="FullProfile-info-bio-container">
            <div className="FullProfile-user-info">
              <ul className="FullProfile-user-info-list">
                <li>
                  <FontAwesomeIcon icon={faUser} />
                  <i> @{profileData.username}</i>
                </li>
                <li>
                  <div className="FullProfile-link-container">
                    <FontAwesomeIcon
                      icon={faEnvelope}
                      className="FullProfile-link-icon"
                    />{" "}
                    <span
                      onClick={() => copyEmailToClipboard(profileData.email)}
                      className="FullProfile-user-info-link"
                      id="user-email-large-screen"
                    >
                      {profileData.email}
                    </span>
                    <span
                      onClick={() => copyEmailToClipboard(profileData.email)}
                      id="user-email-small-screens"
                      className="FullProfile-user-info-link"
                    >
                      {" "}
                      Copy email
                    </span>
                    <Tooltip
                      isOpen={emailCopied}
                      target={
                        "user-email-large-screen" || "user-email-small-screen"
                      }
                      toggle={toggleTooltip}
                    >
                      Email copied.
                    </Tooltip>
                  </div>
                </li>
                <li>
                  <FontAwesomeIcon icon={faLocationDot} />
                  {` ${profileData.city}, ${profileData.state}`}
                </li>
                {profileData.gender && (
                  <li>
                    <div>
                      <FontAwesomeIcon icon={faPersonHalfDress} />{" "}
                      {profileData.gender.replace(/\b\w/g, (match) =>
                        match.toUpperCase()
                      )}
                    </div>
                  </li>
                )}
                {profileData.linkedinUrl && (
                  <li>
                    <div className="FullProfile-link-container">
                      <FontAwesomeIcon
                        icon={faLinkedin}
                        className="FullProfile-link-icon"
                      />
                      <a
                        href={profileData.linkedinUrl}
                        target="_blank"
                        className="FullProfile-user-info-link"
                        rel="noreferrer"
                      >
                        Visit
                      </a>
                    </div>
                  </li>
                )}
              </ul>
            </div>
            <div className="FullProfile-bio-container">
              <article>
                <h3 className="FullProfile-bio-container-heading">Bio</h3>
                <div className="FullProfile-bio-container-placeholder"></div>
                <p>{profileData.bio}</p>
              </article>
            </div>
          </div>
        </div>
        {experienceData.length === 0 && educationData.length === 0 ? (
          ""
        ) : (
          <div className="FullProfile-experience-education">
            <h2>Education</h2>
            {educationData.length > 0 ? (
              <EducationList
                educationData={educationData}
                eduUsername={username}
                greaterThanOne={greaterThanOne}
              />
            ) : (
              ""
            )}
            {experienceData.length > 1 ? (
              <div>
                <hr />
                <h2>Work Experience</h2>
                <ExperienceList
                  experienceData={experienceData}
                  roleUsername={username}
                />
              </div>
            ) : (
              ""
            )}
          </div>
        )}
      </div>
    );
  }
};
export default FullProfile;
