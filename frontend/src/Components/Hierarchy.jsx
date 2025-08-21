import React from 'react'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import { Tree, TreeNode } from 'react-organizational-chart';

const Hierarchy = () => {
  return (
    <>
      <div className='flex'>
        <Sidebar />
        <div className='grow'>
          <Navbar />
          <main className="flex-1 p-4 md:p-6 overflow-y-auto">

            {/* Desktop Header */}
            <div className="hidden md:flex justify-between items-center mb-6">
              <h1 className="text-3xl font-semibold">Organisation Hierarchy</h1>
            </div>

            <section className="mb-8">
              <div className="bg-white p-4 rounded border-1 border-gray-200">
                
                <span>
                  <div className="flex justify-center items-start overflow-x-auto pt-10 mb-20">
                    <Tree
                      lineWidth={"2px"}
                      lineColor={"#4B5563"} // Tailwind gray-700
                      lineBorderRadius={"8px"}
                      label={
                        <div className="bg-blue-800 text-white px-6 py-4 rounded-2xl shadow-lg text-xl font-bold min-w-[200px] text-center animate-outline-pulse">
                          CEO <br />
                          <span className="text-sm font-normal">Rohit Sharma</span>
                        </div>
                      }
                    >
                      {/* CTO */}
                      <TreeNode
                        label={
                          <div className="bg-indigo-700 text-white px-5 py-3 rounded-xl shadow text-lg font-semibold min-w-[180px] text-center">
                            CTO
                            <br />
                            <span className="text-sm font-light">Tech Head</span>
                          </div>
                        }
                      >
                        <TreeNode
                          label={
                            <div className="bg-purple-600 text-white px-4 py-2 rounded-lg shadow text-base font-medium min-w-[160px] text-center">
                              Dev Team Lead
                            </div>
                          }
                        />
                        <TreeNode
                          label={
                            <div className="bg-purple-600 text-white px-4 py-2 rounded-lg shadow text-base font-medium min-w-[160px] text-center">
                              QA Lead
                            </div>
                          }
                        />
                      </TreeNode>

                      {/* CFO */}
                      <TreeNode
                        label={
                          <div className="bg-green-700 text-white px-5 py-3 rounded-xl shadow text-lg font-semibold min-w-[180px] text-center">
                            CFO
                            <br />
                            <span className="text-sm font-light">Finance Head</span>
                          </div>
                        }
                      >
                        <TreeNode
                          label={
                            <div className="bg-green-500 text-white px-4 py-2 rounded-lg shadow text-base font-medium min-w-[160px] text-center">
                              Accounts
                            </div>
                          }
                        />
                        <TreeNode
                          label={
                            <div className="bg-green-500 text-white px-4 py-2 rounded-lg shadow text-base font-medium min-w-[160px] text-center">
                              Compliance
                            </div>
                          }
                        />
                      </TreeNode>

                      {/* COO */}
                      <TreeNode
                        label={
                          <div className="bg-yellow-600 text-white px-5 py-3 rounded-xl shadow text-lg font-semibold min-w-[180px] text-center">
                            COO
                            <br />
                            <span className="text-sm font-light">Operations Head</span>
                          </div>
                        }
                      >
                        <TreeNode
                          label={
                            <div className="bg-yellow-400 text-black px-4 py-2 rounded-lg shadow text-base font-medium min-w-[160px] text-center">
                              HR
                            </div>
                          }
                        />
                        <TreeNode
                          label={
                            <div className="bg-yellow-400 text-black px-4 py-2 rounded-lg shadow text-base font-medium min-w-[160px] text-center">
                              Admin
                            </div>
                          }
                        />
                      </TreeNode>
                    </Tree>
                  </div>
                </span>
              </div>
            </section>

          </main>
        </div>
      </div>
    </>
  )
}

export default Hierarchy