import React, { useEffect, useState, useRef } from "react";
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
// import { getProjects, getTaskById } from "../store/slice/taskSlice";
import SubTaskView from "./ResComponents/SubTaskView";
import { HiOutlinePencilSquare } from "react-icons/hi2";
import { getProjects, addMilestone, editMilestone } from "../store/slice/projectSlice";
import MilestoneView from "./ResComponents/MilestoneView";
import { FiPaperclip, FiX } from "react-icons/fi";
import TagInputWithAutocomplete from "./ResComponents/TagInputWithAutocomplete";
import toast, { Toaster } from "react-hot-toast";

const AccordionItem = ({ title, children, isOpen, onToggle }) => {
  return (
    <div className="border border-gray-200 rounded-md overflow-hidden mb-2">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-4 text-left text-gray-700 bg-gray-100 hover:bg-gray-200 font-semibold cursor-pointer"
      >
        <span className="w-full mr-5">{title}</span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : "rotate-0"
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

const ProjectView = () => {
  const sortedTaskIds = useSelector((state) => state.task.sortedData);

  const dispatch = useDispatch();
  const [projectData, setProjectData] = useState({});
  const [statusResponse, setStatusResponse] = useState({});
  const id = 23;

  const [milestoneId, setMilestoneId] = useState("");
  const [milestoneName, setMilestoneName] = useState("");
  const [responsiblePersons, setResponsiblePersons] = useState([]);

  const [openSection, setOpenSection] = useState("desc");
  const toggleSection = (section) => {
    setOpenSection((prev) => (prev === section ? null : section));
  };
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [pdfUrl, setPdfUrl] = useState("");
  const [editData, setEditData] = useState({});
  const [showMilestoneForm, setShowMilestoneForm] = useState(false);
  const fileInputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const userData = useSelector((state) => state.auth.userData);
  const navigate = useNavigate();

  const handleAddTaskAttachment = async (ID) => {
    const res = await dispatch(addTaskAttachment({ ID, file: files }));
    if (addTaskAttachment.rejected.match(res)) {
      console.log(res.payload);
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
    const res = await dispatch(getProjects());
    if (!getProjects.rejected.match(res)) {
      console.log(res.payload);
      setProjectData(res.payload);
    }
  };

  const handleMilestoneAdd = async () => {


    if (
      editData &&
      typeof editData === 'object' &&
      !Array.isArray(editData) &&
      Object.keys(editData).length > 0
    ) {

      const data = {
        project: 1, // replace with actual project ID if dynamic
        name: milestoneName,
        responsible_persons: responsiblePersons,
      };

      console.log(data, milestoneId);

      const res = await dispatch(editMilestone({ id: milestoneId, data }));
      if (editMilestone.rejected.match(res)) {
        console.log(res.payload);
      } else {
        toast.success("Milestone updated!");
      }

    } else {

      const data = {
        project: 1, // replace with actual project ID if dynamic
        name: milestoneName,
        responsible_persons: responsiblePersons,
      };

      console.log(data);

      const res = await dispatch(addMilestone(data));
      if (addMilestone.rejected.match(res)) {
        console.log(res.payload);
      } else {
        toast.success("Milestone added!");
      }
    }

    setMilestoneId("")
    setMilestoneName("");
    setResponsiblePersons([]);
    setShowMilestoneForm(false); // close modal on success
  };

  useEffect(() => {
    handleGetTaskById();
  }, [id, statusResponse]);

  useEffect(() => {
    if (editData) {

      setMilestoneId(editData.id || "")
      setMilestoneName(editData.name || "");
      const ids = Array.isArray(editData.responsible_persons)
        ? editData.responsible_persons.map((person) => person.id)
        : [];

      setResponsiblePersons(ids);

      console.log("edit data :", editData);
    }
  }, [editData]);

  useEffect(() => {
    if (userData.selected_workspace?.id === 4) {
      navigate("/list")
      console.log(userData.selected_workspace?.id)
    }
  }, [userData])

  if (!projectData) return <div>Loading...</div>;

  return (
    <div className="flex">
      <Sidebar />
      <div className="grow">
        <Navbar />

        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          <section className="grid grid-cols-1 gap-6 mb-8">
            <div className="bg-white rounded border border-gray-200 pt-0">
              <div className="p-4 md:p-10">
                <AccordionItem
                  title={
                    <div className="flex flex-col w-full space-y-1 md:space-y-2">
                      {/* Department */}
                      <span className="text-sm md:text-base text-gray-500 font-medium">
                        All HOD
                        {/* {projectData.assigned_to
                          ? Array.from(
                              new Set(
                                projectData.assigned_to
                                  .map((user) => user.department?.[0]?.name)
                                  .filter(Boolean)
                              )
                            ).join(", ") || "-"
                          : "-"} */}
                      </span>

                      {/* Title, Status & Edit */}
                      <div className="flex justify-between items-center w-full">
                        {/* Title + Status */}
                        <div className="flex items-center justify-between flex-wrap gap-2 md:gap-3 text-lg md:text-3xl font-semibold text-gray-800">
                          <span>{projectData.name}</span>
                          <span className="text-lg text-gray-700 font-normal self-center md:mt-1">
                            {projectData.created_at
                              ? formatDate(projectData.created_at)
                              : "No date"}
                          </span>
                        </div>
                        <label className="cursor-pointer text-gray-500 hover:text-indigo-600">
                          <span className="flex gap-2 items-center">
                            <FiPaperclip className="w-5 h-5" /> Add Attachment
                          </span>
                          <input
                            type="file"
                            multiple
                            className="hidden"
                            onChange={handleFileChange}
                          />
                        </label>
                      </div>
                    </div>
                  }
                  isOpen={openSection === "desc"}
                  onToggle={() => toggleSection("desc")}
                >
                  {/* Assigned by & Responsible Person */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-md text-base text-gray-700">
                    <div>
                      <p className="text-gray-500">Assigned by</p>
                      <p className="font-semibold">
                        {projectData.created_by
                          ? `${projectData.created_by.username || ""}`.trim()
                          : "-"}
                        &nbsp;(
                        {projectData.created_by?.department
                          ?.flatMap((user) =>
                            Array.isArray(user)
                              ? user.map((dept) => dept.short_name)
                              : [user?.short_name]
                          )
                          .filter(Boolean)
                          .join(", ") || "-"}
                        )
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Responsible Person</p>
                      <p className="font-semibold">
                        {projectData.milestones &&
                          projectData.milestones.length > 0
                          ? Array.from(
                            new Set(
                              projectData.milestones
                                .flatMap(
                                  (milestone) =>
                                    milestone.responsible_persons || []
                                )
                                .flatMap((user) =>
                                  Array.isArray(user.department)
                                    ? user.department
                                      .map((dept) => dept?.short_name)
                                      .filter(Boolean)
                                    : user.department?.short_name
                                      ? [user.department.short_name]
                                      : []
                                )
                            )
                          ).join(", ")
                          : "-"}
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  <div
                    dangerouslySetInnerHTML={{
                      __html: projectData.description,
                    }}
                    className="text-gray-700 mt-5 text-base md:text-lg text-justify comment-html-content"
                  />
                </AccordionItem>

                {projectData.attachments?.length > 0 && (
                  <AccordionItem
                    title="Attachments"
                    isOpen={openSection === "attach"}
                    onToggle={() => toggleSection("attach")}
                  >
                    <div className="flex flex-wrap gap-4">
                      {projectData.attachments.map(
                        (attachData, attachIndex) => (
                          <button
                            key={attachIndex}
                            onClick={() => {
                              setPdfUrl(attachData.file);
                              setPdfModalOpen(true);
                            }}
                            className="font-medium text-base text-blue-600 hover:underline flex items-center"
                          >
                            <AiOutlineLink className="mr-1" />
                            {attachData.file.split("/").pop()}
                          </button>
                        )
                      )}
                    </div>
                  </AccordionItem>
                )}

                {projectData.milestones?.length > 0 && (
                  // <AccordionItem
                  //   title="Milestones"
                  //   isOpen={openSection === "subtask"}
                  //   onToggle={() => toggleSection("subtask")}
                  // >
                  <MilestoneView
                    setShowMilestoneForm={setShowMilestoneForm}
                    Data={projectData.milestones}
                    setEditData={setEditData}
                  />
                  // </AccordionItem>
                )}

                <main className="flex-1 p-4 md:p-6 overflow-y-auto">
                  {/* Add Button */}
                  <div className="flex justify-end mb-4">
                    <button
                      onClick={() => setShowMilestoneForm(true)}
                      className="bg-green-600 hover:bg-green-700 text-white font-semibold px-4 py-2 rounded-md flex items-center gap-2 cursor-pointer"
                    >
                      <span className="text-xl leading-none">+</span> Add
                    </button>
                  </div>

                  {/* Modal */}

                  {showMilestoneForm && (
                    <div className="fixed inset-0 bg-gray-900/50 bg-opacity-40 z-50 flex items-center justify-center">
                      <div className="bg-white rounded-lg shadow-lg w-full max-w-xl p-5 relative">
                        <button
                          onClick={() => setShowMilestoneForm(false)}
                          className="absolute top-3 right-3 text-gray-600 hover:text-red-600 cursor-pointer"
                        >
                          <FiX size={20} />
                        </button>

                        <h3 className="text-lg font-semibold mb-5">
                          New Meeting Agenda
                        </h3>

                        <div className="space-y-4">
                          {/* Milestone Name */}
                          <div className="flex flex-col">
                            <label className="mb-1 text-sm font-medium text-gray-700">
                              Agenda Name
                            </label>
                            <input
                              type="text"
                              className="p-2 border border-gray-300 rounded-md text-sm"
                              placeholder="Enter milestone name"
                              value={milestoneName}
                              onChange={(e) => setMilestoneName(e.target.value)}
                              required
                            />
                          </div>

                          {/* Responsible Person(s) */}
                          <div className="flex flex-col">
                            <label
                              htmlFor="responsible-persons"
                              className="mb-1 text-sm font-medium text-gray-700"
                            >
                              Responsible Person(s)
                            </label>
                            <TagInputWithAutocomplete
                              tags={responsiblePersons}
                              setTags={setResponsiblePersons}
                            />
                            {errors?.responsiblePersons && (
                              <p className="text-red-500 text-sm mt-1">
                                {errors.responsiblePersons}
                              </p>
                            )}
                          </div>

                          {/* Submit Button */}
                          <button
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm cursor-pointer"
                            onClick={handleMilestoneAdd}
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Page content goes here (e.g., AccordionItem, MilestoneView, etc.) */}
                </main>

                <div className="mt-6">
                  <Link
                    to="/dashboard"
                    className="px-6 py-2 bg-blue-700 hover:bg-blue-800 text-white font-medium rounded inline-block"
                  >
                    Back
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </main>
        {pdfModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-lg w-[90vw] h-[90vh] relative overflow-hidden">
              <button
                onClick={() => setPdfModalOpen(false)}
                className="absolute top-3 right-3 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md z-10 cursor-pointer"
              >
                Close
              </button>
              <iframe
                src={pdfUrl}
                title="PDF Preview"
                className="w-full h-full rounded-b-lg border-none"
              />
            </div>
          </div>
        )}
      </div>
      <Toaster />
    </div>
  );
};
export default ProjectView;
