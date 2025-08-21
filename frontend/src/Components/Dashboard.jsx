import React, { useState, useRef, useEffect } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import StatusChart from './Dashboard/StatusChart';
import { RxCounterClockwiseClock } from 'react-icons/rx';
import { Toaster } from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import { getDashData } from '../store/slice/dashboardSlice';
import { formatDistanceToNow } from 'date-fns';

const TestDashboard = () => {
  const [openMenuId, setOpenMenuId] = useState(null);
  const dropdownRef = useRef(null);
  const dispatch = useDispatch();
  const dashData = useSelector(state => state.dashboard.data);

  useEffect(() => {
    dispatch(getDashData());
  }, []);

  const toggleMenu = (index) => {
    setOpenMenuId((prev) => (prev === index ? null : index));
  };

  const handleSend = (type, task) => {
    switch (type) {
      case 'email':
        window.location.href = `mailto:gm@example.com?subject=Task Reminder&body=Reminder for task: ${task}`;
        break;
      case 'sms':
        alert(`SMS would be sent to +919876543210 for task: ${task}`);
        break;
      case 'whatsapp':
        window.open(`https://wa.me/919876543210?text=Reminder for task: ${task}`, '_blank');
        break;
      default:
        break;
    }
    setOpenMenuId(null);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenMenuId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <>
      <div className='flex'>
        <Sidebar />
        <div className='grow'>
          <Navbar />
          <main className="flex-1 p-4 md:p-6 overflow-y-auto">
            <div className="hidden md:flex justify-between items-center mb-6">
              <h1 className="text-3xl font-semibold">Dashboard</h1>
            </div>

            {/* Status and Recent Activity */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6 mb-8">
              <div className="bg-white p-4 rounded border border-gray-200">
                <h2 className="text-xl font-semibold">Status Overview</h2>
                <span className='md:px-15 px-0 flex justify-center'>
                  <StatusChart />
                </span>
              </div>

              <div className="bg-white p-4 rounded border border-gray-200">
                <h2 className="text-xl font-semibold">Recent Activity</h2>
                <div className='mt-5 px-2 py-3 max-h-[400px] overflow-y-auto'>
                  <ol className="relative border-s border-gray-200 w-full">
                    {dashData?.recent_activities?.length === 0 ? (
                      <li className="ms-6 text-gray-400 text-sm italic">No recent activity found.</li>
                    ) : (
                      dashData?.recent_activities?.map((activity, i) => (
                        <li key={i} className="mb-10 ms-6">
                          <span className="absolute flex items-center justify-center w-6 h-6 rounded-full -start-3 ring-4 ring-white bg-gray-100">
                            <RxCounterClockwiseClock className="text-indigo-500" />
                          </span>
                            <h3 className="mb-1 text-md font-semibold text-gray-900">
                              {activity.action}
                            </h3>
                          <span className='flex gap-2'>
                            <p className="text-sm text-gray-500">
                              By&nbsp;<strong> {activity.user_username}</strong>
                            </p>
                            <time className="block mb-1 text-sm text-gray-500">
                              {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                            </time>
                          </span>
                        </li>
                      ))
                    )}
                  </ol>
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>
      <Toaster />
    </>
  );
};

export default TestDashboard;


