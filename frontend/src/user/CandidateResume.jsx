import React, { useState } from "react";
import { Button, Modal, ModalBody } from "reactstrap";
import "./CandidateResume.css";

const CandidateResume = () => {
  const [showResume, setShowResume] = useState(false);
  const toggleResume = () => setShowResume(!showResume);

  return (
    <>
      <Button id="open-btn" onClick={toggleResume}>
        View Full Resume
      </Button>
      <Modal
        isOpen={showResume}
        toggle={toggleResume}
        size="xl"
        style={{ marginLeft: "auto", marginRight: "auto" }}
        id="resume-model-dialog"
      >
        <ModalBody id="resume-modal-content">
          <iframe
            src={"/assets/sample-resume.pdf"}
            width="100%"
            height="100%"
            title="Resume"
            className="resume-content"
          />
        </ModalBody>
        <Button onClick={toggleResume} id="close-btn">
          Close
        </Button>
      </Modal>
    </>
  );
};
export default CandidateResume;
