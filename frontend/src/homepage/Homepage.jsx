import React, { useState, useEffect, useContext } from "react";
import JobList from "../jobs/JobList";
import BaseSpinner from "../common/Spinner";
import JobWorxApi from "../api/api";
import NoResultsFound from "../common/NoResultsFound";
import "./Homepage.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBriefcase } from "@fortawesome/free-solid-svg-icons";
import { Button } from "reactstrap";
import UserContext from "../auth/UserContext";

const Homepage = () => {
  const { currentUser } = useContext(UserContext);
  const [isLoading, setIsLoading] = useState(false);
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        const jobs = await JobWorxApi.mostRecentJobs();
        console.log("MOST RECENT JOBS RESPONSE")
        console.log(jobs)
        setJobs(jobs);
      } catch (err) {
        console.error("Error fetching most recent jobs:", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const elements = document.querySelectorAll(".animate-on-scroll");
      elements.forEach((element) => {
        const elementTop = element.getBoundingClientRect().top;
        const windowHeight = window.innerHeight;
        if (elementTop < windowHeight) {
          element.classList.add("slide-in");
        }
      });
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    const animateOnLoad = () => {
      const elements = document.querySelectorAll(".animate-on-load");
      elements.forEach((element) => {
        element.classList.add("slide-in");
      });
    };

    animateOnLoad();
  }, []);

  return (
    <>
      {isLoading && <BaseSpinner />}
      <div className="Homepage">
        <div className="Homepage-banner-container animate-on-load">
          <div className="Homepage-banner-left">
            <div className="title-container">
              <h1 id="Homepage-banner-title">Find Leads Faster!</h1>
            </div>
            <div className="Homepage-banner-info-container animate-on-load">
              <p id="Homepage-banner-info">
                JobWorx is the best way for SMEs to find top tier talent and for
                talent to find jobs faster. Don't waste your time scrolling
                endlessly through job listings that are already closed. All our
                listing are verified. If it is on JobWorx, it is real.
              </p>
            </div>
          </div>
          <div id="Homepage-banner-img-container">
            <div className="Homepage-banner-image-inner-container">
              <img
                src="/assets/banner-main.png"
                alt="banner"
                id="Homepage-banner-img"
              />
            </div>
          </div>
        </div>
        <div className="Homepage-more-info-container animate-on-load">
          <h1 className="Homepage-more-info-header">
            The Fastest way to Find Jobs and Talent
          </h1>
          <div className="Homepage-more-info-graphics-container">
            <div className="Homepage-more-info-graphic animate-on-load">
              <img
                className="Homepage-more-info-graphic-img"
                src="/assets/homepage-items/search.svg"
                alt="easy search"
              />
              <article>
                <h3 className="Homepage-more-info-graphic-header">
                  Easy Search
                </h3>
                <p className="Homepage-more-info-graphic-desc">
                  Find everything you need to know in seconds.
                </p>
              </article>
            </div>
            <div className="Homepage-more-info-graphic animate-on-load">
              <img
                className="Homepage-more-info-graphic-img"
                src="/assets/homepage-items/verified.svg"
                alt="verified jobs"
              />
              <article>
                <h3 className="Homepage-more-info-graphic-header animate-on-load">
                  Apply with Confidence
                </h3>
                <p className="Homepage-more-info-graphic-desc">
                  All our listings and users are verified and filtered to
                  deliver what you need.
                </p>
              </article>
            </div>
            <div className="Homepage-more-info-graphic animate-on-load">
              <img
                className="Homepage-more-info-graphic-img"
                src="/assets/homepage-items/up-to-date.svg"
                alt="stay ahead"
              />
              <article>
                <h3 className="Homepage-more-info-graphic-header">
                  Stay Ahead
                </h3>
                <p className="Homepage-more-info-graphic-desc">
                  Take advantage of our fast growing network and be the first to
                  know when new listings are posted.
                </p>
              </article>
            </div>
          </div>
          {!currentUser && (
            <Button
              href="/register"
              className="Homepage-more-info-sign-up animate-on-scroll"
            >
              Sign Up
            </Button>
          )}
        </div>
        <div className="Homepage-banner-img-container-2 animate-on-scroll">
          <div className="Homepage-banner-2-content animate-on-scroll">
            <FontAwesomeIcon
              className="Homepage-banner-2-briefcase-icon"
              icon={faBriefcase}
            />
            <h1>
              We've helped dozens of companies{" "}
              <span className="Homepage-banner-2-company-em">
                <em>fill positions fast</em>
              </span>{" "}
              and empowered{" "}
              <span className="Homepage-banner-2-job-seeker-em">
                <em>thousands</em>
              </span>{" "}
              of job seekers to make their next move.
            </h1>
            <hr />
            {!currentUser && (
              <Button href="/register" className="Homepage-more-info-sign-up">
                Sign Up
              </Button>
            )}
          </div>
        </div>
        <div className="Homepage-banner-three-container animate-on-scroll">
          <h1>Committed Customer Focus</h1>
          <div className="Homepage-banner-three-content animate-on-scroll">
            <div className="Homepage-banner-three-item animate-on-scroll">
              <img
                className="Homepage-banner-three-img"
                alt="Banner Image"
                src="/assets/homepage-items/diamond.svg"
              />
              <article className="Homepage-banner-three-item-desc">
                <h3>Real and Reliable Listings</h3>
                <p>
                  Our team of experts verify the authenticity of all listings.
                  If it is on our site, it is open.
                </p>
              </article>
            </div>
            <div className="Homepage-banner-three-item animate-on-scroll">
              <img
                className="Homepage-banner-three-img"
                alt="Banner Image"
                src="/assets/homepage-items/decision-tree.svg"
              />
              <article className="Homepage-banner-three-item-desc">
                <h3>Personalized Results</h3>
                <p>
                  Find jobs and candidates where you are. Use our advanced
                  filtering to find only the most relevant results.
                </p>
              </article>
            </div>
            <div className="Homepage-banner-three-item animate-on-scroll">
              <img
                className="Homepage-banner-three-img"
                alt="Banner Image"
                src="/assets/homepage-items/stopwatch.svg"
              />
              <article className="Homepage-banner-three-item-desc">
                <h3>Save Time and Money Now</h3>
                <p>
                  Your time is valuable, don't waste it searching endlessly.
                  Everything you need is one click away.
                </p>
              </article>
            </div>
            <div className="Homepage-banner-three-item animate-on-scroll">
              <img
                className="Homepage-banner-three-img"
                alt="Banner Image"
                src="/assets/homepage-items/heavy-lifting.svg"
              />
              <article className="Homepage-banner-three-item-desc">
                <h3>No Heavy Lifting</h3>
                <p>
                  We make hiring easy. All candidates are screened and verified
                  before applying.
                </p>
              </article>
            </div>
          </div>
          {!currentUser && (
            <Button
              href="/register"
              className="Homepage-more-info-sign-up animate-on-scroll"
            >
              Sign Up
            </Button>
          )}
        </div>
        {/* <div className="container text-center"></div> */}
        <div className="Homepage-FivMostRecentJobs animate-on-scroll">
          <h1 className="Homepage-jobs-heading animate-on-scroll">
            Check out these new jobs! Apply now.
          </h1>
          {jobs.length > 0 ? (
            <div className="Homepage-jobs">
              <div className="Homepage-job-container animate-on-scroll">
                <JobList jobs={jobs} />
              </div>
              {!currentUser && (
                <Button
                  href="/register"
                  className="Homepage-more-info-sign-up jobs-button animate-on-scroll"
                >
                  Sign Up
                </Button>
              )}
            </div>
          ) : (
            <NoResultsFound />
          )}
        </div>
        <footer className="Homepage-footer-container">
          <div className="Homepage-footer">
            <div className="Homepage-footer-left">
              <ul className="Homepage-footer-links">
                <h5>About JobWorx</h5>
                <li>
                  <a href="/about">About</a>
                </li>
                <li>
                  <a href="/register">I want to find a job.</a>
                </li>
                <li>
                  <a href="/register">I want to hire.</a>
                </li>
              </ul>
            </div>
            <div className="Homepage-footer-center">
              <ul className="Homepage-footer-links">
                <h5>Policies</h5>
                <li>
                  <a href="/privacy-policy">Privacy Policy</a>
                </li>
                <li>
                  <a href="/terms-of-use">Terms of Use</a>
                </li>
              </ul>
            </div>
            <div className="Homepage-footer-right">
              <ul className="Homepage-footer-links">
                <h5>Customer Support</h5>
                <li>
                  <a href="/contact">Contact Us</a>
                </li>
                <li>
                  <a href="/enterprise-support">Enterprise Support</a>
                </li>
              </ul>
            </div>
          </div>
          <div className="Homepage-footer-bottom">
            <img src="/navbar-logo.svg" alt="jobworx-logo" id="footer-img" />
            <div className="Homepage-footer-bottom-copyright">
              <p>
                <span>&#169;</span> 2024 JobWorx Incorporated. All Rights
                Reserved.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
};
export default Homepage;
