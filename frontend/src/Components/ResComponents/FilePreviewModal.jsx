import React, { useEffect } from "react";

const FilePreviewModal = ({ isOpen, fileUrl, onClose }) => {

    const BASE_URI = `http://192.168.0.194:8000/api/serve-file/${fileUrl}`;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isPdf = fileUrl?.toLowerCase().endsWith(".pdf");

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-[90vw] h-[90vh] relative overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md z-10"
        >
          Close
        </button>

        {isPdf ? (
          <iframe
            src={BASE_URI}
            title="PDF Preview"
            className="w-full h-full rounded-b-lg border-none"
          />
        ) : (
          <div className="w-full h-full overflow-y-auto">
            <img
              src={BASE_URI}
              alt="File Preview"
              className="w-full rounded-b-lg border-none"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default FilePreviewModal;
