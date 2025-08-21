import React, { useState } from "react";
import SubComments from "../SubComments";

const SubTaskView = ({ Data }) => {
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [selectedSubtask, setSelectedSubtask] = useState(null);
  const [activeAccordion, setActiveAccordion] = useState(null);

  const handleAccordionToggle = (id) => {
    setActiveAccordion((prev) => (prev === id ? null : id));
  };

  const handleOpenCommentModal = (subtask) => {
    setSelectedSubtask(subtask);
    setShowCommentModal(true);
  };

  const handleCloseModal = () => {
    setShowCommentModal(false);
    setSelectedSubtask(null);
  };

  const formatDate = (isoDate) => {
    if (!isoDate) return "N/A";
    const date = new Date(isoDate);
    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).replace(",", "");
  };

  return (
    <div className="w-full border border-gray-300 rounded overflow-hidden">
      {[...(Data || [])].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).map((subtask, index) => {
        const isActive = activeAccordion === subtask.id;
        return (
          <div
            key={subtask.id || index}
            className="border-b border-gray-200 bg-white hover:bg-gray-50 transition flex"
          >
            {/* Date Column */}
            <div className="w-36 bg-gray-100 flex items-center justify-center px-2 border-r text-sm text-indigo-700 font-semibold">
              {formatDate(subtask.due_date)}
            </div>

            {/* Accordion Container */}
            <div className="flex-1">
              {/* Header */}
              <div
                onClick={() => handleAccordionToggle(subtask.id)}
                className="cursor-pointer flex justify-between items-center px-4 py-4"
              >
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-8 text-gray-700 w-full">
                  <div className="font-bold text-lg flex-1">{subtask.title}</div>
                  <div className="italic text-sm text-gray-600">
                    Assigned to:{" "}
                    {(subtask.assigned_to || [])
                      .map((user) => `${user.first_name} ${user.last_name}`)
                      .join(", ") || "Unassigned"}
                  </div>
                </div>
                <span className="ml-4 text-gray-500 text-xl font-bold">
                  {isActive ? "−" : "+"}
                </span>
              </div>

              {/* Content */}
              {isActive && (
                <div className="px-4 pb-4">
                  <h3 className="font-semibold text-gray-600">Status Updates:</h3>

                  {/* Comment Modal */}
                  {showCommentModal && selectedSubtask && (
                    <div className="py-4">
                      <SubComments
                        subtaskId={selectedSubtask.id}
                        onStatusUpdate={handleCloseModal}
                      />
                    </div>
                  )}
                  {/* Status Updates */}
                  {subtask.updates && subtask.updates.length > 0 ? (
                    <div className="space-y-3 mt-3">
                      {subtask.updates.map((update) => (
                        <div
                          key={update.id}
                          className="bg-gray-50 p-3 rounded-md border shadow-sm"
                        >
                          <div className="flex flex-col md:flex-row justify-between gap-4">
                            {/* Left side: Comment info */}
                            <div className="flex-1">
                              <div className="text-gray-500 mb-1 text-sm">
                                <span className="font-medium text-gray-700">
                                  {update.user?.first_name} {update.user?.last_name}
                                </span>{" "}
                                on {formatDate(update.created_at)}
                              </div>

                              <div
                                className="text-gray-800 text-sm"
                                dangerouslySetInnerHTML={{ __html: update.comment }}
                              />
                            </div>

                            {/* Right side: Attachments */}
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
                    </div>
                  ) : (
                    <p className="text-gray-500 mt-2">No status updates yet.</p>
                  )}

                  {/* Add Update Button */}
                  <div className="flex justify-end">
                    <button
                      onClick={() => handleOpenCommentModal(subtask)}
                      className="mt-4 bg-[#0092b8] text-white px-4 py-1 rounded hover:bg-indigo-700 transition cursor-pointer"
                    >
                      Add Update
                    </button>
                  </div>
                </div>
              )}


            </div>
          </div>
        );
      })}


    </div>
  );
};

export default SubTaskView;