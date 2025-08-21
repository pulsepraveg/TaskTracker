import React, { useEffect, useRef, useState } from "react";
import { MdKeyboardArrowDown } from "react-icons/md";
import { MdCheck } from "react-icons/md";

const CustomSelectMenu = ({
  options = [],          // [{ id, name }]
  value = null,          // selected ID or array of IDs
  setValue = () => {},   // setter function
  placeholder = "Select",
  disabled = false,
  className = "",
  multiple = false
}) => {
  const [open, setOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(multiple ? [] : null);
  const dropdownRef = useRef(null);

  // Sync value from props to state
  useEffect(() => {
    if (multiple) {
      if (Array.isArray(value)) {
        const foundItems = options.filter((item) => value.includes(item.id));
        setSelectedItem(foundItems);
      } else {
        setSelectedItem([]);
      }
    } else {
      if (value !== null) {
        const found = options.find((item) => item.id === value);
        setSelectedItem(found || null);
      } else {
        setSelectedItem(null);
      }
    }
  }, [value, options, multiple]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (item) => {
    if (multiple) {
      const exists = selectedItem.some((sel) => sel.id === item.id);
      let newSelection;
      if (exists) {
        newSelection = selectedItem.filter((sel) => sel.id !== item.id);
      } else {
        newSelection = [...selectedItem, item];
      }
      setSelectedItem(newSelection);
      setValue(newSelection.map((sel) => sel.id));
    } else {
      setSelectedItem(item);
      setValue(item.id);
      setOpen(false);
    }
  };

  return (
    <div className={`relative w-full mb-2 ${className}`} ref={dropdownRef}>
      <button
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`w-full flex justify-between items-center rounded-sm border px-4 py-3 bg-white text-base text-gray-800 shadow-sm transition-all duration-200 ${
          disabled
            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
            : "cursor-pointer focus:ring-2 focus:ring-blue-400"
        } ${open ? "ring-2 ring-blue-400 border-blue-300" : "border-gray-300"}`}
      >
        <span className={`${(!multiple && !selectedItem) || (multiple && selectedItem.length === 0) ? "text-gray-400" : ""}`}>
          {multiple
            ? selectedItem.length > 0
              ? selectedItem.map((s) => s.name).join(", ")
              : placeholder
            : selectedItem?.name || placeholder}
        </span>
        <MdKeyboardArrowDown size={22} className="text-gray-500" />
      </button>

      {open && !disabled && (
        <div className="absolute z-20 mt-2 w-full max-h-60 overflow-y-auto rounded-sm border border-gray-200 bg-white shadow-lg">
          {options.map((item) => {
            const isSelected = multiple
              ? selectedItem.some((sel) => sel.id === item.id)
              : selectedItem?.id === item.id;

            return (
              <div
                key={item.id}
                onClick={() => handleSelect(item)}
                className={`flex justify-between items-center px-4 py-2 text-sm text-gray-800 hover:bg-blue-50 cursor-pointer transition-all ${
                  isSelected ? "bg-blue-100 font-semibold" : ""
                }`}
              >
                <span>{item.name}</span>
                {multiple && isSelected && <MdCheck size={18} className="text-blue-600" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CustomSelectMenu;
