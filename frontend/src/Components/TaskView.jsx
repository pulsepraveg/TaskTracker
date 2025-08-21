import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { AiOutlineLink } from "react-icons/ai";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  TbCircleArrowLeftFilled,
  TbCircleArrowRightFilled,
} from "react-icons/tb";
import Comments from "./Comments";
import { useDispatch, useSelector } from "react-redux";
import {
  getAttachments,
  getTaskById,
  updateSupervisor,
} from "../store/slice/taskSlice";
import SubTaskView from "./ResComponents/SubTaskView";
import { HiOutlinePencilSquare } from "react-icons/hi2";
import { FaRegShareSquare } from "react-icons/fa";
import { getAllUsers } from "../store/slice/authSlice";
import toast, { Toaster } from "react-hot-toast";
import FilePreviewModal from "./ResComponents/FilePreviewModal";
import AddSubTaskModal from "./ResComponents/AddSubTaskModal";
import { Editor } from "@tinymce/tinymce-react";

const AccordionItem = ({ title, children, isOpen, onToggle }) => {
  return (
    <div className="border border-gray-200 rounded-md overflow-hidden mb-2">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-4 text-left text-gray-700 bg-gray-100 hover:bg-gray-200 font-semibold cursor-pointer"
      >
        <span className="w-full mr-5">{title}</span>
        <svg
          className={`w-4 h-4 transition-transform ${
            isOpen ? "rotate-180" : "rotate-0"
          }`}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      {isOpen && (
        <div className="px-5 py-4 bg-white text-gray-800">{children}</div>
      )}
    </div>
  );
};

const TaskView = () => {
  const [sortedTaskIds, setSortedTaskIds] = useState([]);
  const [isSubTaskModalOpen, setIsSubTaskModalOpen] = useState(false);

  const dispatch = useDispatch();
  const [taskData, setTaskData] = useState({});
  const [statusResponse, setStatusResponse] = useState({});
  const { id } = useParams();
  const [showAllUpdates, setShowAllUpdates] = useState(false);
  const [activeUpdateStatusId, setActiveUpdateStatusId] = useState(null);

  const [openSection, setOpenSection] = useState("desc");
  const toggleSection = (section) => {
    setOpenSection((prev) => (prev === section ? null : section));
  };
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [pdfUrl, setPdfUrl] = useState("");
  const [mentionList, setMentionList] = useState([]);
  const editorRef = useRef(null);
  const [usersList, setUsersList] = useState([]);

  const navigate = useNavigate();

  const [submenuData, setSubmenuData] = useState({
    visible: false,
    x: 0,
    y: 0,
    taskId: null,
  });

  const taskSliceData = useSelector((state) => state.task.data);

  useEffect(() => {
    console.log("Task Slice Data:", taskSliceData);
  }, [taskSliceData]);

  const [suggestions, setSuggestions] = useState([]);

  const handleClickOutside = (e) => {
    if (submenuRef.current && !submenuRef.current.contains(e.target)) {
      setSubmenuData({ visible: false, x: 0, y: 0, taskId: null });
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSubTaskSubmit = (subTasks) => {
    console.log("Subtasks submitted:", subTasks);
    setIsSubTaskModalOpen(true);
  };

  function formatDate(isoDate) {
    const date = new Date(isoDate);
    const options = {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    };
    return new Intl.DateTimeFormat("en-IN", options)
      .format(date)
      .replace(",", "")
      .replace(/\//g, "-")
      .toUpperCase();
  }

  const currentIndex = sortedTaskIds.findIndex(
    (taskId) => taskId.toString() === id.toString()
  );

  const previousId = currentIndex > 0 ? sortedTaskIds[currentIndex - 1] : null;

  const nextId =
    currentIndex < sortedTaskIds.length - 1
      ? sortedTaskIds[currentIndex + 1]
      : null;

  const handleGetTaskById = async () => {
    const res = await dispatch(getTaskById(id));
    if (!getTaskById.rejected.match(res)) {
      setTaskData(res.payload);
      console.log(res.payload);
    }
  };

  const handleMentionKeyUp = () => {
    const editor = editorRef.current;
    if (!editor) return;

    const text = editor.selection.getNode().textContent;
    const match = text.match(/@([\w]*)$/);

    if (match) {
      const query = match[1].toLowerCase();
      const results = usersList.filter((user) =>
        user.name.toLowerCase().includes(query)
      );

      setMentionList((prevList) => {
        const isSame =
          prevList.length === results.length &&
          prevList.every((u, i) => u.id === results[i].id);

        if (!isSame) {
          setActiveIndex(0);
        }
        return results;
      });
    } else {
      setMentionList([]);
    }
  };

  const handleMentionClick = (user) => {
    const editor = editorRef.current;
    if (!editor) return;

    const rng = editor.selection.getRng();
    const textNode = rng.startContainer;
    const fullText = textNode.textContent;
    const caretPos = rng.startOffset;

    const beforeCaret = fullText.slice(0, caretPos);
    const afterCaret = fullText.slice(caretPos);
    const newBeforeCaret = beforeCaret.replace(/@[\w]*$/, "");

    const newContent =
      newBeforeCaret +
      `<span class="mention" style="color:#0b83d9;font-weight:bold">@${user.name}</span>&nbsp;` +
      afterCaret;

    textNode.textContent = "";
    editor.selection.setContent(newContent);

    setMentionList([]);
    setNewUpdateText(editor.getContent());
  };

  const handleMentionKeyDown = (e) => {
    if (mentionList.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % mentionList.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev === 0 ? mentionList.length - 1 : prev - 1
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const selectedUser = mentionList[activeIndex];
      if (selectedUser) {
        handleMentionClick(selectedUser);
      }
    }
  };

  const handleGetAllUsers = async () => {
    const res = await dispatch(getAllUsers());
    if (!getAllUsers.rejected.match(res)) {
      const users = res.payload;
      const mapped = users.map((user) => ({
        id: user.id,
        name: `${user.first_name} ${user.last_name}`.trim() || user.username,
        department: Array.isArray(user.department)
          ? user.department
              .map((d) => d.short_name)
              .filter(Boolean)
              .join(", ")
          : "N/A",
      }));
      setSuggestions(mapped);
    } else {
      console.error("Error fetching users:", res.payload);
    }
  };

  const buttonRef = useRef(null);
  const submenuRef = useRef(null);

  // Adjust dropdown position if it overflows viewport
  useLayoutEffect(() => {
    if (submenuData.visible && submenuRef.current && buttonRef.current) {
      const dropdown = submenuRef.current;
      const button = buttonRef.current;
      const dropdownRect = dropdown.getBoundingClientRect();
      const buttonRect = button.getBoundingClientRect();

      const overflowsRight =
        buttonRect.left + dropdownRect.width > window.innerWidth;
      const overflowsBottom =
        buttonRect.bottom + dropdownRect.height > window.innerHeight;

      if (overflowsRight) {
        dropdown.style.left = "auto";
        dropdown.style.right = "0px";
      }
      if (overflowsBottom) {
        dropdown.style.top = "auto";
        dropdown.style.bottom = "100%";
        dropdown.style.marginBottom = "8px";
      }
    }
  }, [submenuData.visible]);

  const handleAssignSupervisor = async (userId) => {
    try {
      const taskId = submenuData.taskId;

      const data = {
        coordinated_by_ids: [userId], // wrap in array if multiple users supported
      };

      const result = await dispatch(updateSupervisor({ id: taskId, data }));

      if (!updateSupervisor.rejected.match(result)) {
        toast.success("Supervisor assigned successfully!");
        setSubmenuData({ visible: false, x: 0, y: 0, taskId: null });
        handleGetTaskById(); // refresh task data
      } else {
        toast.error("Failed to assign supervisor.");
      }
    } catch (err) {
      console.error(err);
      toast.error("An error occurred while assigning supervisor.");
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft" && previousId) {
        navigate(`/view/${previousId}`);
      }
      if (e.key === "ArrowRight" && nextId) {
        navigate(`/view/${nextId}`);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previousId, nextId, navigate]);

  useEffect(() => {
    handleGetTaskById();
  }, [id, statusResponse, isSubTaskModalOpen, taskSliceData.detail]);

  useEffect(() => {
    console.log(sortedTaskIds);
  }, [sortedTaskIds]);

  useEffect(() => {
    const stored = sessionStorage.getItem("sortedTaskIds");
    if (stored) {
      try {
        setSortedTaskIds(JSON.parse(stored));
      } catch (err) {
        console.error("Failed to parse sortedTaskIds from sessionStorage", err);
      }
    }
  }, []);

  if (!taskData) return <div>Loading...</div>;

  const [isEditMode, setIsEditMode] = useState(false);
  const [editUpdateId, setEditUpdateId] = useState(null);
  const [newUpdateText, setNewUpdateText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 🔹 Handle Edit
  const handleEditUpdate = (update) => {
    setIsEditMode(true);
    setEditUpdateId(update.id);
    setNewUpdateText(update.comment || "");
  };

  // 🔹 Save Update
  const handleSubmitEdit = async () => {
    if (!newUpdateText.trim()) {
      toast.error("Please enter a comment.");
      return;
    }

    try {
      setIsSubmitting(true);
      const formData = new FormData();
      formData.append("comment", newUpdateText);
      //API for editing task status update needed
      const response = await dispatch(
        editMilestoneStatusUpdate({ id: editUpdateId, data: formData })
      ).unwrap();

      toast.success("Update edited successfully");

      // reset state
      setIsEditMode(false);
      setEditUpdateId(null);
      setNewUpdateText("");
    } catch (err) {
      toast.error("Failed to edit update.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenInlineUpdate = (statusId) => {
    setActiveUpdateStatusId(statusId);
    setNewUpdateText("");
  };
  const handleDeleteUpdate = (id) => {
    // Confirm and call delete API
    console.log("Deleting update ID:", id);
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="grow">
        <Navbar />

        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          <section className="grid grid-cols-1 gap-6 mb-8">
            <div className="bg-white rounded border border-gray-200 pt-0">
              {/* <div className="flex flex-col sm:flex-row items-center justify-between border-b border-gray-200 bg-gray-100">
                <Link
                  to={
                    taskData.previous_task_id
                      ? `/view/${taskData.previous_task_id}`
                      : "#"
                  }
                  className={`px-4 py-3 hover:bg-gray-200 ${!taskData.previous_task_id
                    ? "cursor-not-allowed opacity-50"
                    : ""
                    }`}
                >
                  <TbCircleArrowLeftFilled
                    size={30}
                    className="text-indigo-600"
                  />
                </Link>
                <Link
                  to={
                    taskData.next_task_id
                      ? `/view/${taskData.next_task_id}`
                      : "#"
                  }
                  className={`px-4 py-3 hover:bg-gray-200 ${!taskData.next_task_id
                    ? "cursor-not-allowed opacity-50"
                    : ""
                    }`}
                >
                  <TbCircleArrowRightFilled
                    size={30}
                    className="text-indigo-600"
                  />
                </Link>
              </div> */}

              <div className="flex justify-between items-center border-b border-gray-200 bg-gray-100 px-4 py-3 gap-2 flex-wrap sm:flex-nowrap">
                <Link
                  to={previousId ? `/view/${previousId}` : "#"}
                  className={`flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-200 ${
                    previousId
                      ? "hover:bg-indigo-100 text-indigo-600"
                      : "opacity-50 cursor-not-allowed text-gray-400"
                  }`}
                  title="Use ← key for previous task"
                >
                  <TbCircleArrowLeftFilled size={28} />
                  <span className="hidden sm:inline font-medium">Previous</span>
                </Link>

                <Link
                  to={nextId ? `/view/${nextId}` : "#"}
                  className={`flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-200 ${
                    nextId
                      ? "hover:bg-indigo-100 text-indigo-600"
                      : "opacity-50 cursor-not-allowed text-gray-400"
                  }`}
                  title="Use → key for next task"
                >
                  <span className="hidden sm:inline font-medium">Next</span>
                  <TbCircleArrowRightFilled size={28} />
                </Link>
              </div>

              <div className="p-4 md:p-10">
                <AccordionItem
                  title={
                    <div className="flex flex-col w-full space-y-1 md:space-y-2">
                      {/* Department */}
                      <span className="text-sm md:text-base text-gray-500 font-medium">
                        {taskData.assigned_to
                          ? Array.from(
                              new Set(
                                taskData.assigned_to
                                  .map((user) => user.department?.[0]?.name)
                                  .filter(Boolean)
                              )
                            ).join(", ") || "-"
                          : "-"}
                      </span>

                      {/* Title, Status & Edit */}
                      <div className="flex justify-between items-center w-full">
                        <div className="flex items-center gap-3 text-lg md:text-3xl font-semibold text-gray-800">
                          <span>{taskData.title}</span>
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-1 text-sm font-medium text-white ring-1 ring-inset ${
                              taskData.status?.toLowerCase() === "active"
                                ? "bg-violet-500 ring-violet-500/10"
                                : taskData.status?.toLowerCase() === "pending"
                                ? "bg-[#b04c4c] ring-red-600/10"
                                : taskData.status?.toLowerCase() === "completed"
                                ? "bg-lime-500 ring-lime-500/10"
                                : "bg-gray-400 ring-gray-300/10"
                            }`}
                          >
                            {taskData.status?.toLowerCase() === "completed"
                              ? "Resolved"
                              : taskData.status?.charAt(0).toUpperCase() +
                                taskData.status?.slice(1)}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          {/* Forward Button */}
                          <button
                            ref={buttonRef}
                            onClick={(e) => {
                              e.stopPropagation();

                              const buttonRect =
                                e.currentTarget.getBoundingClientRect();
                              const scrollY = window.scrollY;
                              const scrollX = window.scrollX;

                              const dropdownWidth = 288; // w-72 = 18rem
                              const dropdownHeight = 300;

                              // Align center of button
                              let x =
                                buttonRect.left +
                                buttonRect.width / 2 -
                                dropdownWidth / 2 +
                                scrollX;
                              let y = buttonRect.bottom + 8 + scrollY;

                              // Ensure it doesn't overflow screen
                              x = Math.max(
                                16,
                                Math.min(
                                  x,
                                  window.innerWidth - dropdownWidth - 16
                                )
                              );
                              y = Math.min(
                                y,
                                window.innerHeight +
                                  scrollY -
                                  dropdownHeight -
                                  16
                              );

                              setSubmenuData({
                                visible: true,
                                x,
                                y,
                                taskId: id,
                              });

                              handleGetAllUsers();
                            }}
                            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-all duration-200 cursor-pointer"
                            title="Assign Supervisor"
                          >
                            <FaRegShareSquare size={18} />
                            <span className="hidden sm:inline">
                              Add Supervisor
                            </span>
                          </button>

                          {/* Edit Button */}
                          {taskData.accessible && (
                            <Link
                              to={`/edit/${id}`}
                              className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all duration-200"
                              title="Edit Task"
                            >
                              <HiOutlinePencilSquare size={18} />
                              <span className="hidden sm:inline">Edit</span>
                            </Link>
                          )}
                        </div>

                        {submenuData.visible && (
                          <div
                            ref={submenuRef}
                            className="absolute z-50 w-72 bg-white shadow-xl border border-gray-200 rounded-xl p-4 animate-fade-in-up"
                            style={{
                              top: submenuData.y,
                              left: submenuData.x,
                            }}
                          >
                            <div className="font-semibold text-gray-800 text-md mb-2">
                              Select Supervisor
                            </div>

                            <ul className="max-h-60 overflow-y-auto space-y-2">
                              {suggestions.length > 0 ? (
                                suggestions.map((user) => (
                                  <li
                                    key={user.id}
                                    className="px-3 py-2 rounded hover:bg-indigo-100 text-gray-700 cursor-pointer"
                                    onClick={() =>
                                      handleAssignSupervisor(user.id)
                                    }
                                  >
                                    <span className="font-medium">
                                      {user.name}
                                    </span>
                                    <span className="text-sm text-gray-500 ml-1">
                                      ({user.department})
                                    </span>
                                  </li>
                                ))
                              ) : (
                                <li className="text-gray-500 text-sm italic px-3">
                                  No users found
                                </li>
                              )}
                            </ul>
                          </div>
                        )}
                      </div>
                      {/* Due Date & Category */}
                      <div className="flex flex-wrap mt-5 gap-y-3 justify-between text-sm text-gray-700">
                        <div className="flex flex-col gap-1">
                          <span className="text-gray-500 font-medium">
                            Due Date:{" "}
                          </span>
                          <span
                            className={`font-semibold ${(() => {
                              const dueDate = new Date(taskData.due_date);
                              const today = new Date();
                              dueDate.setHours(0, 0, 0, 0);
                              today.setHours(0, 0, 0, 0);
                              return dueDate <= today
                                ? "text-red-600"
                                : "text-gray-800";
                            })()}`}
                          >
                            {new Date(taskData.due_date)
                              .toLocaleDateString("en-GB")
                              .replace(/\//g, "-")}
                          </span>
                        </div>

                        <div className="flex-col flex gap-1">
                          <span className="text-gray-500 font-medium">
                            Category:{" "}
                          </span>
                          <span className="font-semibold">
                            {taskData.category?.map((cat, i) => (
                              <React.Fragment key={cat.id}>
                                {cat.name}
                                {i < taskData.category.length - 1 && <br />}
                              </React.Fragment>
                            ))}
                          </span>
                        </div>

                        <div className=" flex  flex-col gap-1">
                          <span className="text-gray-500 font-medium">
                            Assigned By:{" "}
                          </span>
                          <span className="font-semibold">
                            {taskData.created_by?.username?.trim() || "-"} (
                            {taskData.created_by?.department
                              ?.flatMap((user) =>
                                Array.isArray(user)
                                  ? user.map((dept) => dept.short_name)
                                  : [user?.short_name]
                              )
                              .filter(Boolean)
                              .join(", ") || "-"}
                            )
                          </span>
                        </div>

                        <div className="flex  flex-col gap-1">
                          <span className="text-gray-500 font-medium">
                            Responsible Person:{" "}
                          </span>
                          <span className="font-semibold">
                            {taskData.assigned_to?.length
                              ? taskData.assigned_to
                                  .map((user) => {
                                    const username = user.username?.trim();
                                    const departments = Array.isArray(
                                      user.department
                                    )
                                      ? user.department
                                          .map((dept) => dept?.short_name)
                                          .join(", ")
                                      : user.department?.short_name;
                                    return username && departments
                                      ? `${username} (${departments})`
                                      : username || null;
                                  })
                                  .filter(Boolean)
                                  .join(", ")
                              : "-"}
                          </span>
                        </div>

                        <div className="flex flex-col gap-1">
                          <span className="text-gray-500 font-medium">
                            Supervision By:
                          </span>
                          <span className="font-semibold">
                            {(() => {
                              if (!taskData.coordinated_by?.length) return "-";

                              const latest = taskData.coordinated_by.reduce(
                                (max, curr) => (curr.id > max.id ? curr : max)
                              );

                              const username = latest?.username || "-";
                              const departments = Array.isArray(
                                latest.department
                              )
                                ? latest.department
                                    .map((d) => d.short_name)
                                    .filter(Boolean)
                                    .join(", ")
                                : latest.department?.short_name || "-";

                              return `${username} (${departments})`;
                            })()}
                          </span>
                        </div>
                      </div>
                    </div>
                  }
                  isOpen={openSection === "desc"}
                  onToggle={() => toggleSection("desc")}
                >
                  {/* Description */}
                  <div
                    dangerouslySetInnerHTML={{ __html: taskData.description }}
                    className="text-gray-700 mt-5 text-base md:text-lg md:font-semibold text-justify comment-html-content"
                  />
                </AccordionItem>

                {taskData.attachments?.length > 0 && (
                  <AccordionItem
                    title="Attachments"
                    isOpen={openSection === "attach"}
                    onToggle={() => toggleSection("attach")}
                  >
                    <div className="flex flex-wrap gap-4">
                      {taskData.attachments.map((attachData, attachIndex) => (
                        <button
                          key={attachIndex}
                          onClick={() => {
                            setPdfUrl(
                              attachData.file.split("/").slice(-2).join("/")
                            );
                            setPdfModalOpen(true);
                          }}
                          className="font-medium text-base text-blue-600 hover:underline flex items-center cursor-pointer"
                        >
                          <AiOutlineLink className="mr-1" />
                          {attachData.file.split("/").pop()}
                        </button>
                      ))}
                    </div>
                  </AccordionItem>
                )}

                {/* {taskData.subtasks?.length > 0 && ( */}
                <AccordionItem
                  title="Subtasks"
                  isOpen={openSection === "subtask"}
                  onToggle={() => toggleSection("subtask")}
                >
                  {taskData.subtasks?.length > 0 ? (
                    <SubTaskView Data={taskData.subtasks} />
                  ) : (
                    <div
                      className={`p-4 pb-0 text-gray-500 text-center ${
                        isSubTaskModalOpen && "hidden"
                      }`}
                    >
                      No subtasks available.
                    </div>
                  )}
                  <AddSubTaskModal
                    id={taskData.id}
                    isOpen={isSubTaskModalOpen}
                    onClose={() => setIsSubTaskModalOpen(false)}
                    onSubmit={handleSubTaskSubmit}
                  />
                  {!isSubTaskModalOpen && (
                    <div className="mt-4 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setIsSubTaskModalOpen(true)}
                        className="text-sm px-3 py-1 bg-cyan-600 text-white font-semibold rounded hover:bg-blue-700 cursor-pointer cursor-pointer"
                      >
                        + Add Sub Task
                      </button>
                    </div>
                  )}
                </AccordionItem>
                {/* )} */}
                {taskData.updates?.length > 0 && (
                  <AccordionItem
                    title="Status Updates"
                    isOpen={true}
                    onToggle={() => {}}
                  >
                    <div className="space-y-3">
                      {/* Always show the latest update */}
                      {(taskData.updates || []).slice(0, 1).map((data) => (
                        <div
                          key={data.id}
                          className="flex flex-col bg-white text-gray-800 border-gray-300 border rounded-md"
                        >
                          <div className="flex items-center">
                            {/* Left: Date */}
                            <div className="min-w-[160px] px-3 py-3 text-base text-blue-600 font-semibold border-r">
                              {formatDate(data.created_at)}
                            </div>

                            {/* Middle: Comment */}
                            <div className="flex-1 px-4 py-3 text-lg font-medium text-gray-900">
                              <div
                                className="comment-html-content leading-snug"
                                dangerouslySetInnerHTML={{
                                  __html: data.comment,
                                }}
                              />

                              {/*Attachments Section*/}

                              {data.attachments?.length > 0 && (
                                <div className="flex items-center flex-wrap gap-3">
                                  {data.attachments.map((file) => {
                                    const fileName = file.file.split("/").pop();
                                    return (
                                      <button
                                        key={file.id}
                                        onClick={() => {
                                          setPdfUrl(
                                            file.file
                                              .split("/")
                                              .slice(-2)
                                              .join("/")
                                          );
                                          setPdfModalOpen(true);
                                        }}
                                        className="text-[13px] text-blue-600 cursor-pointer hover:underline flex items-center max-w-[200px] truncate"
                                        title={fileName} // tooltip me pura naam
                                      >
                                        <AiOutlineLink className="mr-1 shrink-0" />
                                        <span className="truncate">
                                          {fileName}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>

                            {/* Right: User + Latest + Actions */}
                            <div className="px-3 py-3 text-sm flex flex-col items-end gap-1 min-w-[180px]">
                              <div className="flex items-center gap-2">
                                <span className="text-gray-600 text-sm font-medium">
                                  By : {data.user.username}
                                </span>
                                <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">
                                  Latest
                                </span>
                              </div>

                              <div className="flex gap-3 text-sm mt-3">
                                <button
                                  onClick={() => handleEditUpdate(data)}
                                  className="text-blue-600 hover:underline cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteUpdate(data.id)}
                                  className="text-red-600 hover:underline cursor-pointer"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* Show older updates if expanded */}
                      {showAllUpdates &&
                        taskData.updates.slice(1).map((data) => (
                          <div
                            key={data.id}
                            className="flex flex-col bg-white text-gray-800 border border-gray-300 rounded-md"
                          >
                            <div className="flex items-center">
                              {/* Left: Date */}
                              <div className="min-w-[160px] px-3 py-3 text-base text-blue-600 font-semibold border-r">
                                {formatDate(data.created_at)}
                              </div>

                              {/* Middle: Comment */}
                              <div className="flex-1 px-4 py-3 text-lg font-medium text-gray-900">
                                <div
                                  className="comment-html-content leading-snug"
                                  dangerouslySetInnerHTML={{
                                    __html: data.comment,
                                  }}
                                />
                                {/* Attachments */}
                                {data.attachments?.length > 0 && (
                                  <div className="flex items-center flex-wrap gap-3">
                                    {data.attachments.map((file) => {
                                      const fileName = file.file
                                        .split("/")
                                        .pop();
                                      return (
                                        <button
                                          key={file.id}
                                          onClick={() => {
                                            setPdfUrl(
                                              file.file
                                                .split("/")
                                                .slice(-2)
                                                .join("/")
                                            );
                                            setPdfModalOpen(true);
                                          }}
                                          className="text-[13px] text-blue-600 cursor-pointer hover:underline flex items-center max-w-[200px] truncate"
                                          title={fileName} // tooltip me pura naam
                                        >
                                          <AiOutlineLink className="mr-1 shrink-0" />
                                          <span className="truncate">
                                            {fileName}
                                          </span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>

                              {/* Right: User */}
                              <div className="px-3 py-3 text-sm min-w-[180px] text-gray-600 font-medium text-right">
                                by: {data.user.username}
                              </div>
                            </div>
                          </div>
                        ))}

                      {/* Read More / Show Less Button */}
                      {taskData.updates.length > 1 && (
                        <div className="text-center pt-2">
                          <button
                            onClick={() => setShowAllUpdates((prev) => !prev)}
                            className="text-sm font-medium text-indigo-700 hover:underline cursor-pointer"
                          >
                            {showAllUpdates
                              ? "Show Less"
                              : `Read More (${taskData.updates.length - 1})`}
                          </button>
                        </div>
                      )}
                    </div>
                  </AccordionItem>
                )}

                <div
                  className={`pt-10 ${
                    taskData.accessible === false &&
                    taskData.status === "Resolved" &&
                    "hidden"
                  }`}
                >
                  <Comments
                    status={taskData.status}
                    ID={id}
                    onStatusUpdate={handleGetTaskById}
                  />
                </div>

                <div className="mt-6">
                  <Link
                    to="/list"
                    className="px-6 py-2 bg-blue-700 hover:bg-blue-800 text-white font-medium rounded inline-block"
                  >
                    Back
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </main>

        <FilePreviewModal
          isOpen={pdfModalOpen}
          fileUrl={pdfUrl}
          onClose={() => setPdfModalOpen(false)}
        />
      </div>

      <Toaster />
    </div>
  );
};
export default TaskView;
