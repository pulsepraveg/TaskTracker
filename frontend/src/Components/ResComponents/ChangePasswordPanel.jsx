import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import { updatePassword } from "../../store/slice/authSlice";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";

const ChangePasswordPanel = ({ onClose }) => {
  const dispatch = useDispatch();
  const [isVisible, setIsVisible] = useState(false);
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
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

  const toggleVisibility = (field) => {
    setShowPassword((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleChangePassword = async () => {
    const { currentPassword, newPassword, confirmPassword } = formData;

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("All fields are required.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    const payload = {
      old_password: currentPassword,
      new_password: newPassword,
    };

    console.log(payload)

    const res = await dispatch(updatePassword(payload));
    if (!updatePassword.rejected.match(res)) {
      toast.success("Password updated successfully");
      handleClose();
    } else {
      toast.error("Failed to update password");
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
        className={`relative w-full max-w-sm h-full transform transition-transform duration-300 ease-in-out ${isVisible ? "translate-x-0" : "translate-x-full"
          } bg-white text-gray-800 shadow-2xl flex flex-col`}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200 bg-white">
          <h2 className="text-2xl font-semibold">Change Password</h2>
          <button
            onClick={handleClose}
            className="text-gray-500 hover:text-black text-2xl font-light"
          >
            &times;
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {[
            {
              label: "Current Password",
              name: "currentPassword",
            },
            {
              label: "New Password",
              name: "newPassword",
            },
            {
              label: "Confirm New Password",
              name: "confirmPassword",
            },
          ].map((field) => (
            <div key={field.name}>
              <label className="block text-sm font-medium mb-1 text-gray-700">
                {field.label}
              </label>
              <div className="relative">
                <input
                  type={showPassword[field.name] ? "text" : "password"}
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-sm px-4 py-2 bg-gray-50 placeholder-gray-400 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                />
                <button
                  type="button"
                  onClick={() => toggleVisibility(field.name)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg focus:outline-none"
                >
                  {showPassword[field.name] ? <AiFillEyeInvisible /> : <AiFillEye />}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 bg-white px-6 py-4 flex justify-end">
          <button
            onClick={handleChangePassword}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2 rounded-sm transition"
          >
            Update Password
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChangePasswordPanel;
