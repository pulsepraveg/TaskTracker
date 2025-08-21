import React from 'react'

const TaskRequests = () => {
  return (
    <div>TaskRequests</div>
  )
}

export default TaskRequests




// import Sidebar from './Sidebar';
// import Navbar from './Navbar';
// import DataTable from "react-data-table-component";
// import { useState, useMemo } from "react";
// import { IoEyeOutline } from 'react-icons/io5';
// import { HiOutlinePencilSquare, HiOutlineTrash } from 'react-icons/hi2';
// import { Link } from 'react-router-dom';

// const TaskRequests = () => {

//     // Sample data
//     const data = [
//         { sr: 1, title: "Ticket amount issue Ticket amount issue Ticket amount issue Ticket amount issue ", dueDate: "2025-06-16", status: "Active", category: "Visitor", assignedTO: "User Name", accept: <button className='text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-small rounded-lg  px-5 py-1.5 me-2 my-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800'>Accept</button>, resolve: <button className='text-white bg-red-700 hover:bg-red-800 focus:ring-4 focus:ring-blue-300 font-small rounded-lg  px-5 py-1.5 me-2 my-2 focus:outline-none dark:focus:ring-blue-800'>Resolve</button> },
//         { sr: 2, title: "Ticket amount issue ", dueDate: "2025-06-16", status: "Resolved", category: "Daily task", assignedTO: "G.M.", assignedTO: "User Name", accept: <button className='text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-small rounded-lg  px-5 py-1.5 me-2 my-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800'>Accept</button>, resolve: <button className='text-white bg-red-700 hover:bg-red-800 focus:ring-4 focus:ring-blue-300 font-small rounded-lg  px-5 py-1.5 me-2 my-2 focus:outline-none dark:focus:ring-blue-800'>Resolve</button> },
//         { sr: 3, title: "Ticket amount issue ", dueDate: "2025-06-16", status: "Pending", category: "Visitor", assignedTO: "G.M.", assignedTO: "User Name", accept: <button className='text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-small rounded-lg  px-5 py-1.5 me-2 my-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800'>Accept</button>, resolve: <button className='text-white bg-red-700 hover:bg-red-800 focus:ring-4 focus:ring-blue-300 font-small rounded-lg  px-5 py-1.5 me-2 my-2 focus:outline-none dark:focus:ring-blue-800'>Resolve</button> },
//         { sr: 4, title: "Ticket amount issue ", dueDate: "2025-06-16", status: "Active", category: "Daily task", assignedTO: "G.M.", assignedTO: "User Name", accept: <button className='text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-small rounded-lg  px-5 py-1.5 me-2 my-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800'>Accept</button>, resolve: <button className='text-white bg-red-700 hover:bg-red-800 focus:ring-4 focus:ring-blue-300 font-small rounded-lg  px-5 py-1.5 me-2 my-2 focus:outline-none dark:focus:ring-blue-800'>Resolve</button> },
//         // Add more rows as needed
//     ];

//     // Define columns
//     const columns = [
//         {
//             name: "Sr",
//             selector: (row) => row.sr,
//             width: "50px",
//             wrap: true,
//         },
//         {
//             name: "Title",
//             selector: (row) => row.title,
//             width: "350px",
//             wrap: true,
//         },
//         {
//             name: "Due Date",
//             selector: (row) => row.dueDate,
//             width: "130px",
//             wrap: true,
//         },
//         {
//             name: "Status",
//             selector: (row) => row.status,
//             wrap: true,
//             width: "100px",
//         },
//         {
//             name: "Category",
//             selector: (row) => row.category,
//             wrap: true,
//             width: "100px",

//         },
//         {
//             name: "Requested from",
//             selector: (row) => row.assignedTO,
//             wrap: true,
//             width: "150px",
//         },
//         {
//             selector: (row) => row.accept,
//             width: "120px",
//         },
//         {
//             selector: (row) => row.resolve,
//             width: "130px",
//         },
//     ];

//     return (

//         <div className='flex'>
//             <Sidebar />
//             <div className='grow'>
//                 <Navbar />
//                 <main className="flex-1 p-4 md:p-6 overflow-y-auto">
//                     {/* Desktop Header */}
//                     <div className="hidden md:flex justify-between items-center mb-6">
//                         <h1 className="text-3xl font-semibold">Request Approval</h1>
//                     </div>
//                     <section className="grid grid-cols-1 gap-10 mb-8">

//                         <div className="bg-white p-4 rounded border-1 border-gray-200">


//                             <div style={{ padding: "20px" }}>

//                                 {/* DataTable */}
//                                 <DataTable
//                                     columns={columns}
//                                     data={data}
//                                     pagination
//                                     highlightOnHover
//                                     customStyles={{
//                                         rows: {
//                                             style: {
//                                                 fontSize: '16px',
//                                             },
//                                         },
//                                         headCells: {
//                                             style: {
//                                                 fontSize: '16px',
//                                             },
//                                         },
//                                         cells: {
//                                             style: {
//                                                 fontSize: '16px',
//                                             },
//                                         },
//                                     }}
//                                 />
//                             </div>
//                         </div>
//                     </section>
//                 </main>
//             </div>
//         </div>
//     );
// }

// export default TaskRequests