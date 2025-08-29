import gif from "./not-found-gif.gif";
import "./NoResultsFound.css";

const NoResultsFound = () => {
  return (
    <div className="NoResults-container">
      <img src={gif} alt="no results found" />
    </div>
  );
};
export default NoResultsFound;
