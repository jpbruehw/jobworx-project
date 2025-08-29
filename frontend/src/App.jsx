import { useState, useEffect } from "react";
import { BrowserRouter as Router } from "react-router-dom";
import useLocalStorage from "./hooks/useLocalStorage";
import Navigation from "./routes-nav/NavBar";
import AppRoutes from "./routes-nav/AppRoutes";
import BaseSpinner from "./common/Spinner";
import JobWorxApi from "./api/api";
import UserContext from "./auth/UserContext";
import { jwtDecode } from "jwt-decode";

// Key name for storing token in localStorage for "remember me" re-login
const TOKEN_STORAGE_ID = "jobworx-token";

/** JobWorx application.
 *
 * - infoLoaded: has user data been pulled from API?
 *   (this manages spinner for "loading...")
 *
 * - currentUser: user obj from API. This becomes the canonical way to tell
 *   if someone is logged in. This is passed around via context throughout app.
 *
 * - token: for logged in users, this is their authentication JWT.
 *   Is required to be set for most API calls. This is initially read from
 *   localStorage and synced to there via the useLocalStorage hook.
 *
 * App -> Routes
 */
function App() {
  const [infoLoaded, setInfoLoaded] = useState(false);
  const [applicationIds, setApplicationIds] = useState(new Set([]));
  const [currentUser, setCurrentUser] = useState(null);
  const [userCompany, setUserCompany] = useState(null);
  const [token, setToken] = useLocalStorage(TOKEN_STORAGE_ID);

  // console.debug(
  //   "App",
  //   "infoLoaded=",
  //   infoLoaded,
  //   "currentUser=",
  //   currentUser,
  //   "token=",
  //   token
  // );
  // Load user info from API. Until a user is logged in and they have a token,
  // this should not run. It only needs to re-run when a user logs out, so
  // the value of the token is a dependency for this effect.
  useEffect(() => {
    // console.debug("App useEffect loadUserInfo", "token=", token);

    async function getCurrentUser() {
      try {
        if (token) {
          let { username } = jwtDecode(token);
          // put the token on the Api class so it can use it to call the API.
          JobWorxApi.token = token;
          let currentUser = await JobWorxApi.getCurrUser(username);
          setCurrentUser(currentUser);
          setApplicationIds(new Set(currentUser.applications));
        } else {
          // Clear user data if token is null or undefined
          setCurrentUser(null);
          setApplicationIds(new Set());
        }
      } catch (err) {
        console.error("App loadUserInfo: problem loading", err);
        setCurrentUser(null);
      }
      setInfoLoaded(true);
    }

    // Execute getCurrentUser only if the token exists
    if (token) {
      // Set infoLoaded to false before fetching user info
      setInfoLoaded(false);
      getCurrentUser();
    } else {
      // If token is null or undefined, clear user data
      setCurrentUser(null);
      setApplicationIds(new Set());
      // Set infoLoaded to true if no token is present
      setInfoLoaded(true);
    }
  }, [token]);

  // Retrieve the user's company information if the user is an admin
  useEffect(() => {
    async function getCompanyInfo() {
      try {
        let companyInfo = await JobWorxApi.getCompany(currentUser.company);
        setUserCompany(companyInfo);
        // log companyInfo here
        // console.log("userCompany:", companyInfo);
      } catch (error) {
        console.error("Error fetching company information:", error);
      }
    }

    if (currentUser && currentUser.company) {
      getCompanyInfo();
    }
  }, [currentUser]);

  /** Handles site-wide logout. */
  function logout() {
    setToken(null);
    setCurrentUser(null);
    setUserCompany(null);
    setApplicationIds(null);
  }

  /** Handles site-wide signup.
   *
   * Automatically logs them in (set token) upon signup.
   *
   * Make sure you await this function and check its return value!
   */
  async function signup(signupData) {
    try {
      let token = await JobWorxApi.register(signupData);
      setToken(token);
      return { success: true };
    } catch (errors) {
      console.error("signup failed", errors);
      return { success: false, errors };
    }
  }

  /** Handles site-wide login.
   *
   * Make sure you await this function and check its return value!
   */
  async function login(loginData) {
    try {
      let token = await JobWorxApi.login(loginData);
      setToken(token);
      return { success: true };
    } catch (errors) {
      console.error("login failed", errors);
      return { success: false, errors };
    }
  }

  /** Checks if a job has been applied for. */
  function hasAppliedToJob(id) {
    return applicationIds.has(id);
  }

  /** Apply to a job: make API call and update set of application IDs. */
  function applyToJob(id) {
    if (hasAppliedToJob(id)) return;
    JobWorxApi.applyToJob(currentUser.username, id);
    setApplicationIds(new Set([...applicationIds, id]));
  }

  if (!infoLoaded) return <BaseSpinner />;

  return (
    <Router>
      <UserContext.Provider
        value={{
          currentUser,
          userCompany,
          setCurrentUser,
          hasAppliedToJob,
          applyToJob,
        }}
      >
        <div className="App">
          <Navigation logout={logout} />
          <AppRoutes login={login} signup={signup} logout={logout} />
        </div>
      </UserContext.Provider>
    </Router>
  );
}
export default App;
