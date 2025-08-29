import JobCard from "./JobCard.jsx";
import "./JobList.jsx";

const JobList = ({ jobs }) => {
  return (
    <div className="JobList">
      {jobs.map((j) => (
        <JobCard
          key={j.id}
          id={j.id}
          title={j.title}
          minSalary={j.minSalary}
          maxSalary={j.maxSalary}
          description={j.description}
          category={j.category}
          seniority={j.seniority}
          city={j.city}
          state={j.state}
          benefits={j.benefits}
          dateCreated={j.dateCreated}
          companyHandle={j.companyHandle}
        />
      ))}
    </div>
  );
};
export default JobList;
