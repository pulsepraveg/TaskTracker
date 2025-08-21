import React, { useState, useEffect } from "react";
import { FiX } from "react-icons/fi";
import TagInputWithAutocomplete from "./TagInputWithAutocomplete";

const EditMilestoneModal = ({ milestone, onClose }) => {
  const [name, setName] = useState(milestone.name || "");
  const [responsiblePersons, setResponsiblePersons] = useState(milestone.responsible_persons || []);
  
  // TODO: You can also fetch all users and pass as prop
  const userList = [
    { id: 1, name: "Amit" },
    { id: 2, name: "Sneha" },
    { id: 3, name: "Ravi" },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const data = {
      project: milestone.project,
      name,
      responsible_persons: responsiblePersons, // IDs
    };

    // dispatch(updateMilestone(data)); // if using Redux
    console.log("Update Payload →", data);

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-gray-900/50 z-50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg relative w-full max-w-md shadow-lg">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-600 hover:text-red-600"
        >
          <FiX size={20} />
        </button>

        <h2 className="text-lg font-semibold mb-4">Edit Milestone</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">
              Milestone Name
            </label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded-md"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              Responsible Person(s)
            </label>
            <TagInputWithAutocomplete
              tags={responsiblePersons}
              setTags={setResponsiblePersons}
              userList={userList}
            />
          </div>

          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Update
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditMilestoneModal;
