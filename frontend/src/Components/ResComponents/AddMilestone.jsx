import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getProjects } from "../../store/slice/projectSlice";
import { useNavigate } from "react-router-dom";

export default function AddMilestone() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [projectId, setProjectId] = useState("");
  const [milestoneName, setMilestoneName] = useState("");
  const [responsiblePersons, setResponsiblePersons] = useState([]);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    const fetchProjects = async () => {
      const res = await dispatch(getProjects());
      if (!getProjects.rejected.match(res)) {
        setProjects(res.payload);
      }
    };
    fetchProjects();
  }, [dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      project: projectId,
      name: milestoneName,
      responsible_persons: responsiblePersons,
    };

    console.log("Form Submitted:", payload);
    // Dispatch createMilestone or API call here

    navigate("/milestone/list"); // redirect on success
  };

  return (
    <div className="p-6 max-w-2xl mx-auto bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-4">Add New Meeting Agenda</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 font-semibold">Project</label>
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="w-full border border-gray-300 rounded p-2"
            required
          >
            <option value="">Select Project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block mb-1 font-semibold">Agenda Name</label>
          <input
            type="text"
            value={milestoneName}
            onChange={(e) => setMilestoneName(e.target.value)}
            className="w-full border border-gray-300 rounded p-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-semibold">Responsible Person(s)</label>
          <input
            type="text"
            placeholder="Enter names separated by commas"
            value={responsiblePersons.join(", ")}
            onChange={(e) =>
              setResponsiblePersons(
                e.target.value.split(",").map((x) => x.trim())
              )
            }
            className="w-full border border-gray-300 rounded p-2"
          />
        </div>

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Submit
        </button>
      </form>
    </div>
  );
}
