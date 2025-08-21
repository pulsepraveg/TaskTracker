import React, { useEffect, useState } from 'react'
import Dashboard from './Components/Dashboard'
import { Route, Routes } from 'react-router-dom'
import TaskView from './Components/TaskView'
import TaskAdd from './Components/TaskAdd'
import TaskList from './Components/TaskList'
import TaskRequests from './Components/TaskRequests'
import Login from './Components/Login'
import ProtectedRoute from './Components/ProtectedRoute'
import Hierarchy from './Components/Hierarchy'
import ProjectView from './Components/ProjectView'
import Workspace from './Components/ResComponents/Workspace'
import MeetingList from './Components/MeetingList'
import AdminManageUsers from './Components/AdminManageUsers'
import AdminManage from './Components/AdminManage'

const App = () => {

  return (
    <>
      <Routes>
        <Route path='/' element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route path='/dashboard' element={<Dashboard />} />
          <Route path='/list' element={<TaskList />} />
          <Route path='/add' element={<TaskAdd />} />
          
          {/* Add modules */}
          {/* <Route path='/task/add' element={<TaskAdd />} />
          <Route path='/project/add' element={<TaskAdd />} />
          <Route path='/budget-item/add' element={<TaskAdd />} />
          <Route path='/operation/add' element={<TaskAdd />} />
          <Route path="/meeting/add" element={<TaskAdd />} /> */}

          <Route path='/view/:id' element={<TaskView />} />
          <Route path='/edit/:id' element={<TaskAdd Type="Edit" />} />

          {/* project */}
          <Route path='/project/view' element={<ProjectView />} />
          <Route path='/meeting/list' element={<MeetingList />} />
          <Route path='/user/add' element={<AdminManageUsers />} />
          <Route path='/field/add' element={<AdminManage />} />
          <Route path='/workspace' element={<Workspace />} />
        </Route>
      </Routes>

    </>
  )
}

export default App