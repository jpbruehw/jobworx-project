//import { useEffect } from "react";
import { Spinner } from "reactstrap";
import "./Spinner.css";

const BaseSpinner = () => {
//   // Set a flag to track whether the component is mounted
//   let isMounted = true;

//   useEffect(() => {
//     // Set the flag to false when the component is unmounted
//     return () => {
//       isMounted = false;
//     };
//   }, []);
  return (
    <div className="SpinnerContainer">
      <div className="Spinner">
        <h3 className="spinner-heading">Loading...</h3>
        <Spinner color="info" type="grow" className="spinner-1" />
        <Spinner color="info" type="grow" className="spinner-2" />
        <Spinner color="info" type="grow" className="spinner-3" />
      </div>
    </div>
  );
};
export default BaseSpinner;
