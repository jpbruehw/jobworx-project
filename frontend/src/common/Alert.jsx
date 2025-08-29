import { useState } from "react";
import { Alert } from "reactstrap";
import "./Alert.css";

function AlertTemplate({
  color = "danger",
  messages = [],
  showLinkToJobs = false,
  username = "",
}) {
  const [visible, setVisible] = useState(true);

  const onDismiss = () => setVisible(false);

  if (messages.length > 0 && !showLinkToJobs) {
    return (
      <div className="AlertContainer">
        <Alert color={color} isOpen={visible} toggle={onDismiss}>
          {messages.map((error) => (
            <p className="mb-0 small" key={error}>
              {error}
            </p>
          ))}
        </Alert>
      </div>
    );
  } else if (showLinkToJobs) {
    return (
      <div className="AlertContainer">
        <Alert color={color} isOpen={visible} toggle={onDismiss}>
          {showLinkToJobs && messages.length === 0 && username ? (
            <p className="mb-0">
              Job successfully created,{" "}
              <a
                className="alert-link"
                href={`/users/${username}/jobs/posted`}
                rel="noreferrer"
                target="_blank"
              >
                click to view active listings.
              </a>
            </p>
          ) : (
            messages.map((error) => (
              <p className="mb-0 small" key={error}>
                {error}
              </p>
            ))
          )}
        </Alert>
      </div>
    );
  }
}

export default AlertTemplate;
