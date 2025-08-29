import { Route, Routes, Navigate } from "react-router-dom";
import Homepage from "../homepage/Homepage";
import CompanyForm from "../companies/CompanyForm";
import JobForm from "../jobs/JobForm";
import MyListings from "../jobs/MyListings";
import MyApplications from "../user/MyApplications";
import MyCandidates from "../user/MyCandidates";
import FilteredCandidateSearch from "../search/FilteredCandidateSearch";
import ProfileForm from "../user/ProfileForm";
import FilteredJobSearch from "../search/FilteredJobSearch";
import FilteredCompanySearch from "../search/FilteredCompanySearch";
import LoginForm from "../auth/LoginForm";
import RegisterForm from "../auth/RegisterForm";
import CompanyJobs from "../companies/CompanyJobs";
import FullProfile from "../user/FullProfile";
import AddExperienceEducationForm from "../user/EducationExperienceForm";

function AppRoutes({ login, signup, logout }) {
  // console.debug("Routes", `login=${typeof login}`, `register=${typeof signup}`);
  return (
    <Routes>
      <Route path="/" element={<Homepage />} />
      <Route path="/login" element={<LoginForm login={login} />} />
      <Route path="/register" element={<RegisterForm signup={signup} />} />
      <Route path="/companies" element={<FilteredCompanySearch />} />
      <Route path="/companies/:handle" element={<CompanyJobs />} />
      <Route path="/companies/myorg/:username" element={<CompanyForm />} />
      <Route path="/users" element={<FilteredCandidateSearch />} />
      <Route
        path="/users/:username/edit"
        element={<ProfileForm logout={logout} />}
      />
      <Route path="/users/view/:username" element={<FullProfile />} />
      <Route
        path="/users/:username/experience/edit/:roleId"
        element={
          <AddExperienceEducationForm
            edOrExp={"experience"}
            editOrCreate={"edit"}
          />
        }
      />
      <Route
        path="/users/:username/experience/create"
        element={
          <AddExperienceEducationForm
            edOrExp={"experience"}
            editOrCreate={"create"}
          />
        }
      />
      <Route
        path="/users/:username/education/edit/:eduId"
        element={
          <AddExperienceEducationForm
            edOrExp={"education"}
            editOrCreate={"edit"}
          />
        }
      />
      <Route
        path="/users/:username/education/create"
        element={
          <AddExperienceEducationForm
            edOrExp={"education"}
            editOrCreate={"create"}
          />
        }
      />
      <Route
        path="/users/:username/:handle/applicants"
        element={<MyCandidates />}
      />
      <Route path="/users/:username/jobs/posted" element={<MyListings />} />
      <Route
        path="/users/:username/jobs/applied"
        element={<MyApplications />}
      />
      <Route path="/jobs" element={<FilteredJobSearch />} />
      <Route path="/jobs/edit/:jobId" element={<JobForm />} />
      <Route path="/jobs/create" element={<JobForm />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default AppRoutes;
