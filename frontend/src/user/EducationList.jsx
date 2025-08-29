import React from "react";
import EducationCard from "./EducationCard";
import "./EducationList.css";

const EducationList = ({ educationData, eduUsername, greaterThanOne }) => {
  return (
    <div className="EducationList">
      {educationData.map((e) => (
        <EducationCard
          key={e.eduId}
          eduId={e.eduId}
          eduUsername={eduUsername}
          institution={e.institution}
          eduStart={e.eduStart}
          eduEnd={e.eduEnd}
          eduType={e.eduType}
          greaterThanOne={greaterThanOne}
        />
      ))}
    </div>
  );
};
export default EducationList;
