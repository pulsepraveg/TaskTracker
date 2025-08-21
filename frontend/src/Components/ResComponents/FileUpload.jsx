import React, { useRef, useState } from "react";

const FileUpload = ({ files, setFiles }) => {
  const fileInputRef = useRef();

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles((prev) => [...prev, ...selectedFiles]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFiles = Array.from(e.dataTransfer.files);
    setFiles((prev) => [...prev, ...droppedFiles]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleRemoveFile = (index) => {
    const updated = [...files];
    updated.splice(index, 1);
    setFiles(updated);
  };

  const renderPreview = (file, fileUrl, fileName) => {
    const isImage =
      file instanceof File
        ? file.type?.startsWith("image/")
        : /\.(png|jpe?g|gif|webp)$/i.test(fileUrl);

    const isPDF =
      file instanceof File
        ? file.type === "application/pdf"
        : /\.pdf$/i.test(fileUrl);

    const isExcel =
      file instanceof File
        ? /\.(xls|xlsx|csv)$/i.test(file.name)
        : /\.(xls|xlsx|csv)$/i.test(fileUrl);

    if (isImage) {
      return (
        <img
          src={fileUrl}
          alt="preview"
          className="absolute top-full left-0 mt-2 w-24 h-24 object-cover rounded shadow-lg hidden group-hover:block z-10 border bg-white"
        />
      );
    }

    if (isPDF) {
      return (
        <iframe
          src={fileUrl}
          title="pdf-preview"
          className="absolute top-full left-0 mt-2 w-48 h-32 rounded shadow-lg hidden group-hover:block z-10 border bg-white"
        />
      );
    }

    if (isExcel) {
      return (
        <div className="absolute top-full left-0 mt-2 w-48 p-2 text-sm bg-white border rounded shadow-lg hidden group-hover:block z-10">
          <div className="flex items-center space-x-2 text-green-600">
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v16c0 .552.448 1 1 1h14a1 1 0 001-1V8l-6-4H5a1 1 0 00-1 1z"
              />
            </svg>
            <span>{fileName}</span>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="mt-6">
      <label className="block text-base font-medium text-gray-900 mb-2">
        Attachments
      </label>

      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className="w-full border-2 border-dashed border-indigo-300 bg-indigo-50 text-center p-6 rounded-sm cursor-pointer hover:bg-indigo-100 transition"
        onClick={() => fileInputRef.current.click()}
      >
        <p className="text-gray-600">
          Drag and drop files here or click to upload
        </p>
        <input
          id="taskFileUpload"
          type="file"
          multiple
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {files.length > 0 && (
        <ul className="space-y-2 mt-4">
          {files.map((file, index) => {
            const isUploadedFile = file instanceof File;
            const fileUrl = isUploadedFile
              ? URL.createObjectURL(file)
              : file.file;
            const fileName = isUploadedFile
              ? file.name
              : file.file?.split("/").pop();

            return (
              <li
                key={index}
                className="flex gap-x-4 justify-between items-center bg-gray-100 px-3 py-2 rounded relative group"
              >
                <span className="text-gray-700 text-xs" title={fileName}>
                  {fileName}
                </span>

                {renderPreview(file, fileUrl, fileName)}

                <button
                  type="button"
                  onClick={() => handleRemoveFile(index)}
                  className="text-red-600 text-xs hover:underline"
                >
                  Remove
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default FileUpload;
