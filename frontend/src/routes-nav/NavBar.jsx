import React, { useContext, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Navbar,
  Collapse,
  NavbarBrand,
  NavbarToggler,
  Nav,
  NavLink,
  NavItem,
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem,
} from "reactstrap";
import UserContext from "../auth/UserContext";
import "./NavBar.css";

const Navigation = ({ logout }) => {
  const { currentUser } = useContext(UserContext);
  // Checks if the current url is the path, sets it to active if so
  const location = useLocation();
  const isActive = (targetRoute) => location.pathname === targetRoute;
  // Toggle and state for collapsed navbar
  const [isOpen, setIsOpen] = useState(false);
  const toggle = () => {
    setIsOpen(!isOpen);
  };
  // State and toggle to handle dropdown menus in navbar
  const [dropdownOrgOpen, setDropdownOrgOpen] = useState(false);
  const dropdownTogglerOrg = () => setDropdownOrgOpen(!dropdownOrgOpen);

  const [dropdownProfileOpen, setDropdownProfileOpen] = useState(false);
  const dropdownTogglerProfile = () =>
    setDropdownProfileOpen(!dropdownProfileOpen);

  function loggedInAdminNav() {
    return (
      <>
        <Dropdown
          nav
          inNavbar
          isOpen={dropdownOrgOpen}
          toggle={dropdownTogglerOrg}
        >
          <DropdownToggle nav caret className="dropdown">
            Manage Organization
          </DropdownToggle>
          <DropdownMenu>
            <DropdownItem>
              <NavLink
                className={
                  isActive(`/companies/myorg/${currentUser.username}`)
                    ? "active-link"
                    : "inactive-link"
                }
                href={`/companies/myorg/${currentUser.username}`}
              >
                My Company
              </NavLink>
            </DropdownItem>
            <DropdownItem>
              <NavLink
                className={
                  isActive(
                    `/users/${currentUser.username}/${currentUser.company}/applicants`
                  )
                    ? "active-link"
                    : "inactive-link"
                }
                href={`/users/${currentUser.username}/${currentUser.company}/applicants`}
              >
                View Applicants
              </NavLink>
            </DropdownItem>
            <DropdownItem>
              <NavLink
                className={
                  isActive("/jobs/create") ? "active-link" : "inactive-link"
                }
                href={`/jobs/create`}
              >
                Post Job
              </NavLink>
            </DropdownItem>
            <DropdownItem>
              <NavLink
                className={
                  isActive(`/users/${currentUser.username}/jobs/posted`)
                    ? "active-link"
                    : "inactive-link"
                }
                href={`/users/${currentUser.username}/jobs/posted`}
              >
                Active Listings
              </NavLink>
            </DropdownItem>
          </DropdownMenu>
        </Dropdown>
        <Dropdown
          nav
          inNavbar
          isOpen={dropdownProfileOpen}
          toggle={dropdownTogglerProfile}
        >
          <DropdownToggle nav caret className="dropdown">
            Manage Profile
          </DropdownToggle>
          <DropdownMenu>
            <DropdownItem>
              <NavLink
                className={
                  isActive(`/users/${currentUser.username}/edit`)
                    ? "active-link"
                    : "inactive-link"
                }
                href={`/users/${currentUser.username}/edit`}
              >
                Edit Information
              </NavLink>
            </DropdownItem>
            <DropdownItem>
              <NavLink
                className={
                  isActive(`/users/${currentUser.username}/experience/create`)
                    ? "active-link"
                    : "inactive-link"
                }
                href={`/users/${currentUser.username}/experience/create`}
              >
                Add Work Experience
              </NavLink>
            </DropdownItem>
            <DropdownItem>
              <NavLink
                className={
                  isActive(`/users/${currentUser.username}/education/create`)
                    ? "active-link"
                    : "inactive-link"
                }
                href={`/users/${currentUser.username}/education/create`}
              >
                Add Education
              </NavLink>
            </DropdownItem>
            <DropdownItem>
              <NavLink
                className={
                  isActive(`/users/view/${currentUser.username}`)
                    ? "active-link"
                    : "inactive-link"
                }
                href={`/users/view/${currentUser.username}`}
              >
                View Recruiter Profile
              </NavLink>
            </DropdownItem>
            <DropdownItem>
              <NavLink className="inactive-link" href="/" onClick={logout}>
                Logout
              </NavLink>
            </DropdownItem>
          </DropdownMenu>
        </Dropdown>
        <NavItem>
          <NavLink
            className={
              isActive(`/users/${currentUser.username}/jobs/applied`)
                ? "active-link"
                : "inactive-link"
            }
            href={`/users/${currentUser.username}/jobs/applied`}
          >
            My Applications
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink
            className={isActive("/users") ? "active-link" : "inactive-link"}
            href={"/users"}
          >
            Find Candidates
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink
            className={isActive("/companies") ? "active-link" : "inactive-link"}
            href={"/companies"}
          >
            Search Companies
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink
            className={isActive("/jobs") ? "active-link" : "inactive-link"}
            href={"/jobs"}
          >
            Search Jobs
          </NavLink>
        </NavItem>
      </>
    );
  }

  function loggedInNotAdminNav() {
    return (
      <>
        <Dropdown
          nav
          inNavbar
          isOpen={dropdownProfileOpen}
          toggle={dropdownTogglerProfile}
        >
          <DropdownToggle nav caret className="dropdown">
            Manage Profile
          </DropdownToggle>
          <DropdownMenu>
            <DropdownItem>
              <NavLink
                className={
                  isActive(`/users/${currentUser.username}/edit`)
                    ? "active-link"
                    : "inactive-link"
                }
                href={`/users/${currentUser.username}/edit`}
              >
                Edit Information
              </NavLink>
            </DropdownItem>
            <DropdownItem>
              <NavLink
                className={
                  isActive(`/users/${currentUser.username}/experience/create`)
                    ? "active-link"
                    : "inactive-link"
                }
                href={`/users/${currentUser.username}/experience/create`}
              >
                Add Work Experience
              </NavLink>
            </DropdownItem>
            <DropdownItem>
              <NavLink
                className={
                  isActive(`/users/${currentUser.username}/education/create`)
                    ? "active-link"
                    : "inactive-link"
                }
                href={`/users/${currentUser.username}/education/create`}
              >
                Add Education
              </NavLink>
            </DropdownItem>
            <DropdownItem>
              <NavLink
                className={
                  isActive(`/users/view/${currentUser.username}`)
                    ? "active-link"
                    : "inactive-link"
                }
                href={`/users/view/${currentUser.username}`}
              >
                View Recruiter Profile
              </NavLink>
            </DropdownItem>
            <DropdownItem>
              <NavLink className="inactive-link" href="/" onClick={logout}>
                Logout
              </NavLink>
            </DropdownItem>
          </DropdownMenu>
        </Dropdown>
        <NavItem>
          <NavLink
            className={
              isActive(`/users/${currentUser.username}/jobs/applied`)
                ? "active-link"
                : "inactive-link"
            }
            href={`/users/${currentUser.username}/jobs/applied`}
          >
            My Applications
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink
            className={isActive("/companies") ? "active-link" : "inactive-link"}
            href={"/companies"}
          >
            Search Companies
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink
            className={isActive("/jobs") ? "active-link" : "inactive-link"}
            href={"/jobs"}
          >
            Search Jobs
          </NavLink>
        </NavItem>
      </>
    );
  }

  function loggedOutNav() {
    return (
      <>
        <NavItem>
          <NavLink
            href={"/login"}
            className={isActive("/login") ? "active-link" : "inactive-link"}
          >
            Login
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink
            href={"/register"}
            className={
              isActive("/register") ? "register-link-active" : "register-link"
            }
          >
            Sign Up
          </NavLink>
        </NavItem>
      </>
    );
  }

  return (
    <>
      <Navbar
        className="Navigation"
        fixed="top"
        expand={currentUser ? (currentUser.isAdmin ? "xl" : "md") : "xs"}
      >
        <NavbarBrand href="/">
          <img
            alt="jobworx-logo"
            // src={process.env.PUBLIC_URL + "/navbar-logo.svg"}
            src="/navbar-logo.svg"
            className="NavBar-jobworx-logo"
          />
        </NavbarBrand>
        <NavbarToggler onClick={toggle} className="toggler" />
        <Collapse isOpen={isOpen} navbar>
          <Nav navbar className="ms-auto">
            {currentUser
              ? currentUser.isAdmin
                ? loggedInAdminNav()
                : loggedInNotAdminNav()
              : loggedOutNav()}
          </Nav>
        </Collapse>
      </Navbar>
    </>
  );
};
export default Navigation;
