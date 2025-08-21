import React from 'react'

const DatatableLoader = () => {
    return (
        <div className="flex justify-center items-center py-4">
            <svg className="animate-spin h-5 w-5 text-blue-600" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span className="ml-2 text-blue-600 text-sm">Loading Tasks...</span>
        </div>
    )
}

export default DatatableLoader