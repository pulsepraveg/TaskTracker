import { useState, useEffect, useRef } from "react";
import { FiPaperclip, FiX } from "react-icons/fi";
import { useDispatch } from "react-redux";
import { addStatusUpdate, statusUpdateForSubTask } from "../store/slice/taskSlice";
import toast, { Toaster } from "react-hot-toast";
import { Editor } from "@tinymce/tinymce-react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import DOMPurify from "dompurify";
import { getAllUsers } from "../store/slice/authSlice";


export default function SubComments({ subtaskId, onStatusUpdate }) {
  const [message, setMessage] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [isFocused, setIsFocused] = useState(false);
  const dispatch = useDispatch();
  const [newUpdateText, setNewUpdateText] = useState("");
  const editorRef = useRef(null);
  const [mentionList, setMentionList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [errors, setErrors] = useState({});


  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setAttachments((prev) => [...prev, ...files]);
  };

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddStatusUpdate = async () => {
    const cleanHTML = DOMPurify.sanitize(message);
    const temp = document.createElement("div");
    temp.innerHTML = cleanHTML;
    const plainText = temp.textContent || temp.innerText || "";

    const newErrors = {};

    if (!plainText.trim()) {
      newErrors.message = "Message cannot be empty";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const formData = new FormData();
    formData.append("comment", cleanHTML);
    attachments.forEach((file) => {
      formData.append("files[]", file);
    });

    const res = await dispatch(
      addStatusUpdate({ id: subtaskId, data: formData })
    );

    if (!addStatusUpdate.rejected.match(res)) {
      toast.success("Status update has been sent");
      setMessage("");
      setAttachments([]);
      onStatusUpdate(res.payload);
      setErrors({});
    } else {
      toast.error(res.payload || "Failed to update status.");
    }
  };


  const handleGetAllUsers = async () => {
    const res = await dispatch(getAllUsers());

    setUsersList(
      res.payload
        .map((user) => {
          const fullName = `${user.first_name || ""} ${user.last_name || ""
            }`.trim();
          return fullName ? { id: user.id, name: fullName } : null;
        })
        .filter(Boolean)
    );

  };
  useEffect(() => {
    handleGetAllUsers();
  }, []);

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
    <div className="w-full rounded-2xl overflow-hidden p-5">
      <div
        className="flex flex-col gap-3 rounded-xl relative transition-all duration-200"
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        tabIndex={0}
      >
        {/* <ReactQuill
          value={message}
          onChange={setMessage}
          placeholder="Type your message..."
          modules={{
            toolbar: [
              [{ size: ["small", false, "large", "huge"] }, "bold", "italic", "underline"],
              [{ list: "ordered" }, { list: "bullet" }],
            ],
          }}
          className="custom-quill h-30 mb-10"
        /> */}
        <Editor
          tinymceScriptSrc="/tinymce/tinymce.min.js"
          onInit={(evt, editor) => (editorRef.current = editor)}
          onKeyUp={handleMentionKeyUp}
          onKeyDown={handleMentionKeyDown}
          onEditorChange={(content) => {
            setMessage(content);
            if (errors.message) {
              setErrors((prev) => ({ ...prev, message: "" }));
            }
          }}
          init={{
            height: 250,
            menubar: true,
            plugins: "table paste fontsize",
            toolbar:
              "undo redo | fontsizeselect| bold italic underline | alignleft aligncenter alignright | table",
            branding: false,
            paste_data_images: true,
            content_style: "body { font-size: 14px; }",
          }}
          value={message}
        />
        {errors.message && (
          <p className="text-red-500 text-sm mt-1">{errors.message}</p>
        )}

        <div className="flex items-center gap-3 justify-between">
          <label className="cursor-pointer text-gray-500 hover:text-indigo-600">
            <span className="flex gap-2 items-center"><FiPaperclip className="w-5 h-5" /> Attach files</span>
            <input
              type="file"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />
          </label>

          <div className="flex gap-2">
            <button
              onClick={onStatusUpdate}
              className="bg-red-500 text-white rounded-sm py-2 px-10 hover:bg-red-600 transition ml-auto cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleAddStatusUpdate}
              className="bg-[#0092b8] text-white rounded-sm py-2 px-10 hover:bg-indigo-700 transition ml-auto cursor-pointer"
            >
              Send
            </button>
          </div>
        </div>
        {mentionList.length > 0 && (
          <ul className="absolute left-4 top-32 border bg-white rounded shadow w-60 max-h-40 overflow-auto z-50">
            {mentionList.map((user, index) => (
              <li
                key={user.id}
                onMouseDown={() => handleMentionClick(user)}
                className={`px-3 py-1 cursor-pointer ${index === activeIndex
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

      <Toaster />
    </div>
  );
}
