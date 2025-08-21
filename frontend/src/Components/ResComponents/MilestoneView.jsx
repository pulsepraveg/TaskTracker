import React, { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  editMilestoneStatusUpdate,
  milestoneStatusUpdate,
} from "../../store/slice/projectSlice";
import { Editor } from "@tinymce/tinymce-react";
import { getAllUsers } from "../../store/slice/authSlice";
import { FiPaperclip, FiX } from "react-icons/fi";
import { Link } from "react-router-dom";
import { HiOutlinePencilSquare } from "react-icons/hi2";

const MilestoneView = ({ Data, setShowMilestoneForm, setEditData }) => {
  const dispatch = useDispatch();
  const [milestoneData, setMilestoneData] = useState(Data || []);
  const [activeAccordion, setActiveAccordion] = useState(null);
  const [activeUpdateMilestoneId, setActiveUpdateMilestoneId] = useState(null);
  const [newUpdateText, setNewUpdateText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mentionList, setMentionList] = useState([]);
  const editorRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [usersList, setUsersList] = useState([]);
  const [attachments, setAttachments] = useState([]);

  const [isEditMode, setIsEditMode] = useState(false);
  const [editUpdateId, setEditUpdateId] = useState(null);
  const [existingAttachments, setExistingAttachments] = useState([]);
  const [showAllMilestoneUpdates, setShowAllMilestoneUpdates] = useState(false);
  const [comment, setComment] = useState("");

  const handleEdit = (update) => {
    setIsEditMode(true);
    setEditUpdateId(update.id);
    setActiveUpdateMilestoneId(update.milestone); // open the form
    setNewUpdateText(update.comment);
    setAttachments([]); // new ones will be added
    setExistingAttachments(update.attachments || []);
  };

  const handleGetAllUsers = async () => {
    const res = await dispatch(getAllUsers());

    setUsersList(
      res.payload
        .map((user) => {
          const fullName = `${user.first_name || ""} ${
            user.last_name || ""
          }`.trim();
          return fullName ? { id: user.id, name: fullName } : null;
        })
        .filter(Boolean)
    );
  };
  useEffect(() => {
    handleGetAllUsers();
  }, []);

  useEffect(() => {
    setMilestoneData(Data || []);
  }, [Data]);

  const handleAccordionToggle = (id) => {
    setActiveAccordion((prev) => (prev === id ? null : id));
    setActiveUpdateMilestoneId(null);
  };

  const handleOpenInlineUpdate = (milestoneId) => {
    setActiveUpdateMilestoneId(milestoneId);
    setNewUpdateText("");
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setAttachments((prev) => [...prev, ...files]);
  };

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmitUpdate = async (milestoneId) => {
    if (!newUpdateText.trim()) {
      toast.error("Please enter a comment.");
      return;
    }

    try {
      setIsSubmitting(true);
      const formData = new FormData();
      formData.append("comment", newUpdateText);
      attachments.forEach((file) => formData.append("files", file));

      let response;
      if (isEditMode && editUpdateId) {
        response = await dispatch(
          editMilestoneStatusUpdate({ id: editUpdateId, data: formData })
        ).unwrap();
        toast.success("Update edited successfully");
      } else {
        response = await dispatch(
          milestoneStatusUpdate({
            milestone: milestoneId,
            comment: newUpdateText,
            files: attachments,
          })
        ).unwrap();
        toast.success("Status update added!");
      }

      // Reset state
      setIsEditMode(false);
      setEditUpdateId(null);
      setNewUpdateText("");
      setAttachments([]);
      setExistingAttachments([]);
      setActiveUpdateMilestoneId(null);

      // Update milestoneData
      setMilestoneData((prevData) =>
        prevData.map((milestone) => {
          if (milestone.id !== milestoneId) return milestone;
          const updates = milestone.updates || [];

          if (isEditMode) {
            return {
              ...milestone,
              updates: updates.map((u) =>
                u.id === response.id ? response : u
              ),
            };
          } else {
            return {
              ...milestone,
              updates: [response, ...updates],
            };
          }
        })
      );
    } catch (err) {
      toast.error("Failed to save update.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (isoDate) => {
    if (!isoDate) return "N/A";
    const date = new Date(isoDate);
    return date
      .toLocaleString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
      .replace(",", "");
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

      // ✅ Reset activeIndex only if the mentionList changes
      setMentionList((prevList) => {
        const isSame =
          prevList.length === results.length &&
          prevList.every((u, i) => u.id === results[i].id);

        if (!isSame) {
          setActiveIndex(0); // only reset when actual list changes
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

    textNode.textContent = ""; // clear node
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

  return (
    <div className="w-full overflow-hidden mt-5">
      {(milestoneData || []).map((milestone, index) => {
        const isActive = activeAccordion === milestone.id;
        const showInlineForm = activeUpdateMilestoneId === milestone.id;

        return (
          <div
            key={milestone.id || index}
            className="border border-gray-300 bg-white hover:bg-gray-50 transition flex mb-2"
          >
            <div className="w-100 bg-gray-100 flex items-center justify-between pl-5 pr-2 border-r border-gray-300 text-indigo-700 font-semibold">
              {milestone.name}
              <span
                onClick={() => {
                  setShowMilestoneForm(true);
                  setEditData(milestone);
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all duration-200 cursor-pointer"
                title="Edit Agenda"
              >
                <HiOutlinePencilSquare size={18} />
              </span>
            </div>

            <div className="flex-1">
              <div
                onClick={() => handleAccordionToggle(milestone.id)}
                className="cursor-pointer flex justify-between items-center px-4 py-4"
              >
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-8 text-gray-700 w-full">
                  <div className="italic text-gray-600">
                    Responsible Person:{" "}
                    <strong>
                      {Array.from(
                        new Set(
                          (milestone.responsible_persons || []).flatMap(
                            (user) =>
                              Array.isArray(user.department)
                                ? user.department
                                    .map((dept) => dept?.short_name)
                                    .filter(Boolean)
                                : []
                          )
                        )
                      ).join(", ") || "Unassigned"}
                    </strong>
                  </div>
                </div>
                <span className="ml-4 text-gray-500 text-xl font-bold">
                  {isActive ? "−" : "+"}
                </span>
              </div>

              {isActive && (
                <div className="px-4 pb-4 space-y-3">
                  <h3 className="font-semibold text-gray-600">
                    Status Updates:
                  </h3>

                  {showInlineForm && (
                    <div className="border border-gray-300 p-3 rounded bg-gray-50 relative">
                      <Editor
                        value={newUpdateText}
                        tinymceScriptSrc="/tinymce/tinymce.min.js"
                        onEditorChange={(content) => setNewUpdateText(content)}
                        init={{
                          height: 300,
                          menubar: true,
                          plugins: [
                            "advlist",
                            "autolink",
                            "lists",
                            "link",
                            "charmap",
                            "preview",
                            "anchor",
                            "searchreplace",
                            "visualblocks",
                            "code",
                            "fullscreen",
                            "insertdatetime",
                            "media",
                            "table",
                            "help",
                            "wordcount",
                            "fontsize",
                          ],
                          toolbar:
                            "undo redo | bold italic underline | fontsizeselect | alignleft aligncenter alignright alignjustify | bullist numlist | table | link",
                          fontsize_formats:
                            "12px 14px 16px 18px 20px 24px 28px 32px 36px",
                          content_style:
                            "body { font-family:Segoe UI, sans-serif; font-size:14px }",
                        }}
                      />

                      {/* File Upload & Attachments */}
                      <div className="mt-3">
                        <label className="cursor-pointer text-sm text-gray-600 hover:text-indigo-600 flex items-center gap-2">
                          <FiPaperclip className="w-4 h-4" />
                          Attach Files
                          <input
                            type="file"
                            multiple
                            className="hidden"
                            onChange={handleFileChange}
                          />
                        </label>

                        {existingAttachments.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {existingAttachments.map((file, index) => (
                              <div
                                key={file.id}
                                className="relative bg-indigo-50 text-indigo-800 px-3 py-1 rounded-xl flex items-center text-sm shadow-sm"
                              >
                                <a
                                  href={file.file}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="truncate max-w-[120px] hover:underline"
                                >
                                  {file.file.split("/").pop()}
                                </a>
                              </div>
                            ))}
                          </div>
                        )}

                        {attachments.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {attachments.map((file, index) => (
                              <div
                                key={index}
                                className="relative bg-indigo-50 text-indigo-800 px-3 py-1 rounded-xl flex items-center text-sm shadow-sm"
                              >
                                <span className="truncate max-w-[120px]">
                                  {file.name}
                                </span>
                                <button
                                  onClick={() => removeAttachment(index)}
                                  className="ml-2 text-gray-400 hover:text-red-500 cursor-pointer"
                                >
                                  <FiX className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {mentionList.length > 0 && (
                        <ul className="absolute left-4 top-24 border bg-white rounded shadow w-60 max-h-40 overflow-auto z-50">
                          {mentionList.map((user, index) => (
                            <li
                              key={user.id}
                              onMouseDown={() => handleMentionClick(user)}
                              className={`px-3 py-1 cursor-pointer ${
                                index === activeIndex
                                  ? "bg-blue-600 text-white"
                                  : "hover:bg-gray-100"
                              }`}
                            >
                              {user.name}
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="flex justify-end gap-2 mt-3">
                        <button
                          onClick={() => {
                            setActiveUpdateMilestoneId(null);
                            setIsEditMode(false);
                            setEditUpdateId(null);
                            setNewUpdateText("");
                            setAttachments([]);
                            setExistingAttachments([]);
                          }}
                          className="px-4 py-1 rounded bg-gray-200 hover:bg-gray-300 cursor-pointer"
                        >
                          Cancel
                        </button>

                        <button
                          onClick={() => handleSubmitUpdate(milestone.id)}
                          disabled={isSubmitting}
                          className="px-4 py-1 rounded bg-[#0092b8] text-white hover:bg-indigo-700 transition cursor-pointer"
                        >
                          {isSubmitting ? "Saving..." : "Save Update"}
                        </button>
                      </div>
                    </div>
                  )}
                  {milestone.updates?.length > 0 ? (
                    <>
                      {milestone.updates.slice(0, 1).map((update) => {
                        const maxId = Math.max(
                          ...milestone.updates.map((u) => u.id)
                        );
                        const isLatestById = update.id === maxId;

                        return (
                          <div
                            key={update.id}
                            className="bg-gray-50 p-3 rounded-md border shadow-sm"
                          >
                            <div className="flex flex-col md:flex-row justify-between gap-4">
                              <div className="flex-1">
                                <div className="text-gray-500 mb-1">
                                  <span className="font-medium text-gray-700">
                                    {update.user?.first_name}{" "}
                                    {update.user?.last_name}
                                    {update.user?.department?.length > 0 && (
                                      <>
                                        {" "}
                                        ({update.user?.department[0].short_name}
                                        )
                                      </>
                                    )}
                                  </span>{" "}
                                  on {formatDate(update.created_at)}
                                </div>

                                <div
                                  className="text-gray-800 comment-html-content"
                                  dangerouslySetInnerHTML={{
                                    __html: update.comment,
                                  }}
                                />

                                {isLatestById && (
                                  <div className="mt-2 flex gap-3">
                                    <button
                                      onClick={() => handleEdit(update)}
                                      className="px-3 py-1 text-sm rounded bg-red-500 text-white hover:bg-red-400 transition cursor-pointer"
                                    >
                                      Edit
                                    </button>
                                  </div>
                                )}
                              </div>

                              {update.attachments?.length > 0 && (
                                <div className="min-w-[150px] flex flex-col gap-2 mt-2 md:mt-0">
                                  {update.attachments.map((file) => (
                                    <a
                                      key={file.id}
                                      href={file.file}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      title={file.file.split("/").pop()} // ✅ Tooltip
                                      className="text-indigo-600 text-xs underline hover:text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded inline-block truncate max-w-[200px]"
                                    >
                                      <span className="truncate block max-w-full">
                                        {file.file.split("/").pop()}
                                      </span>
                                    </a>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {/* Hidden Updates When Toggled */}
                      {showAllMilestoneUpdates &&
                        milestone.updates.slice(1).map((update) => (
                          <div
                            key={update.id}
                            className="bg-gray-50 p-3 rounded-md border shadow-sm mt-2"
                          >
                            <div className="flex flex-col md:flex-row justify-between gap-4">
                              <div className="flex-1">
                                <div className="text-gray-500 mb-1">
                                  <span className="font-medium text-gray-700">
                                    {update.user?.first_name}{" "}
                                    {update.user?.last_name}
                                    {update.user?.department?.length > 0 && (
                                      <>
                                        {" "}
                                        ({update.user?.department[0].short_name}
                                        )
                                      </>
                                    )}
                                  </span>{" "}
                                  on {formatDate(update.created_at)}
                                </div>

                                <div
                                  className="text-gray-800 comment-html-content"
                                  dangerouslySetInnerHTML={{
                                    __html: update.comment,
                                  }}
                                />
                              </div>

                              {update.attachments?.length > 0 && (
                                <div className="min-w-[150px] flex flex-col gap-2 mt-2 md:mt-0">
                                  {update.attachments.map((file) => (
                                    <a
                                      key={file.id}
                                      href={file.file}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-indigo-600 text-xs underline hover:text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded"
                                    >
                                      {file.file.split("/").pop()}
                                    </a>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}

                      {/* Toggle Button */}
                      {milestone.updates.length > 1 && (
                        <div className="text-center pt-2">
                          <button
                            onClick={() =>
                              setShowAllMilestoneUpdates((prev) => !prev)
                            }
                            className="text-sm font-medium text-blue-600 hover:underline cursor-pointer"
                          >
                            {showAllMilestoneUpdates
                              ? "Show Less"
                              : `Read More (${milestone.updates.length - 1})`}
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-gray-500">No status updates yet.</p>
                  )}

                  {!showInlineForm && (
                    <div className="flex justify-end">
                      <button
                        onClick={() => handleOpenInlineUpdate(milestone.id)}
                        className="mt-4 bg-[#0092b8] text-white px-4 py-1 rounded hover:bg-indigo-700 transition cursor-pointer"
                      >
                        Add Update
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MilestoneView;
