import React, { useEffect, useMemo, useRef, useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Comments from "./Comments";
import TagInputWithAutocomplete from "./ResComponents/TagInputWithAutocomplete";
import { useDispatch, useSelector } from "react-redux";
import {
  addSubTask,
  addTask,
  addTaskAttachment,
  getCategories,
  getPriority,
  getTaskById,
  updateTask,
  getTaskType,
  getImpactArea,
} from "../store/slice/taskSlice";
import toast, { Toaster } from "react-hot-toast";
import { data, useLocation, useNavigate, useParams } from "react-router-dom";
import Popup from "./ResComponents/Popup";
import ReactQuill from "react-quill";
import CategoryMenu from "./ResComponents/CategoryMenu";
import { HiOutlinePencilSquare } from "react-icons/hi2";
import CustomSelectMenu from "./ResComponents/CustomSelectMenu";
import FileUpload from "./ResComponents/FileUpload";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

const TaskAdd = ({ Type }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("");

  // at the top of your component
  const [dueDate, setDueDate] = useState(dayjs().add(7, "day"));

  const [category, setCategory] = useState("");
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [subTasks, setSubTasks] = useState([]);
  const [status, setStatus] = useState("Pending");

  const [tags, setTags] = useState([]);
  const [subTags, setSubTags] = useState([]);
  const loggedInUser = useSelector((state) => state.auth.userData);

  const [showOtherInput, setShowOtherInput] = useState(false);
  const [otherCategory, setOtherCategory] = useState("");

  const navigate = useNavigate();

  const { id } = useParams();
  const isEditMode = !!id;
  const dueDateRef = useRef(dayjs().add(7, "day").format("YYYY-MM-DD"));

  const fileInputRef = useRef(null);
  useEffect(() => {
    if (dueDate && dayjs(dueDate).isValid()) {
      dueDateRef.current = dayjs(dueDate).format("YYYY-MM-DD");
    }
  }, [dueDate]);
  const handleGetTaskById = async () => {
    const res = await dispatch(getTaskById(id));
    if (!getTaskById.rejected.match(res)) {
      console.log(res.payload);
      setTitle((curVal) => (curVal = res.payload.title));
      setDescription((curVal) => (curVal = res.payload.description));
      setPriority((curVal) => (curVal = res.payload.priority));
      // setDueDate((curVal) => (curVal = res.payload.due_date));
      setDueDate(dayjs(res.payload.due_date));

      setCategory(() => res.payload.category.map(cat => cat.id));
      setImpactArea((curVal) => (curVal = res.payload.impact_area.id));
      setFiles(res.payload.attachments);
      setTags(() => res.payload.assigned_to.map((user) => user.id));
      setStatus((curVal) => (curVal = res.payload.status));
      setTaskType((curVal) => (curVal = res.payload.task_type));

      const formattedSubTasks = res.payload.subtasks.map((item) => ({
        title: item.title,
        due_date: item.due_date,
        assigned_to_ids: item.assigned_to.map((user) => user.id),
      }));
      console.log(formattedSubTasks);
      setSubTasks(formattedSubTasks);

      if (res.payload.category.name === "Others") {
        setShowOtherInput(true);
        setOtherCategory(
          (curVal) => (curVal = res.payload.custom_category_name)
        );
      }

      if (res.payload.accessible === false) {
        navigate("/list");
      }
    }
  };

  const handleDateChange = (newValue) => {
    // newValue is a Dayjs or null
    if (!newValue) {
      setErrors((e) => ({ ...e, dueDate: "Due date is required" }));
    } else if (newValue.isBefore(dayjs().startOf("day"))) {
      setErrors((e) => ({ ...e, dueDate: "Past dates are not allowed" }));
    } else {
      setErrors((e) => ({ ...e, dueDate: "" }));
      setDueDate(newValue);
    }
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles((prev) => [...prev, ...selectedFiles]);
    fileInputRef.current.value = null;
  };

  const handleRemoveFile = (index) => {
    const updatedFiles = files.filter((_, i) => i !== index);
    setFiles(updatedFiles);

    if (updatedFiles.length === 0 && fileInputRef.current) {
      fileInputRef.current.value = null;
    }
  };
  const dispatch = useDispatch();

  const [listPriority, setListPriority] = useState([]);
  const [listCategory, setListCategory] = useState([]);

  const handleGetPriority = async () => {
    const res = await dispatch(getPriority());
    if (!getPriority.rejected.match(res)) {
      setListPriority(res.payload);
      console.log(res.payload);
    } else {
      console.log(res.payload);
    }
  };

  const handleGetCategory = async () => {
    const res = await dispatch(getCategories());
    if (!getCategories.rejected.match(res)) {
      setListCategory(res.payload);
    } else {
      console.log(res.payload);
    }
  };

  const [listTaskType, setListTaskType] = useState([]);
  const [taskType, setTaskType] = useState();

  const handleGetTaskType = async () => {
    const res = await dispatch(getTaskType());
    if (!getTaskType.rejected.match(res)) {
      setListTaskType(res.payload);
      console.log(res.payload);
    } else {
      console.log(res.payload);
    }
  };

  const [impactArea, setImpactArea] = useState(""); // store just the id
  const [listImpactArea, setListImpactArea] = useState([]);

  const handleGetImpactArea = async () => {
    const res = await dispatch(getImpactArea());
    if (!getImpactArea.rejected.match(res)) {
      setListImpactArea(res.payload);
      console.log(res.payload);
    } else {
      console.log(res.payload);
    }
  };

  const handleAddSubTask = () => {
    setSubTasks([
      ...subTasks,
      { title: "", due_date: "", assigned_to_ids: [] },
    ]);
  };

  const handleSubTaskChange = (index, field, value) => {
    const updated = [...subTasks];
    updated[index][field] = value;
    setSubTasks(updated);

    // Clear errors on change
    setErrors((prev) => {
      const updatedErrors = { ...prev };

      if (updatedErrors.subTasks && updatedErrors.subTasks[index]) {
        updatedErrors.subTasks[index][field] = "";
      }

      return updatedErrors;
    });
  };

  // Delete a sub-task
  const handleSubTaskDelete = (index) => {
    const updated = subTasks.filter((_, i) => i !== index);
    setSubTasks(updated);
  };

  // Today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split("T")[0];

  // Convert YYYY-MM-DD to DD-MM-YYYY
  const formatDate = (inputDate) => {
    if (!inputDate) return "";
    const [year, month, day] = inputDate.split("-");
    return `${day}-${month}-${year}`;
  };

  const [showPopup, setShowPopup] = useState(false);

  const handleShowPopup = () => {
    setShowPopup(true);
  };

  const handleAddTaskAttachment = async (ID) => {
    const res = await dispatch(addTaskAttachment({ ID, file: files }));
    if (addTaskAttachment.rejected.match(res)) {
      console.log(res.payload);
    }
  };

  const handleAddSubTaskDB = async (id) => {
    console.log(subTasks);

    const res = await dispatch(addSubTask({ id, data: subTasks }));
    if (!addSubTask.fulfilled.match(res)) {
      console.log(res.payload);
    } else {
      console.log(res.payload);
    }
  };

  const handleSubmit = async (e) => {
    // e.preventDefault();

    const data = {
      title,
      description,
      assigned_to_ids: tags,
      status: status,
      priority,
      task_type: taskType.id,
      impact_area_id: parseInt(impactArea),
      category: category,
      due_date: dueDate
        ? dayjs(dueDate).format("YYYY-MM-DD")
        : dayjs().add(7, "day").format("YYYY-MM-DD"),
    };
    console.log("task data", data);
    console.log("task category", category);

    console.log(dayjs().add(7, "day").format("YYYY-MM-DD"));
    const formErrors = validate();

      if (id) {
        console.log(data);
        const res = await dispatch(updateTask({ data, id }));

        if (updateTask.rejected.match(res)) {
          toast.error(res.payload.detail);
          console.log(res.payload);
        } else {
          toast.success("Task Updated");
          if (files.length > 0) {
            handleAddTaskAttachment(res.payload.id);

          }

          navigate("/list");
        }
      } else {
        const res = await dispatch(addTask(data));

        if (addTask.rejected.match(res)) {
          toast.error(res.payload.detail);
          console.log(res.payload);
        } else {
          if (files.length > 0) {
            handleAddTaskAttachment(res.payload.id);

          }
          // if (subTasks.length > 0) {
          //   handleAddSubTaskDB(res.payload.id);
          // }

          handleShowPopup();
          console.log(res.payload);
        }

        handleClear();
      }
      setErrors({});
  };

  const validate = () => {
    const newErrors = {};

    if (!title.trim()) newErrors.title = "Title is required";
    if (!description.trim()) newErrors.description = "Description is required";

    // if (!dueDate.trim()) {
    //   newErrors.dueDate = "Due date is required";
    // } else if (dueDate < today) {
    //   newErrors.dueDate = "Past dates are not allowed";
    // }
    // if (!dueDate) newErrors.dueDate = "Due date is required";
    if (!priority) newErrors.priority = "Priority is required";

    if (loggedInUser.selected_workspace?.id === 3) {
      if (!impactArea) newErrors.impactArea = "Impact Area is required";
    } else {
      if (!impactArea) newErrors.impactArea = "Pillar is required";
    }


    if (tags.length === 0)
      newErrors.tags = "Please assign the task to at least one user";

    // ✅ Category Validation
    if (!category) {
      newErrors.category = "Category is required";
    } else {
      const selectedCat = listCategory.find(
        (item) => item.id === Number(category)
      );

      if (selectedCat?.name === "Others" && !otherCategory.trim()) {
        newErrors.otherCategory = "Please specify the category";
      }
    }

    // ✅ Subtask validation
    if (subTasks.length > 0) {
      const subTaskErrors = [];

      subTasks.forEach((task) => {
        const subErrors = {};

        if (!task.title.trim()) subErrors.title = "Title is required";
        if (!task.due_date) {
          subErrors.due_date = "Due date is required";
        } else if (task.due_date < today) {
          subErrors.due_date = "Past dates are not allowed";
        }
        if (!task.assigned_to_ids || task.assigned_to_ids.length === 0) {
          subErrors.assigned_to_ids = "Please assign to at least one user";
        }

        subTaskErrors.push(subErrors);
      });

      if (subTaskErrors.some((err) => Object.keys(err).length > 0)) {
        newErrors.subTasks = subTaskErrors;
      }
    }

    return newErrors;
  };

  const handleClear = () => {
    setTitle("");
    setDescription("");

    setDueDate("");
    setPriority("");
    setFiles([]);
    setTags([]);
    setStatus("Pending");
    setSubTasks([]);
    setImpactArea("");
    setCategory([]);
  };

  useEffect(() => {
    handleGetPriority();
    handleGetTaskType();
    handleGetImpactArea();
    handleGetCategory();
    if (isEditMode) {
      handleGetTaskById();
    } else {
      handleClear();
    }
  }, [isEditMode, id]);

  const handlePriorityChange = (e) => {
    const selectedId = parseInt(e.target.value);
    setPriority(selectedId);

    const selectedPriority = listPriority.find(
      (item) => item.id === selectedId
    );
    if (selectedPriority?.name === "Others") {
      setShowOtherInput(true);
    } else {
      setShowOtherInput(false);
    }
  };

  const handleTaskTypeChange = (e) => {
    const selectedId = parseInt(e.target.value);

    const selectedTaskType = listTaskType.find(
      (item) => item.id === selectedId
    );

    setTaskType(selectedTaskType);

    // Log the selected task type directly (not taskType state)
    console.log(selectedTaskType);
  };

  const handleImpactAreaChange = (e) => {
    const selectedId = e.target.value;
    setImpactArea(selectedId);

    const selectedImpactArea = listImpactArea.find(
      (item) => item.id.toString() === selectedId
    );

    console.log("Selected Impact Area:", selectedImpactArea.id);
  };

  const [showConfirmModal, setShowConfirmModal] = useState(true);
  const [validationError, setValidationError] = useState(false);

  const handleConfirm = () => {
    if (!taskType || !taskType.id) {
      setValidationError(true);
      return;
    }
    setValidationError(false);
    setShowConfirmModal(false);
    // You can continue other logic after confirming
  };

  useEffect(() => {
    console.log(loggedInUser.selected_workspace);
  }, [loggedInUser])

  return (
    <>
      {!id && showConfirmModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-900/50">
          <div className="bg-white p-6 rounded-2xl shadow-lg text-center max-w-md w-full">
            <h2 className="text-2xl font-semibold mb-4">Select Type</h2>

            <div className="w-[80%] mx-auto mb-4 text-left">
              <select
                value={taskType?.id || ""}
                onChange={(e) => {
                  handleTaskTypeChange(e);
                  setValidationError(false); // Clear error when selection changes
                }}
                className={`block w-full rounded-xl border px-4 py-2 text-base text-gray-700 focus:outline-none focus:ring-2 cursor-pointer ${validationError
                  ? "border-red-500 focus:ring-red-500"
                  : "border-gray-300 focus:ring-blue-500"
                  }`}
              >
                <option value="" disabled>
                  Select Type
                </option>
                {listTaskType.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
              {validationError && (
                <p className="text-red-500 text-sm mt-1">
                  Please select a task type.
                </p>
              )}
            </div>

            <div className="flex justify-center gap-4">
              <button
                onClick={handleConfirm}
                className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 cursor-pointer"
              >
                Select
              </button>
              <button
                onClick={() => navigate(-1)}
                className="px-6 py-2 bg-gray-300 rounded-xl hover:bg-gray-400 cursor-pointer"
              >
                Back
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Main Page Render */}
      {/* {!showConfirmModal && ( */}
      <div className="flex">
        <Sidebar />
        <div className="grow">
          <Navbar />
          <main className="flex-1 p-4 md:p-6 overflow-y-auto">
            {/* Desktop Header */}
            <div className="hidden md:flex gap-3 items-center mb-6">
              <h1 className="text-3xl font-semibold flex items-center gap-2">
                {Type == "Edit" ? "Update" : "Add"} {taskType && taskType.name}
                <span
                  onClick={() => setShowConfirmModal(true)}
                  className="flex gap-1 px-2 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-200 cursor-pointer transition-all duration-200"
                  title="Change Type"
                >
                  <HiOutlinePencilSquare size={18} />
                  Change Type
                </span>
              </h1>
            </div>

            {/* Cards */}
            <section className="grid grid-cols-1 gap-10 mb-8">
              <div className="bg-white rounded border-1 border-gray-200 ">
                <div className="gap-10 px-8 mt-8 md:w-150">
                  <div className="mb-6">
                    <label
                      htmlFor="title"
                      className="block text-base font-medium text-gray-900 mb-2"
                    >
                      Title
                    </label>

                    <div
                      className={`flex items-center gap-3 rounded-sm border px-4 py-3 shadow-sm transition-all duration-200 bg-white focus-within:ring-2 ${errors.title
                        ? "border-red-500 ring-red-300"
                        : "border-gray-300 focus-within:ring-blue-400"
                        }`}
                    >
                      <input
                        id="title"
                        type="text"
                        placeholder={Type !== "Edit" ? "Enter title..." : ""}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        onFocus={() =>
                          setErrors((prev) => ({ ...prev, title: "" }))
                        }
                        className="flex-1 bg-transparent text-gray-800 placeholder-gray-400 outline-none text-base"
                      />

                      {/* Checkmark */}
                      {!errors.title && title && (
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
                      <p className="text-sm text-red-500 mt-2">
                        {errors.title}
                      </p>
                    )}
                  </div>

                  <div className="mb-5 flex flex-col gap-5">
                    {/* Description - Full Width */}
                    <div className="w-full mb-1">
                      <label
                        htmlFor="description"
                        className="block mb-2 text-base font-medium text-gray-900"
                      >
                        Description
                      </label>

                      <div
                        className={`rounded-sm border bg-white px-1 shadow-sm transition-all duration-200 focus-within:ring-2 ${errors.description
                          ? "border-red-500 ring-red-300"
                          : "border-gray-300 focus-within:ring-blue-400"
                          }`}
                      >
                        <ReactQuill
                          value={description}
                          onChange={(value) => {
                            setDescription(value);
                            if (errors.description) {
                              setErrors((prev) => ({
                                ...prev,
                                description: "",
                              }));
                            }
                          }}
                          theme="snow"
                          placeholder="Enter description..."
                          modules={{
                            toolbar: [
                              ["bold", "italic", "underline"],
                              [{ list: "ordered" }, { list: "bullet" }],
                            ],
                          }}
                          className="custom-quill"
                        />
                      </div>

                      {errors.description && (
                        <p className="text-sm text-red-500 mt-2">
                          {errors.description}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Due Date */}
                      {/* <div className="w-full mb-1">
                        <label
                          htmlFor="due-date"
                          className="block mb-2 text-base font-medium text-gray-900"
                        >
                          Due Date
                        </label>

                        <div
                          className={`rounded-sm border px-4 py-3 bg-white shadow-sm transition-all duration-200 focus-within:ring-2 ${errors.dueDate
                            ? "border-red-500 ring-red-300"
                            : "border-gray-300 focus-within:ring-blue-400"
                            }`}
                        >
                          <input
                            value={dueDate}
                            onChange={(e) => {
                              const selectedDate = e.target.value;
                              const today = new Date().toISOString().split("T")[0];

                              setDueDate(selectedDate);

                              if (selectedDate < today) {
                                setErrors((prev) => ({
                                  ...prev,
                                  dueDate: "Past dates are not allowed",
                                }));
                              } else {
                                setErrors((prev) => ({
                                  ...prev,
                                  dueDate: "",
                                }));
                              }
                            }}
                            type="date"
                            id="due-date"
                            min={new Date().toISOString().split("T")[0]}
                            className="w-full bg-transparent text-gray-800 text-base outline-none"
                          />
                        </div>

                        {errors.dueDate && (
                          <p className="text-sm text-red-500 mt-2">{errors.dueDate}</p>
                        )}
                      </div> */}
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <div className="w-full mb-1">
                          <label
                            htmlFor="due-date"
                            className="block mb-2 text-base font-medium text-gray-900"
                          >
                            Due Date
                          </label>
                          <div
                            className={`rounded-sm text-center border px-4 py-2 pt-2 bg-white shadow-sm transition-all duration-200 focus-within:ring-2 ${errors.dueDate
                              ? "border-red-500 ring-red-300"
                              : "border-gray-300 focus-within:ring-blue-400"
                              }`}
                          >
                            <DatePicker
                              value={
                                dueDate ? dayjs(dueDate) : dayjs().add(7, "day")
                              }
                              minDate={dayjs()}
                              format="DD-MM-YYYY"
                              onChange={(newValue) => {
                                const selectedDate =
                                  newValue?.format("YYYY-MM-DD");
                                const today = dayjs().format("YYYY-MM-DD");

                                setDueDate(selectedDate);

                                if (!selectedDate) {
                                  setErrors((prev) => ({
                                    ...prev,
                                    dueDate: "Due date is required",
                                  }));
                                } else if (selectedDate < today) {
                                  setErrors((prev) => ({
                                    ...prev,
                                    dueDate: "Past dates are not allowed",
                                  }));
                                } else {
                                  setErrors((prev) => ({
                                    ...prev,
                                    dueDate: "",
                                  }));
                                }
                              }}
                              sx={{
                                "& .MuiInputBase-root": {
                                  p: 0,
                                },
                                "& .MuiPickersInputBase-root": {
                                  p: 0,
                                },
                                "& .MuiPickersSectionList-root": {
                                  padding: 0,
                                },
                                "& .MuiInputAdornment-root": {
                                  padding: 0,
                                },
                                "& input": {
                                  textAlign: "center",
                                },
                              }}
                              slotProps={{
                                textField: {
                                  fullWidth: true,
                                  size: "small",
                                  variant: "standard",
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
                          </div>
                          {errors.dueDate && (
                            <p className="text-sm text-red-500 mt-2">
                              {errors.dueDate}
                            </p>
                          )}
                        </div>
                      </LocalizationProvider>

                      {/* Priority */}
                      <div className="w-full mb-1">
                        <label
                          htmlFor="priority"
                          className="block mb-2 text-base font-medium text-gray-900"
                        >
                          Priority
                        </label>

                        <div>
                          <CustomSelectMenu
                            options={listPriority}
                            value={priority}
                            setValue={(val) => {
                              setPriority(val);
                              setErrors((prev) => ({ ...prev, priority: "" }));
                            }}
                            placeholder="Select Priority"
                            className="w-full"
                          />
                        </div>

                        {errors.priority && (
                          <p className="text-sm text-red-500 mt-2">
                            {errors.priority}
                          </p>
                        )}
                      </div>


                      {
                        loggedInUser.selected_workspace?.id === 3 ?

                          (
                            < div className="w-full">
                              <label
                                htmlFor="impact-area"
                                className="block mb-2 text-base font-medium text-gray-900"
                              >
                                Impact Area
                              </label>
                              {listImpactArea.length > 0 && (
                                <CustomSelectMenu
                                  options={listImpactArea}
                                  value={impactArea}
                                  setValue={(val) => {
                                    setImpactArea(val);
                                    setErrors((prev) => ({
                                      ...prev,
                                      impactArea: "",
                                    }));
                                  }}
                                  label="Impact Area"
                                  placeholder="Select Impact Area"
                                />
                              )}
                              {errors.impactArea && (
                                <p className="text-red-500 text-sm">
                                  {errors.impactArea}
                                </p>
                              )}
                            </div>
                          ) : (
                            < div className="w-full">
                              <label
                                htmlFor="impact-area"
                                className="block mb-2 text-base font-medium text-gray-900"
                              >
                                Pillars
                              </label>
                              {listImpactArea.length > 0 && (
                                <CustomSelectMenu
                                  options={listImpactArea}
                                  value={impactArea}
                                  setValue={(val) => {
                                    setImpactArea(val);
                                    setErrors((prev) => ({
                                      ...prev,
                                      impactArea: "",
                                    }));
                                  }}
                                  label="Impact Area"
                                  placeholder="Select Pillars"
                                />
                              )}
                              {errors.impactArea && (
                                <p className="text-red-500 text-sm">
                                  {errors.impactArea}
                                </p>
                              )}
                            </div>
                          )
                      }

                      {/* Category */}
                      <div className="w-full">
                        <label
                          htmlFor="category"
                          className="block mb-2 text-base font-medium text-gray-900"
                        >
                          Category
                        </label>

                        <CustomSelectMenu
                          options={listCategory}
                          value={category}
                          multiple={true}
                          // setValue={setCategory}
                          setValue={(val) => {
                            setCategory(val);
                            setErrors((prev) => ({ ...prev, category: "" }));
                          }}
                          label="Category"
                          placeholder="Select Category"
                        />

                        {errors.category && (
                          <p className="text-red-500 text-sm mt-1">
                            {errors.category}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="my-6">
                    <label
                      htmlFor="large-input"
                      className="block text-base font-medium text-gray-900 mb-2"
                    >
                      Assign to
                    </label>
                    <TagInputWithAutocomplete
                      tags={tags}
                      setTags={(newTags) => {
                        setTags(newTags);
                        setErrors((prev) => ({ ...prev, tags: "" }));
                      }}
                    />

                    {errors.tags && (
                      <p className="text-red-500 text-sm mt-1">{errors.tags}</p>
                    )}
                  </div>
                  <FileUpload files={files} setFiles={setFiles} />
                  {/* 
                  <h2 className="text-xl font-semibold mt-10 p-2 bg-indigo-200 ">
                    Sub Tasks
                  </h2>
                  <div className="border-2 border-indigo-200 p-4 pb-7 mb-10">
                    {subTasks.map((task, index) => (
                      <div
                        key={index}
                        className="relative border rounded-xl p-4 mb-4 bg-gray-50 shadow-sm"
                      >
                        <h3 className="text-lg font-semibold mb-3">
                          Sub Task {index + 1}
                        </h3>

                        <div className="mb-3">
                          <label className="block text-sm font-medium mb-1">
                            Title
                          </label>
                          <input
                            type="text"
                            value={task.title}
                            onChange={(e) =>
                              handleSubTaskChange(
                                index,
                                "title",
                                e.target.value
                              )
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter sub-task title"
                            required
                          />
                          {errors.subTasks &&
                            errors.subTasks[index] &&
                            errors.subTasks[index].title && (
                              <p className="text-red-500 text-sm mt-1">
                                {errors.subTasks[index].title}
                              </p>
                            )}
                        </div>

                        <div className="mb-3 flex flex-col md:flex-row gap-4">
                          <div className="w-full md:w-1/2">
                            <label className="block text-sm font-medium mb-1">
                              Due date
                            </label>
                            <input
                              type="date"
                              value={task.due_date}
                              onChange={(e) =>
                                handleSubTaskChange(
                                  index,
                                  "due_date",
                                  e.target.value
                                )
                              }
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              min={today}
                              required
                            />
                            {errors.subTasks &&
                              errors.subTasks[index] &&
                              errors.subTasks[index].due_date && (
                                <p className="text-red-500 text-sm mt-1">
                                  {errors.subTasks[index].due_date}
                                </p>
                              )}
                          </div>

                          <div className="w-full md:w-1/2">
                            <label className="block text-sm font-medium mb-1">
                              Assigned to
                            </label>
                            <TagInputWithAutocomplete
                              tags={task.assigned_to_ids}
                              setTags={(newTags) =>
                                handleSubTaskChange(
                                  index,
                                  "assigned_to_ids",
                                  newTags
                                )
                              }
                            />
                            {errors.subTasks &&
                              errors.subTasks[index] &&
                              errors.subTasks[index].assigned_to_ids && (
                                <p className="text-red-500 text-sm mt-1">
                                  {errors.subTasks[index].assigned_to_ids}
                                </p>
                              )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSubTaskDelete(index)}
                          className="absolute top-3 right-3 text-red-600 font-medium hover:text-red-800"
                        >
                          ✕ Remove
                        </button>
                      </div>
                    ))}

                    <div
                      className="mt-4 flex 
                         justify-end"
                    >
                      <button
                        type="button"
                        onClick={handleAddSubTask}
                        className="text-sm px-3 py-1
                         bg-cyan-600 text-white font-semibold rounded hover:bg-blue-700"
                      >
                        + Add Sub Task
                      </button>
                    </div>
                  </div> */}

                  <Toaster position="top-center" />
                  <div className="flex gap-4 flex-right">
                    <button
                      onClick={handleSubmit}
                      className="my-7 px-10 text-white bg-blue-700 font-medium rounded block p-2 cursor-pointer hover:bg-blue-900"
                    >
                      {Type == "Edit" ? "Update" : "Add"}
                    </button>
                    <button
                      onClick={handleClear}
                      className="my-7 px-10 text-white bg-orange-700 font-medium rounded block p-2 cursor-pointer hover:bg-orange-900"
                    >
                      Clear
                    </button>
                    {
                      id &&
                      <button
                        onClick={() => navigate(-1)}
                        className="my-7 px-10 text-white bg-orange-700 font-medium rounded block p-2 cursor-pointer hover:bg-orange-900"
                      >
                        Back
                      </button>
                    }
                  </div>
                </div>
              </div>
            </section>
          </main>
        </div>
      </div >
      {/* )} */}
      < Popup
        show={showPopup}
        onClose={() => setShowPopup(false)}
        Message="Task Assigned"
      />
      {/* <Toaster /> */}
    </>
  );
};

export default TaskAdd;
