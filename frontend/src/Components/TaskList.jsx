import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import DataTable from "react-data-table-component";
import React, {
  useState,
  useMemo,
  useEffect,
  useRef,
  useLayoutEffect,
} from "react";
import {
  IoAlertCircleOutline,
  IoClose,
  IoEyeOutline,
  IoFilter,
} from "react-icons/io5";
import { HiOutlinePencilSquare, HiOutlineTrash } from "react-icons/hi2";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteTask,
  getCategories,
  getTasks,
  setSortedTaskIds,
  getPriority,
  approveStatus,
  getImpactArea,
  getTaskType,
  updateSupervisor,
  getTaskById,
} from "../store/slice/taskSlice";
import toast, { Toaster } from "react-hot-toast";
import { changeStatus } from "../store/slice/taskSlice";
import { getAllUsers } from "../store/slice/authSlice";
import { IoMdArrowDropdown, IoMdArrowDropright } from "react-icons/io";
import { FaRegShareSquare } from "react-icons/fa";

function isLightColor(color) {
  const hex = color.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  // Perceived brightness formula
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 155; // threshold: 0 (dark) to 255 (light)
}

const SubTaskList = ({ data }) => {
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
    const yyyy = date.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  };
  return (
    <div className="bg-white pl-[103px] border-t border-gray-200 text-sm">
      {data.subtasks?.length > 0 ? (
        <div className="divide-y divide-gray-200">
          {/* Header */}
          {/* <div className="flex py-2 px-3 bg-gray-50 font-medium text-gray-800">
            <div className="w-[22%]">Title</div>
            <div className="w-[11%]">Due Date</div>
            <div className="w-[12%]">Status</div>
            <div className="w-[12%]">Priority</div>
            <div className="w-[12%]">Category</div>
            <div className="w-[12%]">Responsible</div>
            <div className="w-[12%]">Supervision</div>
            <div className="w-[13%]">Recent Update</div>
            <div className="w-[5.5%]">Action</div>
          </div> */}

          {/* Subtask Rows */}
          {data.subtasks.map((subtask) => (
            <div
              key={subtask.id}
              className="flex py-2 px-3 items-center bg-white text-gray-700"
            >
              <div className="3xl:w-[495.65px] w-[22.4%] font-medium text-gray-800">
                {subtask.title || "-"}
              </div>

              <div className="3xl:w-[296.83px] 3xl:pl-11 w-[12%] pl-0">
                {subtask.due_date
                  ? (() => {
                      const today = new Date();
                      const dueDate = new Date(subtask.due_date);

                      // normalize both dates to midnight
                      today.setHours(0, 0, 0, 0);
                      dueDate.setHours(0, 0, 0, 0);

                      const isTodayOrPast = dueDate <= today;

                      return (
                        <span
                          className={`inline-flex items-center gap-1 pr-2 py-1 rounded-full whitespace-nowrap font-semibold
          ${
            isTodayOrPast
              ? "text-red-600 border-red-600"
              : "text-gray-800 border-gray-400"
          }`}
                        >
                          {formatDate(subtask.due_date)}
                          {isTodayOrPast && (
                            <IoAlertCircleOutline className="w-4 h-4 text-red-600" />
                          )}
                        </span>
                      );
                    })()
                  : "-"}
              </div>

              <div className="3xl:w-[296.83px] 3xl:pl-7 w-[13%]">
                <span className="inline-block px-2 py-1 text-xs font-semibold rounded bg-red-200 text-red-800">
                  {subtask.status || "-"}
                </span>
              </div>

              <div className="w-[12%]">
                {subtask.priority_detail?.name ? (
                  <span
                    className="text-xs px-2 py-1 rounded font-semibold whitespace-nowrap"
                    style={{
                      backgroundColor:
                        subtask.priority_detail.color || "#e0e0e0",
                      color: isLightColor(
                        subtask.priority_detail.color || "#e0e0e0"
                      )
                        ? "#000"
                        : "#fff",
                    }}
                  >
                    {subtask.priority_detail.name}
                  </span>
                ) : (
                  ""
                )}
              </div>

              <div className="w-[12%]">
                {subtask.category_detail?.name || ""}
              </div>

              <div className="3xl:w-[296.83px] 3xl:pl-10 w-[13.2%] pl-0">
                {[
                  ...new Set(
                    (subtask.assigned_to || []).flatMap((user) =>
                      (user.department || []).map((d) => d.short_name)
                    )
                  ),
                ].join(", ") || "-"}
              </div>

              <div className="w-[12%]">{subtask.coordinated_by || ""}</div>
              <div className="w-[13%]">{subtask.recent_update || "-"}</div>

              <div className="w-[5.5%] flex gap-2 flex-wrap">
                {subtask.edit || null}
                {subtask.delete || null}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-sm px-3 py-2">No subtasks available</p>
      )}
    </div>
  );
};

const TaskList = () => {
  const [filterType, setFilterType] = useState("all");
  const [filterCategory, setFilterCategory] = useState("category");
  const [filterStatus, setFilterStatus] = useState("status");
  const [filterPriority, setFilterPriority] = useState("priority");
  const [searchTerm, setSearchTerm] = useState("");
  const [data, setData] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [expandedRows, setExpandedRows] = useState([]);
  const [editingField, setEditingField] = useState(null); // 'supervision'
  const [tags, setTags] = useState([]);
  const [errors, setErrors] = useState({ tags: "" });

  const [filterTaskType, setFilterTaskType] = useState(null);
  const [filterImpactArea, setFilterImpactArea] = useState(null);
  const [filterStartDate, setFilterStartDate] = useState(null);
  const [filterEndDate, setFilterEndDate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [editingRowId, setEditingRowId] = useState(null);
  const rowsPerPage = 10;
  const buttonRef = useRef(null);
  const { id } = useParams();

  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    taskType: "",
    impactArea: "",
  });

  const [statusPopup, setStatusPopup] = useState({
    open: false,
    taskId: null,
    options: [],
    current: "",
  });

  const sortedTaskIds = useSelector((state) => state.task.sortedData);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loggedInUser = useSelector((state) => state.auth.userData);
  const loggedInUserName =
    loggedInUser?.first_name && loggedInUser?.last_name
      ? `${loggedInUser.first_name} ${loggedInUser.last_name}`
      : "";

  function formatDateTime(dateString) {
    if (!dateString) return "";

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return ""; // Invalid date

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, "0");

    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12; // Convert to 12-hour format
    const formattedHours = String(hours).padStart(2, "0");

    return `${day}-${month}-${year} ${formattedHours}:${minutes} ${ampm}`;
  }

  const [listPriority, setListPriority] = useState([]);

  const handleGetPriority = async () => {
    const res = await dispatch(getPriority());
    if (!getPriority.rejected.match(res)) {
      setListPriority(res.payload);
    } else {
      console.error("Failed to load priorities");
    }
  };

  useEffect(() => {
    handleGetPriority();
  }, []);

  const getAllowedStatusOptions = (currentStatus, accessible) => {
    const lowerStatus = currentStatus.toLowerCase();

    if (lowerStatus === "resolved") {
      if (accessible) {
        return ["active", "pending"];
      } else {
        return []; // No change allowed for non-accessible resolved tasks
      }
    }

    if (lowerStatus === "pending" || lowerStatus === "active") {
      return lowerStatus === "pending" ? ["Active"] : ["Pending"];
    }

    return [];
  };
  const [submenuData, setSubmenuData] = useState({
    visible: false,
    x: 0,
    y: 0,
    taskId: null,
  });
  const [suggestions, setSuggestions] = useState([]);
  const submenuRef = useRef(null);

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
      console.log(suggestions);
    } else {
      console.error("Error fetching users:", res.payload);
    }
  };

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
        setEditingRowId(false);
        handleGetTasks(); // refresh task data
      } else {
        toast.error("Failed to assign supervisor.");
      }
    } catch (err) {
      console.error(err);
      toast.error("An error occurred while assigning supervisor.");
    }
  };
  const handleGetTasks = async () => {
    setLoading(true);
    const res = await dispatch(getTasks());
    if (!getTasks.rejected.match(res) && loggedInUserName) {
      setLoading(false);
      console.log(res.payload);

      if (!Array.isArray(res.payload)) {
        console.error("Expected an array in response payload");
        return;
      }

      const formatted = res.payload
        .filter((task) => task.is_subtask === false)
        .map((task) => {
          const {
            accessible = false,
            subtasks,
            title,
            due_date,
            status,
            priority_detail,
            category_detail,
            assigned_to,
            coordinated_by,
            id,
            updates,
            task_type_detail,
            impact_area,
          } = task;

          const rawDate = new Date(due_date);
          const formattedDate = rawDate
            .toLocaleDateString("en-GB")
            .replace(/\//g, "-");

          return {
            accessible,
            id,
            subtasks,
            task_type_detail: task_type_detail?.id || null, // 👈 for advanced filter
            impact_area: impact_area?.id || null, // 👈 for advanced filter
            titleText: title,
            title: (
              <Link
                to={`/view/${id}`}
                className="cursor-pointer hover:underline select-none"
                title="click to view"
              >
                {title}
              </Link>
            ),
            due_date: formattedDate,
            rawDate,
            status,
            priority_detail: priority_detail,
            category: category_detail?.map((cat, i) => (
              <React.Fragment key={cat.id}>
                {cat.name}
                {i < category_detail.length - 1 && (
                  <>
                    ,<br />
                  </>
                )}
              </React.Fragment>
            )),
            category_detail,
            assigned_to:
              Array.from(
                new Set(
                  assigned_to
                    ?.flatMap(
                      (user) =>
                        user.department?.map((dept) => dept.short_name) || []
                    )
                    .filter(Boolean)
                )
              ).join(", ") || "-",
            supervisionBy: coordinated_by,
            coordinated_by:
              coordinated_by?.length > 0
                ? Array.from(
                    new Set(
                      [...coordinated_by]
                        .sort((a, b) => b.id - a.id)[0]
                        ?.department?.map((dept) => dept.short_name)
                        .filter(Boolean)
                    )
                  ).join(", ")
                : "-",
            recent_update:
              Array.isArray(updates) && updates.length > 0 ? (
                (() => {
                  // Sort updates by created_at descending
                  const sortedUpdates = [...updates].sort(
                    (a, b) => new Date(b.created_at) - new Date(a.created_at)
                  );
                  const latestUpdate = sortedUpdates[0];

                  // Comment text without HTML
                  const cleanComment = latestUpdate.comment
                    ? latestUpdate.comment.replace(/<[^>]*>?/gm, "").trim()
                    : "";

                  const username = latestUpdate.user?.username || "";
                  const dept =
                    latestUpdate.user?.department
                      ?.map((d) => d.short_name)
                      .join(", ") || "";

                  // Function to strip HTML tags and decode HTML entities
                  const stripAndDecode = (html) => {
                    if (!html) return "";
                    // Remove all HTML tags
                    const text = html.replace(/<[^>]*>?/gm, "");
                    // Decode HTML entities (&nbsp; etc.)
                    const textarea = document.createElement("textarea");
                    textarea.innerHTML = text;
                    return textarea.value.trim();
                  };

                  // Create tooltip content with clean text
                  const tooltipContent = `${stripAndDecode(
                    cleanComment
                  )}\nby ${stripAndDecode(username)} (${stripAndDecode(dept)})`;

                  return (
                    <span
                      style={{
                        fontSize: "13px",
                        color: "#6b7280",
                        fontWeight: 500,
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                      }}
                      title={tooltipContent}
                    >
                      {formatDateTime(latestUpdate.created_at)}
                    </span>
                  );
                })()
              ) : (
                <span
                  style={{
                    fontSize: "13px",
                    color: "#9ca3af",
                    fontWeight: 400,
                  }}
                >
                  -
                </span>
              ),
            edit: accessible ? (
              <Link to={`/edit/${id}`}>
                <HiOutlinePencilSquare size={20} />
              </Link>
            ) : (
              <HiOutlinePencilSquare
                size={20}
                className="text-gray-400 cursor-not-allowed"
                title="You are not allowed to edit this task"
              />
            ),

            delete: accessible ? (
              <button
                className="cursor-pointer"
                onClick={() => handleDeleteWithConfirm(id)}
              >
                <HiOutlineTrash size={20} />
              </button>
            ) : (
              <HiOutlineTrash
                size={20}
                className="text-gray-400 cursor-not-allowed"
                title="You are not allowed to delete this task"
              />
            ),
          };
        });

      formatted.sort((a, b) => a.rawDate - b.rawDate);
      setData(formatted);
    }
  };
  const openStatusPopup = (
    id,
    currentStatus,
    accessible,
    approveOnly = false
  ) => {
    const allowed = approveOnly
      ? ["Resolved"]
      : getAllowedStatusOptions(currentStatus, accessible);

    setStatusPopup({
      open: true,
      taskId: id,
      options: allowed,
      current: currentStatus,
    });
  };

  const closeStatusPopup = () => {
    setStatusPopup({ open: false, taskId: null, options: [], current: "" });
  };

  const handlePopupStatusChange = async (newStatus) => {
    try {
      const formattedStatus =
        newStatus.charAt(0).toUpperCase() + newStatus.slice(1).toLowerCase();

      if (formattedStatus === "Approve") {
        console.log(formattedStatus);
        const res = await dispatch(
          approveStatus({
            id: statusPopup.taskId,
          })
        );
        if (approveStatus.fulfilled.match(res)) {
          toast.success("Status approved!");
          setData((prevData) =>
            prevData.map((task) =>
              task.id === statusPopup.taskId
                ? { ...task, status: newStatus }
                : task
            )
          );
        } else {
          toast.error("Failed to update status");
        }
      } else {
        const res = await dispatch(
          changeStatus({
            id: statusPopup.taskId,
            data: { status: formattedStatus },
          })
        );
        if (changeStatus.fulfilled.match(res)) {
          toast.success("Status updated successfully!");
          setData((prevData) =>
            prevData.map((task) =>
              task.id === statusPopup.taskId
                ? { ...task, status: newStatus }
                : task
            )
          );
        } else {
          toast.error("Failed to update status");
        }
      }
    } catch (error) {
      toast.error("Something went wrong");
      console.error(error);
    } finally {
      closeStatusPopup();
    }
  };

  const [listCategory, setListCategory] = useState([]);

  const handleGetCategory = async () => {
    const res = await dispatch(getCategories());
    if (!getCategories.rejected.match(res)) {
      setListCategory(res.payload);
    } else {
      console.log(res.payload);
    }
  };

  const handleDeleteWithConfirm = (id) => {
    toast(
      (t) => (
        <span>
          Are you sure you want to delete?
          <div style={{ marginTop: 10, display: "flex", gap: "10px" }}>
            <button
              className="my-7 px-5 text-white bg-blue-700 font-medium rounded block p-2"
              onClick={() => {
                toast.dismiss(t.id); // close the confirmation toast

                // Trigger toast.promise for async deletion
                const deletePromise = dispatch(deleteTask(id));

                if (deleteTask.rejected.match(deletePromise)) {
                } else {
                  setData((prev) => prev.filter((item) => item.id !== id));
                }
                toast.promise(
                  deletePromise,
                  {
                    loading: "Deleting...",
                    success: "Deleted successfully!",
                    error: "Delete failed!",
                  },
                  {
                    success: {
                      duration: 250,
                    },
                    error: {
                      duration: 250,
                    },
                  }
                );
              }}
            >
              Yes
            </button>

            <button
              className="my-7 px-5 text-white bg-orange-700 font-medium rounded block p-2"
              onClick={() => toast.dismiss(t.id)}
            >
              No
            </button>
          </div>
        </span>
      ),
      {
        duration: 10000, // keep open long enough
      }
    );
  };

  useEffect(() => {
    handleGetTasks();
  }, [loggedInUserName]);

  useEffect(() => {
    handleGetCategory();
  }, []);

  useEffect(() => {
    console.log(listCategory);
  }, [listCategory]);

  // Add this inside your component
  useEffect(() => {
    function handleClickOutside(e) {
      if (
        submenuRef.current &&
        !submenuRef.current.contains(e.target) && // Click not inside dropdown
        buttonRef.current &&
        !buttonRef.current.contains(e.target) // Click not on button
      ) {
        setSubmenuData((prev) => ({
          ...prev,
          visible: false,
        }));
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const columns = [
    {
      name: "Sr No.",
      width: "100px",
      cell: (row, index) => {
        const isExpandable = row.subtasks && row.subtasks.length > 0;
        const isExpanded = expandedRows.includes(row.id);

        const handleToggle = (e) => {
          e.stopPropagation(); // Prevent row click
          setExpandedRows((prev) =>
            isExpanded ? prev.filter((id) => id !== row.id) : [...prev, row.id]
          );
        };
        const serialNumber = (currentPage - 1) * rowsPerPage + (index + 1);
        return (
          <div className="flex items-center gap-2">
            {isExpandable && (
              <button
                onClick={handleToggle}
                className="text-xl cursor-pointer pr-1 pl-7 -ml-15"
              >
                {isExpanded ? <IoMdArrowDropdown /> : <IoMdArrowDropright />}
              </button>
            )}
            <span>{serialNumber}</span>
          </div>
        );
      },
      button: true,
      allowOverflow: true,
      ignoreRowClick: true,
    },
    {
      name: "Title",
      selector: (row) => row.titleText || "",
      cell: (row) => (
        <span className="font-bold text-gray-800 break-words whitespace-normal">
          {row.title} {/* JSX Link — keep it for rendering */}
        </span>
      ),
      sortable: true,
      // sortFunction receives two row objects (rowA, rowB)
      sortFunction: (rowA, rowB) =>
        String(rowA.titleText || "")
          .trim()
          .toLowerCase()
          .localeCompare(
            String(rowB.titleText || "")
              .trim()
              .toLowerCase()
          ),
      grow: 2,

      wrap: true,
    },
    {
      name: "Due Date",
      selector: (row) => row.due_date,
      cell: (row) => {
        const today = new Date();
        const dueDate = new Date(row.rawDate);

        // Normalize both dates to 00:00:00
        today.setHours(0, 0, 0, 0);
        dueDate.setHours(0, 0, 0, 0);

        const isTodayOrPast = dueDate <= today;

        return (
          <span
            className={`inline-flex items-center gap-1 pr-2 py-1 rounded-full whitespace-nowrap font-semibold
    ${
      isTodayOrPast
        ? "text-red-600 border-red-600"
        : "text-gray-800 border-gray-400"
    }`}
          >
            {row.due_date}
            {isTodayOrPast && (
              <IoAlertCircleOutline className="text-red-600 w-4 h-4" />
            )}
          </span>
        );
      },
      sortable: true,
      grow: 1,
      width: "120px",
      wrap: true,
    },
    {
      name: "Status",
      selector: (row) => row.status,
      cell: (row) => {
        const rawStatus = row.status || "";
        const status = rawStatus.toLowerCase().trim(); // normalize
        const isResolved = status === "resolved";
        const isAccessible = row.accessible === true;

        const Statuscolor =
          status === "active"
            ? "bg-violet-500 text-white"
            : status === "pending"
            ? "bg-[#b04c4c] text-white"
            : status === "resolved"
            ? "bg-lime-500 text-white"
            : status.includes("waiting")
            ? "bg-gray-300 text-gray-800"
            : "text-gray-700";
        // ✅ Show "Approve" button only if accessible and status is "Waiting..."
        if (status === "waiting..." && isAccessible) {
          return (
            <button
              onClick={() => openStatusPopup(row.id, row.status, true, true)}
              className="text-sm px-3 py-1 rounded font-semibold bg-green-600 text-white hover:bg-green-700"
              title="Click to approve this task"
            >
              Approve
            </button>
          );
        }

        return (
          <span
            onClick={() => {
              if (isAccessible || status !== "resolved") {
                openStatusPopup(row.id, row.status, isAccessible);
              }
            }}
            className={`text-sm px-2 py-1 rounded font-semibold inline-flex items-center ${
              isResolved && !isAccessible
                ? "cursor-not-allowed"
                : "cursor-pointer"
            } ${Statuscolor}`}
            title={
              isResolved && !isAccessible
                ? "Resolved status cannot be changed"
                : "Click to change status"
            }
          >
            {rawStatus}
          </span>
        );
      },
      sortable: true,
      grow: 1,
      width: "120px",
    },
    {
      name: "Priority",
      selector: (row) => row.priority_detail?.name,
      cell: (row) => {
        const priorityName = row.priority_detail?.name || "Unknown";
        const bgColor = row.priority_detail?.color || "#e0e0e0"; // fallback
        const textColor = isLightColor(row.priority_detail?.color)
          ? "#000"
          : "#fff";

        return (
          <span
            className="text-sm px-2 py-1 rounded font-semibold whitespace-nowrap"
            style={{
              backgroundColor: bgColor,
              color: textColor,
            }}
          >
            {priorityName}
          </span>
        );
      },
      sortable: true,
      grow: 1,
      wrap: true,
      width: "120px",
    },
    {
      name: "Category",
      selector: (row) => row.category,
      sortable: true,
      grow: 1,
      wrap: true,
      width: "120px",
    },
    {
      name: "Responsible Person",
      selector: (row) => row.assigned_to_text || "",
      userSelect: "none",
      cell: (row) => (
        <div className="whitespace-normal break-words">{row.assigned_to}</div>
      ),
      sortable: true,
      sortFunction: (a, b) =>
        String(a.assigned_to_text || "")
          .trim()
          .toLowerCase()
          .localeCompare(
            String(b.assigned_to_text || "")
              .trim()
              .toLowerCase()
          ),
      grow: 1,
      wrap: true,
      width: "120px",
    },
    {
      name: "Supervision By",
      selector: (row) => row.supervisionBy,
      cell: (row) => {
        // ✅ Agar row edit mode me hai
        if (editingRowId === row.id) {
          return (
            <div className="flex items-center gap-3 select-none relative">
              {/* Button */}
              <button
                ref={buttonRef}
                onClick={(e) => {
                  e.stopPropagation();

                  const buttonRect = e.currentTarget.getBoundingClientRect();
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

                  // ✅ Prevent overflow
                  x = Math.max(
                    16,
                    Math.min(x, window.innerWidth - dropdownWidth - 16)
                  );
                  y = Math.min(
                    y,
                    window.innerHeight + scrollY - dropdownHeight - 16
                  );

                  setSubmenuData({
                    visible: true,
                    x,
                    y,
                    taskId: row.id, // row.id is correct
                  });

                  handleGetAllUsers();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium 
                           bg-indigo-50 text-indigo-600 hover:bg-indigo-100 
                           transition-all duration-200 cursor-pointer select-none"
                title="Assign Supervisor"
              >
                <FaRegShareSquare size={18} />
                <span className="hidden sm:inline">Add Supervisor</span>
              </button>

              {/* Dropdown */}
              {submenuData.visible && (
                <div
                  ref={submenuRef}
                  className="absolute z-50 w-72 bg-white shadow-xl border border-gray-200 
                             rounded-xl p-4 animate-fade-in-up select-none"
                  style={{ top: 60, left: 0 }}
                >
                  <div className="font-semibold text-gray-800 text-md mb-2">
                    Select Supervisor
                  </div>

                  <ul className="max-h-60 overflow-y-auto space-y-2">
                    {suggestions.length > 0 ? (
                      suggestions.map((user) => (
                        <li
                          key={user.id}
                          className="px-3 py-2 rounded hover:bg-indigo-100 text-gray-700 
                                     cursor-pointer select-none"
                          onClick={() => handleAssignSupervisor(user.id)}
                        >
                          <span className="font-medium">{user.name}</span>
                          {user.department && (
                            <span className="text-sm text-gray-500 ml-1">
                              ({user.department})
                            </span>
                          )}
                        </li>
                      ))
                    ) : (
                      <li className="text-gray-500 text-sm italic px-3 select-none">
                        No users found
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          );
        }

        // ✅ Agar edit mode me nahi hai → display supervisors
        return (
          <div
            onDoubleClick={() => setEditingRowId(row.id)}
            style={{ cursor: "pointer", userSelect: "none" }}
          >
            {row.supervisionBy?.length ? (
              row.coordinated_by
            ) : (
              <span style={{ color: "#9ca3af" }}>Double-click to edit</span>
            )}
          </div>
        );
      },
    },
    {
      name: <div className="whitespace-normal break-words">Recent Update</div>,
      selector: (row) => row.recent_update,
      sortable: true,
      grow: 1,
      wrap: true,
    },
    {
      name: "Action",
      cell: (row) => (
        <div className="flex flex-wrap gap-2 sm:gap-3 md:gap-3">
          {/* {row.view} */}
          {row.edit}
          {row.delete}
        </div>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
      grow: 1,
      wrap: true,
    },
  ];

  const filterToday = (row) => {
    const today = new Date();
    return (
      row.rawDate.getDate() === today.getDate() &&
      row.rawDate.getMonth() === today.getMonth() &&
      row.rawDate.getFullYear() === today.getFullYear()
    );
  };

  const filterThisWeek = (row) => {
    const today = new Date();
    const firstDayOfWeek = new Date(today);
    firstDayOfWeek.setDate(today.getDate() - today.getDay());

    const lastDayOfWeek = new Date(firstDayOfWeek);
    lastDayOfWeek.setDate(firstDayOfWeek.getDate() + 6);

    return row.rawDate >= firstDayOfWeek && row.rawDate <= lastDayOfWeek;
  };

  const filterThisMonth = (row) => {
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDayOfMonth = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      0
    );

    return row.rawDate >= firstDayOfMonth && row.rawDate <= lastDayOfMonth;
  };

  const handleClear = (e) => {
    e.preventDefault();
    setFilterType("all");
    setFilterCategory("category");
    setFilterStatus("status");
    setFilterPriority("priority");
    setSearchTerm("");
    setFilterTaskType("");
    setFilterImpactArea("");
    setFilterStartDate("");
    setFilterEndDate("");
  };

  const filteredData = useMemo(() => {
    let result = [...data];

    // Filter by filterType
    if (filterType === "today") result = result.filter(filterToday);
    else if (filterType === "thisWeek") result = result.filter(filterThisWeek);
    else if (filterType === "thisMonth")
      result = result.filter(filterThisMonth);

    // Filter by Category
    if (
      filterCategory &&
      filterCategory !== "category" &&
      typeof filterCategory === "string"
    ) {
      result = result.filter((row) =>
        row.category_detail?.some((cat) =>
          cat.name?.toLowerCase().includes(filterCategory.toLowerCase())
        )
      );
    }

    // Filter by Status
    if (
      ["active", "pending", "resolved"].includes(filterStatus.toLowerCase())
    ) {
      result = result.filter(
        (row) => row.status.toLowerCase() === filterStatus.toLowerCase()
      );
    }

    // Filter by Priority
    if (
      filterPriority &&
      filterPriority !== "priority" &&
      typeof filterPriority === "string"
    ) {
      result = result.filter(
        (row) =>
          row.priority_detail?.name.toLowerCase() ===
          filterPriority.toLowerCase()
      );
    }

    const parseDate = (dateStr) => {
      if (!dateStr) return null;

      // Handle DD-MM-YYYY format
      if (dateStr.includes("-")) {
        const parts = dateStr.split("-");
        if (parts[0].length === 4) {
          // YYYY-MM-DD
          return new Date(dateStr);
        } else {
          // Assume DD-MM-YYYY
          const [day, month, year] = parts.map(Number);
          return new Date(year, month - 1, day);
        }
      }

      // Fallback to native parser
      const date = new Date(dateStr);
      return isNaN(date) ? null : date;
    };

    // === Advanced Filters ===
    result = result.filter((task) => {
      const taskTypeId = task.task_type_detail;
      const impactAreaId = task.impact_area;

      const taskDate = parseDate(task.due_date);
      const startDate = parseDate(filterStartDate);
      const endDate = parseDate(filterEndDate);

      const matchesTaskType =
        !filterTaskType || taskTypeId === Number(filterTaskType);

      const matchesImpactArea =
        !filterImpactArea || impactAreaId === Number(filterImpactArea);

      const matchesStartDate =
        !startDate || (taskDate && taskDate >= startDate);

      const matchesEndDate = !endDate || (taskDate && taskDate <= endDate);

      return (
        matchesTaskType &&
        matchesImpactArea &&
        matchesStartDate &&
        matchesEndDate
      );
    });

    // Search Filter
    if (searchTerm.trim() !== "") {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (row) =>
          (row.titleText?.toString().toLowerCase() || "").includes(term) ||
          (row.status?.toString().toLowerCase() || "").includes(term) ||
          (row.category?.toString().toLowerCase() || "").includes(term) ||
          (row.priority?.toString().toLowerCase() || "").includes(term) ||
          (row.assigned_to?.toString().toLowerCase() || "").includes(term)
      );
    }

    // Final Sorting
    result.sort((a, b) => b.id - a.id);

    return result;
  }, [
    data,
    filterType,
    filterCategory,
    filterStatus,
    filterPriority,
    searchTerm,
    filterTaskType,
    filterImpactArea,
    filterStartDate,
    filterEndDate,
  ]);

  const taskIdOrder = useMemo(() => {
    return sortedTaskIds.length > 0
      ? sortedTaskIds
      : filteredData.map((t) => t.id);
  }, [sortedTaskIds, filteredData]);

  useEffect(() => {
    console.log("Loaded Priorities:", listPriority);
  }, [listPriority]);

  const handleSort = (column = null, sortDirection = "desc") => {
    const dataToSort = [...filteredData];

    let sorted;
    if (column && column.selector) {
      const key = column.selector;
      sorted = dataToSort.sort((a, b) => {
        const aVal = typeof key === "function" ? key(a) : a[key];
        const bVal = typeof key === "function" ? key(b) : b[key];

        if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
        if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });
    } else {
      // Default sort: by task ID descending
      sorted = dataToSort.sort((a, b) => b.id - a.id);
    }

    dispatch(setSortedTaskIds(sorted)); // or setSortedTasks if you store full objects
  };

  function hexToRgba(hex, alpha) {
    let r = 0,
      g = 0,
      b = 0;

    // 3-digit hex
    if (hex.length === 4) {
      r = parseInt(hex[1] + hex[1], 16);
      g = parseInt(hex[2] + hex[2], 16);
      b = parseInt(hex[3] + hex[3], 16);
    }
    // 6-digit hex
    else if (hex.length === 7) {
      r = parseInt(hex[1] + hex[2], 16);
      g = parseInt(hex[3] + hex[4], 16);
      b = parseInt(hex[5] + hex[6], 16);
    }

    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  const handleAdvancedFilterSubmit = () => {};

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

  useEffect(() => {
    handleGetTaskType();
    handleGetImpactArea(); // 🔹 Now fetching impact areas too
  }, []);

  useEffect(() => {
    if (filteredData.length > 0) {
      handleSort(); // triggers default sort
    }
  }, [filteredData, dispatch]);

  useEffect(() => {
    console.log("sorted data", sortedTaskIds);
  }, [sortedTaskIds]);

  useEffect(() => {
    console.log("filterTaskType", filterTaskType);
  }, [filterTaskType]);

  return (
    <div className="flex">
      <Sidebar />
      <div className="grow">
        <Navbar />
        <main className="flex-1 md:p-6 overflow-y-auto">
          <div className="hidden md:flex justify-between items-center mb-6">
            <h1 className="text-3xl font-semibold">Task List</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 px-3 bg-gray-100 rounded">
              {/* Search input spans 2 columns */}
              <input
                type="text"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="col-span-1 sm:col-span-2 border bg-white border-gray-400 rounded-md p-2 w-full "
              />

              {/* Reset button stays 1 column wide */}
              <button
                onClick={(e) => handleClear(e)}
                className="text-white bg-blue-700 hover:bg-blue-800 font-medium rounded-lg px-4 py-2 w-full cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
          <section className="grid grid-cols-1 gap-10 mb-8">
            <div className="bg-white p-2 rounded border-1 border-gray-200">
              <div className="grid grid-cols-1 gap-4 px-3 py-4 mt-8 bg-gray-100 rounded">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 px-3 bg-gray-100 rounded">
                  <select
                    className="border bg-white text-base border-gray-400 rounded-md p-2 w-full cursor-pointer"
                    onChange={(e) => setFilterType(e.target.value)}
                    value={filterType}
                  >
                    <option value="all">All</option>
                    <option value="today">Today</option>
                    <option value="thisWeek">This Week</option>
                    <option value="thisMonth">This Month</option>
                  </select>

                  <select
                    onChange={(e) => setFilterCategory(e.target.value)}
                    value={filterCategory}
                    className="border bg-white text-base border-gray-400 rounded-md p-2 w-full cursor-pointer"
                  >
                    <option value="category" disabled>
                      Category
                    </option>
                    {listCategory
                      .sort((a, b) => a.id - b.id)
                      .map((item) => (
                        <option key={item.id} value={item.name}>
                          {item.name}
                        </option>
                      ))}
                  </select>

                  <select
                    onChange={(e) => setFilterStatus(e.target.value)}
                    value={filterStatus}
                    className="border bg-white text-base border-gray-400 rounded-md p-2 w-full cursor-pointer"
                  >
                    <option value="status" disabled>
                      Status
                    </option>
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="resolved">Resolved</option>
                  </select>

                  <select
                    onChange={(e) => setFilterPriority(e.target.value)}
                    value={filterPriority}
                    className="border bg-white text-base border-gray-400 rounded-md p-2 w-full cursor-pointer"
                  >
                    <option value="priority" disabled>
                      Priority
                    </option>
                    {listPriority
                      .sort((a, b) => a.id - b.id)
                      .map((item) => (
                        <option key={item.id} value={item.name}>
                          {item.name}
                        </option>
                      ))}
                  </select>

                  <select
                    className="border bg-white text-base border-gray-400 rounded-md p-2 w-full cursor-pointer"
                    value={filterImpactArea}
                    onChange={(e) => setFilterImpactArea(e.target.value)}
                  >
                    <option value="">
                      {loggedInUser.selected_workspace?.id === 3
                        ? "Impact Area"
                        : "Pillars"}
                    </option>
                    {listImpactArea.map((area) => (
                      <option key={area.id} value={area.id}>
                        {area.name}
                      </option>
                    ))}
                  </select>

                  <select
                    className="border bg-white text-base border-gray-400 rounded-md p-2 w-full cursor-pointer"
                    value={filterTaskType}
                    onChange={(e) => setFilterTaskType(e.target.value)}
                  >
                    <option value="">Task Type</option>
                    {listTaskType.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    placeholder="Search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex md:hidden col-span-1 sm:col-span-2 border bg-white border-gray-400 rounded-md p-2 w-full "
                  />

                  {/* Reset button stays 1 column wide */}
                  <button
                    onClick={(e) => handleClear(e)}
                    className="flex md:hidden justify-center text-white bg-blue-700 hover:bg-blue-800 font-medium rounded-lg px-4 py-2 w-full cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div style={{ paddingTop: "20px" }}>
                <DataTable
                  columns={columns}
                  data={filteredData}
                  onSort={handleSort}
                  sortServer={false}
                  expandableRowsComponent={SubTaskList}
                  expandableRowExpanded={(row) => expandedRows.includes(row.id)}
                  expandableRows
                  expandableRowsHideExpander={true} // 🟢 This hides the default expand column
                  onSelectedRowsChange={({ selectedRows }) => {
                    setSelectedRows(selectedRows);
                  }}
                  onChangePage={(page) => setCurrentPage(page)} // ✅ Capture page number
                  paginationRowsPerPage={rowsPerPage}
                  pagination
                  highlightOnHover
                  conditionalRowStyles={[
                    {
                      when: (row) => !!row.priority_detail?.color,
                      style: (row) => {
                        const hex = row.priority_detail.color;
                        const rgba = hexToRgba(hex, 0.2); // 0.2 = 20% opacity

                        return {
                          backgroundColor: rgba,
                          color: "#000", // leave text fully opaque
                        };
                      },
                    },
                  ]}
                  onRowDoubleClicked={(row) => {
                    // 🟢 Navigate to view page on double click
                    navigate(`/view/${row.id}`);
                  }}
                  customStyles={{
                    rows: {
                      style: {
                        fontSize: "16px",
                        width: "100%",
                        userSelect: "none",
                      },
                    },
                    headCells: {
                      style: {
                        fontSize: "18px",
                        width: "100%",
                        backgroundColor: "#B0C9E8",
                        color: "#1B1B1B",
                      },
                    },
                    cells: {
                      style: {
                        fontSize: "16px",
                        width: "100%",
                      },
                    },
                  }}
                />
              </div>
              {showMeetingModal && (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50"
                  onClick={() => setShowMeetingModal(false)}
                >
                  <div
                    className="bg-white p-6 rounded shadow-md w-[90%] max-w-md"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <h2 className="text-xl font-semibold text-gray-800 mb-4 text-center">
                      Add Selected Tasks to Meeting
                    </h2>

                    <div className="mb-4 max-h-52 overflow-y-auto rounded border border-gray-200">
                      <table className="min-w-full text-sm text-left text-gray-700">
                        <thead className="bg-gray-100 text-gray-900 font-medium sticky top-0">
                          <tr>
                            <th className="px-4 py-2">#</th>
                            <th className="px-4 py-2">Title</th>
                            <th className="px-4 py-2">Due Date</th>
                            <th className="px-4 py-2">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedRows.map((row, index) => (
                            <tr key={row.id} className="border-t">
                              <td className="px-4 py-2">{index + 1}</td>
                              <td className="px-4 py-2">{row.titleText}</td>
                              <td className="px-4 py-2">
                                {row.due_date || "-"}
                              </td>
                              <td className="px-4 py-2 capitalize">
                                {row.status || "-"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
          {statusPopup.open && (
            <div
              className="fixed inset-0 bg-gray-900/50 bg-opacity-40 flex justify-center items-center z-50"
              onClick={closeStatusPopup}
            >
              <div
                className="bg-white p-6 rounded shadow-md w-72"
                onClick={(e) => e.stopPropagation()}
              >
                <h2 className="text-lg font-semibold mb-4 text-gray-800 text-center">
                  Change Status
                </h2>
                <div className="flex flex-col gap-2">
                  {statusPopup.options.map((status) => (
                    <button
                      key={status}
                      onClick={() => handlePopupStatusChange(status)}
                      className={`w-full px-4 py-2 rounded text-white ${
                        status === "active"
                          ? "bg-violet-600"
                          : status === "pending"
                          ? "bg-[#b04c4c]"
                          : "bg-lime-600"
                      }`}
                    >
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </button>
                  ))}

                  <button
                    onClick={closeStatusPopup}
                    className="w-full px-4 py-2 rounded border border-gray-400 text-gray-700 mt-2"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
      <Toaster />
      {showFilterModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl p-6 relative animate-fade-in">
            {/* Close Button */}
            <button
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 transition cursor-pointer"
              onClick={() => setShowFilterModal(false)}
            >
              <IoClose className="w-6 h-6" />
            </button>

            <h2 className="text-2xl font-semibold mb-6 text-gray-800">
              Advanced Filters
            </h2>

            {/* Apply Button */}
            <div className="mt-5 flex gap-2 justify-end">
              <button
                onClick={(e) => handleClear(e)}
                className="bg-red-500 hover:bg-red-600 transition text-white px-5 py-2 rounded-sm font-medium shadow cursor-pointer"
              >
                Reset
              </button>
              <button
                className="bg-blue-600 hover:bg-blue-700 transition text-white px-5 py-2 rounded-sm font-medium shadow cursor-pointer"
                onClick={() => setShowFilterModal(false)}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskList;
