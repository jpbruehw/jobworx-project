import React from "react";
import CompanyCard from "./CompanyCard";
import "./CompanyList.css";

const CompanyList = ({ companies }) => {
  return (
    <div className="CompanyList">
      {companies.map((c) => (
        <CompanyCard
          key={c.id}
          id={c.id}
          city={c.city}
          state={c.state}
          name={c.name}
          website={c.website}
          byteaLogo={c.byteaLogo}
          description={c.description}
          handle={c.handle}
        />
      ))}
    </div>
  );
};
export default CompanyList;
