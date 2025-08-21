import React, { useState } from "react";
import TagInputWithAutocomplete from "./TagInputWithAutocomplete";
import { Toaster } from "react-hot-toast";
import { useDispatch } from "react-redux";
import { addTask } from "../../store/slice/taskSlice";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import toast from "react-hot-toast";

const SubTaskModal = ({ isOpen, onClose, id }) => {
  if (!isOpen) return null;

  const dispatch = useDispatch();

  const [subTasks, setSubTasks] = useState({
    title: "",
    due_date: dayjs().add(7, "day").format("YYYY-MM-DD"),
    assigned_to_ids: [],
    parent_id: id,
  });

  const [errors, setErrors] = useState({});

  const handleSubTaskChange = (field, value) => {
    setSubTasks((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    const newErrors = {};
    if (!subTasks.title.trim()) newErrors.title = "Title is required";
    // if (!subTasks.due_date) newErrors.due_date = "Due date is required";
    if (!subTasks.assigned_to_ids.length)
      newErrors.assigned_to_ids = "Assign at least one user";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!subTasks.due_date) {
      const defaultDueDate = dayjs().add(7, "day").format("YYYY-MM-DD");
      handleSubTaskChange("due_date", defaultDueDate);
    }

    if (!validate()) return;

    try {
      const success = await handleAddSubTaskDB(); // <- capture result
      if (success) {
        toast.success("Subtask Added!");
        onClose();
        setSubTasks({
          title: "",
          due_date: "",
          assigned_to_ids: [],
          parent_id: id,
        });
        setErrors({});
      }
    } catch (error) {
      toast.error("Failed to submit subtask");
      console.error("Subtask Error:", error);
    }
  };



  // const handleAddSubTaskDB = async () => {
  //   const res = await dispatch(addTask(subTasks));
  //   if (addTask.rejected.match(res)) {
  //     toast.error(res.payload?.detail || "Failed to add subtask");
  //   }
  // };

  const handleAddSubTaskDB = async () => {
    const res = await dispatch(addTask(subTasks));
    if (addTask.rejected.match(res)) {
      toast.error(res.payload?.detail || "Failed to add subtask");
      return false;
    }
    return true;
  };


  return (
      <div className="max-h-[90vh] overflow-y-auto py-6 rounded">

        <div className="border-2 border-indigo-200 p-4 pb-7 mb-10 rounded-lg bg-gray-50">
          <h3 className="text-lg font-semibold mb-3">Sub Task</h3>
          <div className="mb-3 flex flex-col md:flex-row gap-4">
            {/* Due Date */}
            <div className="w-full md:w-1/2">

              <label className="block text-sm font-medium mb-1">Title</label>
              <div
                className={`flex items-center gap-3 rounded-sm border px-4 py-3 shadow-sm transition-all duration-200 bg-white focus-within:ring-2 ${errors.title
                  ? "border-red-500 ring-red-300"
                  : "border-gray-300 focus-within:ring-blue-400"
                  }`}
              >
                <input
                  id="subtask-title"
                  type="text"
                  placeholder="Enter sub-task title"
                  value={subTasks.title}
                  onChange={(e) => {
                    handleSubTaskChange("title", e.target.value);
                    setErrors((prev) => ({ ...prev, title: "" }));
                  }}
                  onFocus={() =>
                    setErrors((prev) => ({ ...prev, title: "" }))
                  }
                  className="flex-1 bg-transparent text-gray-800 placeholder-gray-400 outline-none text-base"
                  required
                />

                {/* Checkmark */}
                {!errors.title && subTasks.title && (
                  <svg
                    className="w-5 h-5 text-green-500 transition-opacity duration-200"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>

              {errors.title && (
                <p className="text-red-500 text-sm mt-1">{errors.title}</p>
              )}


              <label className="block text-sm font-medium mb-1 mt-3">Due date</label>
              <div
                className={`rounded-sm text-center border px-4 py-2 pt-2.5 bg-white shadow-sm transition-all duration-200 focus-within:ring-2 ${errors.dueDate
                  ? "border-red-500 ring-red-300"
                  : "border-gray-300 focus-within:ring-blue-400"
                  }`}
              >
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    value={
                      subTasks.due_date
                        ? dayjs(subTasks.due_date, "YYYY-MM-DD")
                        : dayjs().add(7, "day")
                    }
                    format="DD-MM-YYYY"
                    minDate={dayjs()}
                    onChange={(newValue) => {
                      if (!newValue) {
                        setErrors((prev) => ({
                          ...prev,
                          due_date: "Due date is required",
                        }));
                        return;
                      }

                      const formatted = newValue.startOf("day");

                      if (formatted.isBefore(dayjs().startOf("day"))) {
                        setErrors((prev) => ({
                          ...prev,
                          due_date: "Past dates are not allowed",
                        }));
                      } else {
                        setErrors((prev) => ({ ...prev, due_date: "" }));
                        handleSubTaskChange(
                          "due_date",
                          formatted.format("YYYY-MM-DD")
                        );
                      }
                    }}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: "small",
                        variant: "standard",
                        error: !!errors.due_date,
                        helperText: errors.due_date,
                        InputProps: {
                          disableUnderline: true,
                          className:
                            "!bg-transparent !shadow-none !border-none !outline-none !ring-0 !focus:ring-0 !focus:outline-none !focus:border-none",
                        },
                        inputProps: {
                          className:
                            "text-center !p-0 !m-0 !bg-transparent !border-none !outline-none !ring-0 focus:!outline-none focus:!ring-0 focus:!border-none",
                        },
                      },
                    }}
                  />
                </LocalizationProvider>
              </div>
            </div>

            {/* Assigned To */}
            <div className="w-full md:w-1/2">
              <label className="block text-sm font-medium mb-1">
                Assigned to
              </label>
              <TagInputWithAutocomplete
                tags={subTasks.assigned_to_ids}
                setTags={(newTags) => {
                  handleSubTaskChange("assigned_to_ids", newTags);
                  setErrors((prev) => ({ ...prev, assigned_to_ids: "" }));
                }}
              />
              {errors.assigned_to_ids && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.assigned_to_ids}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-4">
          <button
            onClick={onClose}
            className="bg-gray-300 text-black px-5 py-2 rounded cursor-pointer hover:bg-gray-400"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 cursor-pointer hover:shadow-lg"
          >
            Submit
          </button>
        </div>
      <Toaster position="top-center" />
      </div>
  );
};

export default SubTaskModal;
