import { useState, useRef, useEffect } from "react";
import { FiPaperclip, FiX } from "react-icons/fi";
import { useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
import { addStatusUpdate, changeStatus } from "../store/slice/taskSlice";
import toast, { Toaster } from "react-hot-toast";
import DOMPurify from "dompurify";
import { Editor } from "@tinymce/tinymce-react";
import { getAllUsers } from "../store/slice/authSlice";

export default function StylishAccordionChat({
  onStatusUpdate,
  accessible,
  status,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [isFocused, setIsFocused] = useState(false);
  const [newUpdateText, setNewUpdateText] = useState("");
  const editorRef = useRef(null);
  const [usersList, setUsersList] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [mentionList, setMentionList] = useState([]);
  const { id } = useParams();
  const dispatch = useDispatch();
  const mentionRef = useRef();

  // Close mention dropdown if click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (mentionRef.current && !mentionRef.current.contains(event.target)) {
        setMentionList([]);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleAccordion = () => setIsOpen(!isOpen);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setAttachments((prev) => [...prev, ...files]);
  };

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddStatusUpdate = async (resolve = false) => {
    const cleanHTML = DOMPurify.sanitize(message);
    const formData = new FormData();
    formData.append("comment", cleanHTML);
    attachments.forEach((file) => {
      formData.append("files[]", file);
    });

    const res = await dispatch(addStatusUpdate({ id, data: formData }));

    if (!addStatusUpdate.rejected.match(res)) {
      if (!resolve) {
        toast.success("Status update has been sent");
      }

      if (resolve) {
        const resStatus = await dispatch(
          changeStatus({ id, data: { status: "Resolved" } })
        );
        if (!changeStatus.rejected.match(resStatus)) {
          toast.success("Approval request has been sent");
        } else {
          console.log("Failed to change status to Resolved");
        }
      }

      setMessage("");
      setAttachments([]);
      setMentionList([]);
      onStatusUpdate(res.payload);
    } else {
      toast.error(res.payload || "Failed to add status update.");
    }
  };

  // 🔹 Mention detection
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

  return (
    <div className="w-full rounded border border-gray-200 bg-white overflow-hidden">
      <h2 id="accordion-collapse-heading-1">
        <button
          type="button"
          className="w-full p-5 flex items-center justify-between text-gray-800 font-semibold bg-indigo-100 hover:from-indigo-200 transition-all rounded cursor-pointer"
          aria-expanded={isOpen}
          aria-controls="accordion-collapse-body-1"
          onClick={toggleAccordion}
        >
          <span>Add Update</span>
          <svg
            className={`w-3 h-3 transform transition-transform duration-300 ${
              isOpen ? "" : "rotate-180"
            }`}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 10 6"
          >
            <path
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M9 5 5 1 1 5"
            />
          </svg>
        </button>
      </h2>

      {isOpen && (
        <div className="px-5 pt-2 pb-4 bg-white rounded-b-2xl relative">
          <div
            className="flex flex-col gap-3 p-3 transition-all duration-200 relative"
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            tabIndex={0}
          >
            <Editor
              value={message}
              tinymceScriptSrc="/tinymce/tinymce.min.js"
              onInit={(evt, editor) => (editorRef.current = editor)}
              onEditorChange={(newValue) => setMessage(newValue)}
              onKeyUp={handleMentionKeyUp}
              onKeyDown={handleMentionKeyDown}
              init={{
                height: 300,
                menubar: true,
                plugins: "table paste fontsize",
                toolbar:
                  "undo redo | fontsizeselect| bold italic underline | alignleft aligncenter alignright | table",
                branding: false,
                paste_data_images: true,
                content_style:
                  "body { font-family:Segoe UI, sans-serif; font-size:14px }",
              }}
            />

            <div className="flex items-center gap-3">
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
              <span className="ml-auto flex gap-2">
                {message.trim().length > 0 && (
                  <>
                    {status === "Active" && (
                      <button
                        onClick={() => handleAddStatusUpdate(true)}
                        className="bg-[#7ccf00] text-white rounded-sm py-2 px-10 hover:bg-[#548903] cursor-pointer transition"
                      >
                        Resolve
                      </button>
                    )}
                    <button
                      onClick={() => handleAddStatusUpdate(false)}
                      className="bg-[#0092b8] text-white rounded-sm py-2 px-10 hover:bg-indigo-700 cursor-pointer transition"
                    >
                      Send
                    </button>
                  </>
                )}
              </span>
            </div>

            {mentionList.length > 0 && (
              <ul
                ref={mentionRef}
                className="absolute left-4 top-34 border bg-white rounded shadow w-60 max-h-40 overflow-auto z-50"
              >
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
          </div>

          {attachments.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {attachments.map((file, index) => (
                <div
                  key={index}
                  className="relative bg-indigo-50 text-indigo-800 px-3 py-2 rounded-xl flex items-center text-sm shadow-sm"
                >
                  <span className="truncate max-w-[120px]">{file.name}</span>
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
      )}
      <Toaster />
    </div>
  );
}
