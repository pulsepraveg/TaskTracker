import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import { updateUser } from "../../store/slice/authSlice";

const UserProfilePanel = ({ user, onClose }) => {
  const dispatch = useDispatch();
  const [isVisible, setIsVisible] = useState(false);
  const [formData, setFormData] = useState({
    first_name: user.first_name || "",
    last_name: user.last_name || "",
    email: user.email || "",
    username: user.username || "",
    department: user.department || [],
    role: user.role || [],
  });

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileUpdate = async () => {
    console.log(formData)
    const res = await dispatch(updateUser(formData));
    if (!updateUser.rejected.match(res)) {
      toast.success("Profile updated successfully");
    } else {
      toast.error("Something went wrong");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50"
        onClick={handleClose}
      ></div>

      {/* Slide-in Panel */}
      <div
        className={`relative w-full max-w-sm h-full transform transition-transform duration-300 ease-in-out ${
          isVisible ? "translate-x-0" : "translate-x-full"
        } bg-white text-gray-800 shadow-2xl flex flex-col`}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200 bg-white">
          <h2 className="text-3xl font-semibold">Profile</h2>
          <button
            onClick={handleClose}
            className="text-gray-500 hover:text-black text-2xl font-light"
          >
            &times;
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {[ // Editable / Non-editable inputs
            {
              label: "First Name",
              name: "first_name",
              editable: true,
            },
            {
              label: "Last Name",
              name: "last_name",
              editable: true,
            },
            {
              label: "Username",
              name: "username",
              editable: user.editable,
            },
            {
              label: "Email",
              name: "email",
              editable: user.editable,
            },
          ].map((field) => (
            <div key={field.name}>
              <label className="block text-sm font-medium mb-1 text-gray-700">
                {field.label}
              </label>
              <div className="relative">
                <input
                  type="text"
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  disabled={!field.editable}
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  className={`w-full border border-gray-300 rounded-sm px-4 py-2 placeholder-gray-400 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition
                    ${field.editable ? "bg-gray-50" : "bg-gray-100 opacity-70"}
                  `}
                />
                {field.editable && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                    ✏️
                  </span>
                )}
              </div>
            </div>
          ))}

          {/* Department (non-editable) */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Department
            </label>
            <input
              type="text"
              value={formData.department.map((d) => d.name).join(", ") || "-"}
              disabled
              className="w-full border border-gray-300 rounded-sm px-4 py-2 bg-gray-100 text-gray-800 opacity-70"
            />
          </div>

          {/* Role (always disabled) */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Role
            </label>
            <input
              type="text"
              value={formData.role.map((r) => r.name).join(", ") || "-"}
              disabled
              className="w-full border border-gray-300 rounded-sm px-4 py-2 bg-gray-100 text-gray-800 opacity-70"
            />
          </div>
        </div>

        {/* Footer */}
        {user.editable && (
          <div className="border-t border-gray-200 bg-white px-6 py-4 flex justify-end">
            <button
              onClick={handleProfileUpdate}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2 rounded-sm transition"
            >
              Save Changes
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfilePanel;
