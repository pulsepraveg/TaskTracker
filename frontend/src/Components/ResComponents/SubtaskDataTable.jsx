import { useNavigate } from "react-router-dom";

export const SubtaskDataTable = ({ subtasks }) => {
  const navigate = useNavigate();

  const subtaskColumns = useMemo(() => [
    {
      name: "ID",
      selector: (row) => row.id,
      width: "80px",
    },
    {
      name: "Title",
      selector: (row) => row.title,
      wrap: true,
      cell: (row) => (
        <Link to={`/view/${row.id}`} className="text-blue-600 hover:underline">
          {row.title}
        </Link>
      ),
    },
    {
      name: "Assigned To",
      selector: (row) =>
        row.assigned_to?.map((user) => user.full_name).join(", ") || "—",
    },
    {
      name: "Due Date",
      selector: (row) => row.due_date,
      cell: (row) => {
        const isOverdue =
          row.due_date && new Date(row.due_date) < new Date() && row.status !== "completed";
        return (
          <span className={isOverdue ? "text-red-500 font-medium" : ""}>
            {row.due_date ? formatDate(row.due_date) : "—"}
          </span>
        );
      },
    },
    {
      name: "Priority",
      selector: (row) => row.priority_detail?.title,
      cell: (row) => {
        const color = row.priority_detail?.color || "#666";
        return (
          <span className="px-2 py-1 text-xs rounded text-white" style={{ backgroundColor: color }}>
            {row.priority_detail?.title}
          </span>
        );
      },
    },
    {
      name: "Status",
      selector: (row) => row.status,
      cell: (row) => {
        const bgColor = statusColorMap[row.status] || "bg-gray-400";
        return (
          <span className={`inline-block px-2 py-1 text-xs text-white rounded ${bgColor}`}>
            {row.status}
          </span>
        );
      },
    },
    {
      name: "Actions",
      cell: (row) => (
        <div className="flex gap-2 items-center text-lg">
          <Link to={`/view/${row.id}`}>
            <IoEyeOutline className="text-blue-600 hover:text-blue-800" />
          </Link>
          {/* Optional Edit/Delete */}
          <HiOutlinePencilSquare className="text-yellow-600 hover:text-yellow-800 cursor-pointer" />
          <HiOutlineTrash className="text-red-600 hover:text-red-800 cursor-pointer" />
        </div>
      ),
    },
  ], []);

  return (
    <div className="p-2">
      <DataTable
        columns={subtaskColumns}
        data={subtasks || []}
        dense
        noHeader
        pagination={false}
        highlightOnHover
        className="shadow-sm border border-gray-200 rounded-lg"
      />
    </div>
  );
};
