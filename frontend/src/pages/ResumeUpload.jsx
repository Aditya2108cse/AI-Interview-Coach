import { useState } from "react";
import api from "../services/api";

function ResumeUpload() {

  const [file, setFile] = useState(null);

  const uploadResume = async () => {

    if (!file) {
      alert("Choose a resume first.");
      return;
    }

    const formData = new FormData();

    formData.append("resume", file);

    try {

      await api.post(
        "/resume/upload",
        formData,
        {
          headers: {
            "Content-Type":"multipart/form-data"
          }
        }
      );

      alert("Resume Uploaded Successfully!");

    } catch {

      alert("Upload Failed");

    }

  };

  return (

    <div>

      <h1>Upload Resume</h1>

      <input
        type="file"
        accept=".pdf,.docx"
        onChange={(e)=>setFile(e.target.files[0])}
      />

      <br/><br/>

      <button onClick={uploadResume}>
        Upload Resume
      </button>

    </div>

  );

}

export default ResumeUpload;