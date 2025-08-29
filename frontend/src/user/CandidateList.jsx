import React from "react";
import CandidateCard from "./CandidateCard";
import "./CandidateList.css";

const CandidateList = ({ users }) => {
  return (
    <div className="CandidateList-container">
      {users.map((u) => (
        <CandidateCard
          key={u.username}
          username={u.username}
          firstName={u.firstName}
          lastName={u.lastName}
          email={u.email}
          bio={u.bio}
          city={u.city}
          state={u.state}
        />
      ))}
    </div>
  );
};
export default CandidateList;
