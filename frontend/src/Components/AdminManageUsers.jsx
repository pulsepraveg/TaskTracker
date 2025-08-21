import React, { useEffect, useRef, useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { ChevronDown, Plus, Eye, EyeOff, MoreVertical, Edit, Trash2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { getCurrentUsers, getDepartment, getRoles } from "../store/slice/adminSlice";
import { useDispatch } from "react-redux";

const AdminManageUsers = () => {
    const menuRef = useRef(null);

    const [formData, setFormData] = useState({
        email: "",
        username: "",
        firstName: "",
        lastName: "",
        role: [],
        department: [],
        manager: "",
        customManager: "",
        password: "",
        passwordConfirm: "",
        isStaff: true,
        isSuperuser: false,
    });

    const [errors, setErrors] = useState({});
    const [roles, setRoles] = useState([]);
    const [departments, setDepartments] = useState([
        "Vice Chairman & Managing Director",
        "Executive Director (Vigilance)",
        "General Manager (Administration)",
        "General Manager (Operation)",
        "Chief Account Officer & Financial Advisor",
        "Chief Civil Engineer",
        "Chief Mechanical Engineer",
        "Chief Traffic and Commercial Manager",
    ]);
    const managers = ["Admin", "HOD", "Supervisor", "Custom"];

    // const [users, setUsers] = useState([]); // ✅ store created users
    const [users, setUsers] = useState([]);


    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
    };

    // 🔹 Menu state for actions dropdown
    const [menuOpen, setMenuOpen] = useState(null);
    const [editingUser, setEditingUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const dispatch = useDispatch();

    const handleEdit = (user) => {
        setFormData({
            email: user.email || "",
            username: user.username || "",
            firstName: user.first_name || "",
            lastName: user.last_name || "",
            role: user.role || [],
            department: user.department || [],
            manager: user.manager && !managers.includes(user.manager) ? "Custom" : user.manager || "",
            customManager: user.manager && !managers.includes(user.manager) ? user.manager : "",
            password: "",
            passwordConfirm: "",
            isStaff: user.isStaff ?? true,
            isSuperuser: user.isSuperuser ?? false,
        });
        setEditingUser(user.id);  // mark user as editing
        setMenuOpen(null);
    };

    const handleDelete = (user) => {
        toast.custom((t) => {
            // Use a ref-like variable instead of `let` so toast re-renders correctly
            const renderToast = (deleting = false) => (
                <div
                    className={`bg-white shadow-xl rounded-lg p-4 border border-gray-200 w-80 
        transition-all ${t.visible ? "animate-enter" : "animate-leave"}`}
                >
                    {!deleting ? (
                        <>
                            <p className="text-gray-800">
                                Are you sure you want to delete <b>{user.username}</b>?
                            </p>
                            <div className="flex justify-end gap-2 mt-3">
                                <button
                                    onClick={() => toast.dismiss(t.id)}
                                    className="px-3 py-1 rounded-md border text-gray-600 hover:bg-gray-100"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => {
                                        // Show deleting state
                                        toast.custom(() => renderToast(true), { id: t.id });

                                        // Simulate async delete
                                        setTimeout(() => {
                                            setUsers((prev) => prev.filter((u) => u !== user));
                                            toast.dismiss(t.id);
                                            toast.success(`${user.username} deleted successfully`);
                                        }, 1500);
                                    }}
                                    className="px-3 py-1 rounded-md bg-red-600 text-white hover:bg-red-700"
                                >
                                    Delete
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center gap-3">
                            <div className="w-5 h-5 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                            <p className="text-gray-700">Deleting {user.username}...</p>
                        </div>
                    )}
                </div>
            );

            return renderToast(false);
        });

        setMenuOpen(null);
    };

    const toggleMultiSelect = (field, option) => {
        setFormData((prev) => {
            const alreadySelected = prev[field].includes(option);
            return {
                ...prev,
                [field]: alreadySelected
                    ? prev[field].filter((item) => item !== option)
                    : [...prev[field], option],
            };
        });
    };

    const validate = () => {
        let newErrors = {};
        if (!formData.email) newErrors.email = "Email is required.";
        else if (!/\S+@\S+\.\S+/.test(formData.email))
            newErrors.email = "Enter a valid email address.";
        if (!formData.username) newErrors.username = "Username is required.";
        if (!formData.firstName) newErrors.firstName = "First name is required.";
        if (!formData.lastName) newErrors.lastName = "Last name is required.";
        if (!formData.manager) newErrors.manager = "Please select a manager.";
        else if (formData.manager === "Custom" && !formData.customManager)
            newErrors.customManager = "Custom manager name is required.";
        if (formData.role.length === 0)
            newErrors.role = "At least one role must be selected.";
        if (formData.department.length === 0)
            newErrors.department = "At least one designation must be selected.";
        if (!formData.password) newErrors.password = "Password is required.";
        else if (formData.password.length < 6)
            newErrors.password = "Password must be at least 6 characters.";
        if (!formData.passwordConfirm)
            newErrors.passwordConfirm = "Please confirm your password.";
        else if (formData.password !== formData.passwordConfirm)
            newErrors.passwordConfirm = "Passwords do not match.";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validate()) {
            const newUser = {
                ...formData,
                manager:
                    formData.manager === "Custom"
                        ? formData.customManager
                        : formData.manager,
            };
            setUsers((prev) => [...prev, newUser]); // ✅ add to list
            alert("User saved successfully!");

            // Reset form
            setFormData({
                email: "",
                username: "",
                firstName: "",
                lastName: "",
                role: [],
                department: [],
                manager: "",
                customManager: "",
                password: "",
                passwordConfirm: "",
                isStaff: true,
                isSuperuser: false,
            });
        }
    };

    const renderInput = (id, label, type = "text", placeholder = "") => {
        const isPasswordField = id === "password" || id === "passwordConfirm";

        return (
            <div>
                <label
                    htmlFor={id}
                    className="block text-base font-medium text-gray-900 mb-2"
                >
                    {label}
                </label>
                <div className="flex items-center gap-3 rounded-sm border px-4 py-3 shadow-sm bg-white border-gray-300 focus-within:ring-2 focus-within:ring-blue-400">
                    <input
                        id={id}
                        name={id}
                        type={
                            isPasswordField
                                ? id === "password"
                                    ? showPassword
                                        ? "text"
                                        : "password"
                                    : showConfirmPassword
                                        ? "text"
                                        : "password"
                                : type
                        }
                        value={formData[id]}
                        onChange={handleChange}
                        placeholder={placeholder}
                        className="flex-1 bg-transparent text-gray-800 placeholder-gray-400 outline-none text-base"
                    />
                    {isPasswordField && (
                        <button
                            type="button"
                            onClick={() =>
                                id === "password"
                                    ? setShowPassword((prev) => !prev)
                                    : setShowConfirmPassword((prev) => !prev)
                            }
                            className="text-gray-500 hover:text-gray-700 focus:outline-none"
                        >
                            {id === "password" ? (
                                showPassword ? (
                                    <EyeOff size={18} />
                                ) : (
                                    <Eye size={18} />
                                )
                            ) : showConfirmPassword ? (
                                <EyeOff size={18} />
                            ) : (
                                <Eye size={18} />
                            )}
                        </button>
                    )}
                </div>
                {errors[id] && (
                    <p className="text-red-500 text-sm mt-1">{errors[id]}</p>
                )}
            </div>
        );
    };

    const MultiSelect = ({ label, field, options, setOptions }) => {
        const [open, setOpen] = useState(false);
        const [adding, setAdding] = useState(false);
        const [newOption, setNewOption] = useState("");

        const handleAdd = () => {
            if (newOption.trim() && !options.includes(newOption.trim())) {
                setOptions((prev) => [...prev, newOption.trim()]);
                setNewOption("");
                setAdding(false);
            }
        };

        return (
            <div className="relative">
                <label className="block text-base font-medium text-gray-900 mb-2">
                    {label}
                </label>
                <div
                    className="flex items-center justify-between rounded-sm border px-3 py-3.5 shadow-sm bg-white border-gray-300 cursor-pointer"
                    onClick={() => setOpen((prev) => !prev)}
                >
                    <div className="flex flex-wrap gap-2">
                        {formData[field].length > 0 ? (
                            formData[field].map((item) => (
                                <span
                                    key={typeof item === "string" ? item : item.id}
                                    className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm cursor-pointer"
                                >
                                    {typeof item === "string" ? item : item.name}
                                </span>
                            ))
                        ) : (
                            <span className="text-gray-400 text-sm">Select {label}</span>
                        )}
                    </div>

                    <ChevronDown className="w-4 h-4 text-gray-500" />
                </div>
                {open && (
                    <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded shadow-md max-h-48 overflow-y-auto">
                        {options.map((option) => {
                            const labelText = typeof option === "string" ? option : option.name;
                            return (
                                <label
                                    key={typeof option === "string" ? option : option.id}
                                    className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 cursor-pointer"
                                >
                                    <input
                                        type="checkbox"
                                        checked={formData[field].some(
                                            (item) => (typeof item === "string" ? item : item.id) === (typeof option === "string" ? option : option.id)
                                        )}
                                        onChange={() => toggleMultiSelect(field, option)}
                                        className="h-4 w-4 text-blue-600 border-gray-300 rounded cursor-pointer"
                                    />
                                    <span className="text-sm text-gray-700">{labelText}</span>
                                </label>
                            );
                        })}

                        <div className="border-t border-indigo-200">
                            {adding ? (
                                <div className="flex items-center gap-2 px-3 py-2 ">
                                    <input
                                        type="text"
                                        value={newOption}
                                        onChange={(e) => setNewOption(e.target.value)}
                                        placeholder={`New ${label}`}
                                        className="flex-1 border px-2 py-1 text-sm rounded"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleAdd}
                                        className="bg-blue-600 text-white px-2 py-1 rounded text-sm cursor-pointer"
                                    >
                                        Add
                                    </button>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setAdding(true)}
                                    className="flex items-center text-blue-600 text-sm gap-1 cursor-pointer w-[100%] px-3 py-2 hover:bg-indigo-100"
                                >
                                    <Plus size={14} /> Add {label}
                                </button>
                            )}
                        </div>
                    </div>
                )}
                {errors[field] && (
                    <p className="text-red-500 text-sm mt-1">{errors[field]}</p>
                )}
            </div>
        );
    };

    const ManagerDropdown = () => {
        const [open, setOpen] = useState(false);

        // Prepare dynamic options from users
        const managerOptions = users.map((u) => ({
            id: u.id,
            label: `${u.username} (${u.department?.map(d => d.short_name).join(", ") || "-"})`,
        }));

        return (
            <div className="relative">
                <label className="block text-base font-medium text-gray-900 mb-2">
                    Manager
                </label>
                <div
                    className="flex items-center justify-between rounded-sm border px-3 py-3.5 shadow-sm bg-white border-gray-300 cursor-pointer"
                    onClick={() => setOpen((prev) => !prev)}
                >
                    <span className="text-sm text-gray-700 cursor-pointer">
                        {formData.manager
                            ? managerOptions.find((m) => m.id === formData.manager)?.label || "Select Manager"
                            : "Select Manager"}
                    </span>
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                </div>
                {open && (
                    <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded shadow-md max-h-60 overflow-y-auto">
                        {managerOptions.map((option) => (
                            <div
                                key={option.id}
                                className="px-3 py-2 hover:bg-gray-50 cursor-pointer text-sm text-gray-700"
                                onClick={() => {
                                    setFormData((prev) => ({
                                        ...prev,
                                        manager: option.id,
                                    }));
                                    setOpen(false);
                                }}
                            >
                                {option.label}
                            </div>
                        ))}
                    </div>
                )}

                {errors.manager && (
                    <p className="text-red-500 text-sm mt-1">{errors.manager}</p>
                )}
            </div>
        );
    };



    const handleGetAllUsers = async () => {
        const res = await dispatch(getCurrentUsers());
        if (getCurrentUsers.fulfilled.match(res)) {
            // res.payload contains your users array
            setUsers(res.payload);   // 🔹 store in local state
        } else {
            console.error("Failed to fetch users", res.error);
        }
    };

    const handleGetRoles = async () => {
        const res = await dispatch(getRoles());
        if (getRoles.fulfilled.match(res)) {
            setRoles(res.payload)
        } else {
            console.error("Failed to fetch users", res.error);
        }
    }

    const handleGetDepartment = async () => {
        const res = await dispatch(getDepartment());
        if (getDepartment.fulfilled.match(res)) {
            // setRoles(res.payload)
            console.log(res.payload);
        } else {
            console.error("Failed to fetch users", res.error);
        }
    }

    useEffect(() => {
        handleGetAllUsers();
        handleGetRoles();
        handleGetDepartment();
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setMenuOpen(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <div className="flex">
            <Sidebar />
            <div className="grow">
                <Navbar />
                <main className="flex-1 p-4 md:p-6 overflow-y-auto">
                    <div className="hidden md:flex gap-3 items-center mb-6">
                        <h1 className="text-3xl font-semibold">Admin</h1>
                    </div>

                    <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">

                        {/* User List */}
                        <div className="bg-white rounded-sm border border-gray-200 p-6 shadow-md">
                            <h2 className="text-xl font-semibold mb-5 text-gray-800">User List</h2>

                            {users.length === 0 ? (
                                <p className="text-gray-500 text-center py-6">🚀 No users added yet.</p>
                            ) : (
                                <div className="overflow-x-auto h-140">
                                    <table className="w-full text-sm text-left border-collapse">
                                        <thead className="bg-gray-50 sticky top-0 z-10">
                                            <tr>
                                                <th className="px-4 py-3 text-gray-600 font-medium">Username</th>
                                                <th className="px-4 py-3 text-gray-600 font-medium">Email</th>
                                                <th className="px-4 py-3 text-gray-600 font-medium">Role</th>
                                                <th className="px-4 py-3 text-gray-600 font-medium">Designation</th>
                                                <th className="px-4 py-3 text-gray-600 font-medium">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {users.map((user, idx) => (
                                                <tr
                                                    key={idx}
                                                    className="hover:bg-blue-50 transition-colors duration-200"
                                                >
                                                    <td className="px-4 py-3 font-medium text-gray-800">{user.username}</td>
                                                    <td className="px-4 py-3 text-gray-600">{user.email}</td>
                                                    <td className="px-4 py-3">
                                                        <span className="inline-block px-2 py-1 text-xs font-medium text-blue-700 bg-blue-100 rounded-full">
                                                            {user.role?.map((r) => r.name).join(", ")}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-600">{user.department?.map((d) => d.name).join(", ")}</td>
                                                    <td className="px-4 py-3 relative">
                                                        {/* 3 Dots Button */}
                                                        <button
                                                            className="p-1 hover:bg-gray-200 rounded cursor-pointer"
                                                            onClick={() => setMenuOpen(menuOpen === idx ? null : idx)}
                                                        >
                                                            <MoreVertical size={18} />
                                                        </button>

                                                        {/* Dropdown Menu */}
                                                        {menuOpen === idx && (
                                                            <div ref={menuRef} className="absolute right-4 top-10 bg-white border border-gray-200 shadow-lg rounded-lg w-32 z-100">
                                                                <button
                                                                    onClick={() => handleEdit(user)}
                                                                    className="flex items-center gap-2 px-4 py-2 w-full hover:bg-gray-100 text-left cursor-pointer"
                                                                >
                                                                    <Edit size={16} /> Edit
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDelete(user)}
                                                                    className="flex items-center gap-2 px-4 py-2 w-full hover:bg-gray-100 text-red-600 text-left cursor-pointer"
                                                                >
                                                                    <Trash2 size={16} /> Delete
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>


                        {/* Add User Form */}
                        <form
                            onSubmit={handleSubmit}
                            className="bg-white rounded border border-gray-200 px-8 py-6 shadow-sm"
                        >
                            <h2 className="text-xl font-semibold mb-4">Add User</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                {renderInput("email", "Email", "email", "Enter email")}
                                {renderInput("username", "Username", "text", "Enter username")}
                                {renderInput("firstName", "First Name", "text", "Enter first name")}
                                {renderInput("lastName", "Last Name", "text", "Enter last name")}
                                <ManagerDropdown />
                                <MultiSelect
                                    label="Role"
                                    field="role"
                                    options={roles}
                                    setOptions={setRoles}
                                />
                                {renderInput("password", "Password", "password", "Enter password")}
                                {renderInput(
                                    "passwordConfirm",
                                    "Confirm Password",
                                    "password",
                                    "Confirm password"
                                )}
                            </div>
                            <MultiSelect
                                label="Designation"
                                field="department"
                                options={departments}
                                setOptions={setDepartments}
                            />
                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition cursor-pointer mt-6"
                                >
                                    Save User
                                </button>
                            </div>
                        </form>

                    </section>
                </main>
            </div>
            <Toaster />
        </div>
    );
};

export default AdminManageUsers;
