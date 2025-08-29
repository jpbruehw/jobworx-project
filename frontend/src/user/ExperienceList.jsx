import React from "react";
import ExperienceCard from "./ExperienceCard";

const ExperienceList = ({ experienceData, roleUsername }) => {
  return (
    <div>
      {experienceData.map((e) => (
        <ExperienceCard
          key={e.id}
          roleId={e.id}
          roleUsername={roleUsername}
          roleTitle={e.role}
          roleStart={e.roleStart}
          roleEnd={e.roleEnd}
          description={e.description}
          company={e.company}
        />
      ))}
    </div>
  );
};
export default ExperienceList;
