import React, { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { getCategories } from "../../store/slice/taskSlice";
import { MdArrowRight, MdKeyboardArrowDown } from "react-icons/md";

export default function CustomCategoryDropdown({Type, category, setCategory, filterCategory, setFilterCategory }) {
  const dispatch = useDispatch();
  const [listCategory, setListCategory] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [hoveredCategoryId, setHoveredCategoryId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);

  const dropdownRef = useRef(null);

  useEffect(() => {
    handleGetCategory();
  }, []);

  useEffect(() => {
    console.log(category)
    console.log(filterCategory)
  }, [selectedCategory, selectedSubcategory]);

  const handleGetCategory = async () => {
    const res = await dispatch(getCategories());
    if (!getCategories.rejected.match(res)) {
      setListCategory(res.payload);
    } else {
      console.log(res.payload);
    }
  };

  // Sync with parent value
  useEffect(() => {
    if (!category || !listCategory.length) return;

    let foundCategory = null;
    let foundSubcategory = null;

    for (const cat of listCategory) {
      if (cat.id === category) {
        foundCategory = cat;
        break;
      }
      const sub = cat.subcategories?.find((s) => s.id === category);
      if (sub) {
        foundCategory = cat;
        foundSubcategory = sub;
        break;
      }
    }

    setSelectedCategory(foundCategory || null);
    setSelectedSubcategory(foundSubcategory || null);
  }, [category, listCategory]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
        setHoveredCategoryId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const hoveredCategory = listCategory.find((cat) => cat.id === hoveredCategoryId);

  return (
    <div className="relative inline-block w-full max-w-xs font-sans" ref={dropdownRef}>
      {/* Dropdown trigger */}
      <div
        className={`border border-gray-400 bg-white pl-3 py-2 cursor-pointer ${Type === "Add" ? "rounded text-gray-700" : "rounded-md" }`}
        onClick={() => setDropdownOpen((prev) => !prev)}
      >
        <span className="flex items-center justify-between pr-2">
          {selectedSubcategory
            ? selectedSubcategory.name
            : selectedCategory
              ? selectedCategory.name
              : Type === "Add" ? "Select" : "Category" }
          <MdKeyboardArrowDown size={22} />
        </span>
      </div>

      {/* Category dropdown */}
      {dropdownOpen && (
        <div className={`absolute z-10 w-full border border-gray-400 bg-white ${Type === "Add" && "text-gray-500" }`}>
          {listCategory.map((cat) => (
            <div
              key={cat.id}
              onMouseEnter={() => setHoveredCategoryId(cat.id)}
              onClick={() => {
                setSelectedCategory(cat);
                setSelectedSubcategory(null);
                Type==="Add" && setCategory(cat.id); // send only category ID
                Type==="List" && setFilterCategory(cat.name);
              }}
              className={`flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-gray-100 ${selectedCategory?.id === cat.id ? "bg-gray-100 font-medium" : ""
                }`}
            >
              <span>{cat.name}</span>
              {cat.subcategories?.length > 0 && <span className={`${Type === "Add" && "text-gray-500" }`}><MdArrowRight size={20} /></span>}
            </div>
          ))}
        </div>
      )}

      {/* Subcategory hover panel */}
      {dropdownOpen && hoveredCategory?.subcategories?.length > 0 && (
        <div className={`absolute top-26 left-full ml-1 w-48 border border-gray-400 bg-white z-20 ${Type === "Add" && "text-gray-500" }`}>
          {hoveredCategory.subcategories.map((sub) => (
            <div
              key={sub.id}
              onClick={() => {
                setSelectedCategory(hoveredCategory);
                setSelectedSubcategory(sub);
                setDropdownOpen(false);
                Type==="Add" && setCategory(sub.id); // send only subcategory ID
                Type==="List" && setFilterCategory(sub.name); // send only subcategory ID
                console.log(sub);

              }}
              className={`px-3 py-2 cursor-pointer hover:bg-gray-100 ${selectedSubcategory?.id === sub.id ? "bg-gray-100 font-medium" : ""
                }`}
            >
              {sub.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
