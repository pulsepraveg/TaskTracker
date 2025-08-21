import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllProjects } from "../store/slice/projectSlice";
import DataTable from "react-data-table-component";
import { format } from "date-fns";

const ProjectList = () => {
  const dispatch = useDispatch();
  const { projects } = useSelector((state) => state.projects);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [createdByFilter, setCreatedByFilter] = useState("");
  const [dateRange, setDateRange] = useState({ from: "", to: "" });


  useEffect(() => {
    dispatch(getAllProjects());
  }, [dispatch]);

  // 🔹 Filtered projects
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());

      const matchesDepartment =
        !departmentFilter || p.department?.includes(departmentFilter);

      const matchesCreatedBy =
        !createdByFilter || p.created_by?.username === createdByFilter;

      const matchesDate =
        (!dateRange.from ||
          new Date(p.created_at) >= new Date(dateRange.from)) &&
        (!dateRange.to || new Date(p.created_at) <= new Date(dateRange.to));

      return matchesSearch && matchesDepartment && matchesCreatedBy && matchesDate;
    });
  }, [projects, search, departmentFilter, createdByFilter, dateRange]);

  const columns = [
    { name: "ID", selector: (row) => row.id, sortable: true, width: "80px" },
    { name: "Project Name", selector: (row) => row.name, sortable: true },
    {
      name: "Description",
      selector: (row) => row.description || "—",
      wrap: true,
    },
    {
      name: "Created By",
      selector: (row) => row.created_by?.username || "—",
    },
    {
      name: "Departments",
      selector: (row) => row.department?.join(", ") || "—",
      wrap: true,
    },
    {
      name: "Milestones",
      selector: (row) => row.milestones?.length || 0,
      sortable: true,
    },
    {
      name: "Created At",
      selector: (row) =>
        row.created_at ? format(new Date(row.created_at), "dd MMM yyyy") : "—",
      sortable: true,
    },
  ];

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Project List</h2>

      {/* 🔹 Filters */}
      <div className="flex gap-4 mb-4 flex-wrap">
        <input
          type="text"
          placeholder="Search by name"
          className="border p-2 rounded"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="border p-2 rounded"
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
        >
          <option value="">All Departments</option>
          {[...new Set(projects.flatMap((p) => p.department || []))].map(
            (dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            )
          )}
        </select>

        <select
          className="border p-2 rounded"
          value={createdByFilter}
          onChange={(e) => setCreatedByFilter(e.target.value)}
        >
          <option value="">All Users</option>
          {[...new Set(projects.map((p) => p.created_by?.username))].map(
            (user) =>
              user && (
                <option key={user} value={user}>
                  {user}
                </option>
              )
          )}
        </select>

        <input
          type="date"
          className="border p-2 rounded"
          value={dateRange.from}
          onChange={(e) =>
            setDateRange((prev) => ({ ...prev, from: e.target.value }))
          }
        />
        <input
          type="date"
          className="border p-2 rounded"
          value={dateRange.to}
          onChange={(e) =>
            setDateRange((prev) => ({ ...prev, to: e.target.value }))
          }
        />
      </div>

      {/* 🔹 DataTable */}
      <DataTable
        columns={columns}
        data={filteredProjects}
        pagination
        highlightOnHover
        striped
      />
    </div>
  );
};

export default ProjectList;
