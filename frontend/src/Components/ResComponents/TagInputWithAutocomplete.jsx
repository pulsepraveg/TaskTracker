import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { getAllUsers } from "../../store/slice/authSlice";

export default function TagInputWithAutocomplete({ tags, setTags }) {
  const dispatch = useDispatch();

  const [suggestions, setSuggestions] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [filteredSuggestions, setFilteredSuggestions] = useState([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const itemRefs = useRef([]);

  const handleGetAllUsers = async () => {
    const res = await dispatch(getAllUsers());
    if (!getAllUsers.rejected.match(res)) {
      const users = res.payload;
      const mapped = users.map((user) => ({
        id: user.id,
        name: `${user.first_name} ${user.last_name}`.trim() || user.username,
        department: Array.isArray(user.department)
          ? user.department.map((d) => d.short_name).filter(Boolean).join(", ")
          : "N/A",
      }));
      setSuggestions(mapped);
    } else {
      console.error("Error fetching users:", res.payload);
    }
  };

  useEffect(() => {
    handleGetAllUsers();
  }, []);

  useEffect(() => {
    if (activeIndex >= 0 && itemRefs.current[activeIndex]) {
      itemRefs.current[activeIndex].scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [activeIndex]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInputValue(value);
    const lowerValue = value.toLowerCase();
    const filtered = suggestions.filter(
      (s) =>
        !tags.includes(s.id) &&
        (s.name.toLowerCase().includes(lowerValue) ||
         s.department.toLowerCase().includes(lowerValue))
    );
    setFilteredSuggestions(filtered);
    setActiveIndex(filtered.length > 0 ? 0 : -1);
    setShowSuggestions(true);
  };

  const handleFocus = () => {
    const lowerValue = inputValue.toLowerCase();
    const filtered = suggestions.filter(
      (s) =>
        !tags.includes(s.id) &&
        (s.name.toLowerCase().includes(lowerValue) ||
         s.department.toLowerCase().includes(lowerValue))
    );
    setFilteredSuggestions(filtered);
    setActiveIndex(filtered.length > 0 ? 0 : -1);
    setShowSuggestions(true);
  };

  const handleBlur = (e) => {
    const nextFocus = e.relatedTarget;
    if (
      nextFocus &&
      nextFocus.closest &&
      nextFocus.closest(".tag-suggestion-list")
    ) {
      return;
    }
    setShowSuggestions(false);
  };

  const addTag = (tag) => {
    if (tag && !tags.includes(tag.id)) {
      const newTags = [...tags, tag.id];
      setTags(newTags);
      setInputValue("");
      const updatedFiltered = suggestions.filter(
        (s) => !newTags.includes(s.id)
      );
      setFilteredSuggestions(updatedFiltered);
      setActiveIndex(updatedFiltered.length > 0 ? 0 : -1);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev < filteredSuggestions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev > 0 ? prev - 1 : filteredSuggestions.length - 1
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0) {
        addTag(filteredSuggestions[activeIndex]);
      } else if (filteredSuggestions.length > 0) {
        addTag(filteredSuggestions[0]);
      }
    }
  };

  const removeTag = (indexToRemove) => {
    const updated = tags.filter((_, i) => i !== indexToRemove);
    setTags(updated);
    const updatedFiltered = suggestions.filter((s) => !updated.includes(s.id));
    setFilteredSuggestions(updatedFiltered);
    setActiveIndex(updatedFiltered.length > 0 ? 0 : -1);
  };

  const getUserNameById = (id) => {
    const user = suggestions.find((s) => s.id === id);
    if (user) {
      return `${user.name} (${user.department})`;
    }
    return "Unknown";
  };

  // if (!suggestions) return <div>Loading...</div>;

  return (
<div className="w-full mb-2 relative rounded-sm border border-gray-300 bg-white p-4 shadow-sm transition-all duration-200 focus-within:ring-2 focus-within:ring-blue-400">
  <input
    type="text"
    value={inputValue}
    onChange={handleInputChange}
    onFocus={handleFocus}
    onBlur={handleBlur}
    onKeyDown={handleKeyDown}
    placeholder="Type to search..."
    className="w-full bg-transparent px-3 py-2 text-base text-gray-800 placeholder-gray-400 rounded-md outline-none"
  />

  {/* Suggestions dropdown */}
  {showSuggestions && filteredSuggestions.length > 0 && (
    <ul className="absolute z-20 bg-white border border-gray-200 w-[95%] mt-2 rounded-sm shadow-lg max-h-40 overflow-auto">
      {filteredSuggestions.map((sugg, index) => (
        <li
          key={sugg.id}
          ref={(el) => (itemRefs.current[index] = el)}
          onMouseDown={() => addTag(sugg)}
          className={`px-4 py-2 text-sm text-gray-800 cursor-pointer transition-colors ${
            index === activeIndex ? "bg-blue-100" : "hover:bg-blue-50"
          }`}
        >
          {sugg.name}
          <span className="text-gray-500 text-xs ml-1">
            ({sugg.department})
          </span>
        </li>
      ))}
    </ul>
  )}

  {/* Selected tags */}
  <div className="flex flex-wrap gap-2 mt-3">
    {tags.map((id, index) => (
      <div
        key={index}
        className="flex items-center bg-blue-500 text-white rounded-full px-3 py-1 text-sm font-medium shadow-sm"
      >
        {getUserNameById(id)}
        <button
          onClick={() => removeTag(index)}
          className="ml-2 text-white hover:text-gray-200 focus:outline-none cursor-pointer"
        >
          &times;
        </button>
      </div>
    ))}
  </div>
</div>

  );
}
