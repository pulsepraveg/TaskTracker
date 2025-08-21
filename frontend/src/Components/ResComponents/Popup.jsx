import React, { useEffect, useState } from "react";

const Popup = ({ show, onClose, duration = 1500, Message }) => {
    useEffect(() => {
        if (show) {
            const timer = setTimeout(() => {
                onClose(); // Hide after duration
            }, duration);
            return () => clearTimeout(timer);
        }
    }, [show, duration, onClose]);

    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full text-center">
                {/* ✅ Animated checkmark SVG */}
                <div className="flex justify-center mb-4">
                    <svg
                        className="w-20 h-20 text-green-500"
                        viewBox="0 0 52 52"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <circle
                            className="stroke-current text-green-200"
                            cx="26"
                            cy="26"
                            r="25"
                            fill="none"
                            strokeWidth="2"
                        />
                        <path
                            className="checkmark stroke-current text-green-500"
                            fill="none"
                            strokeWidth="4"
                            d="M14 27l7 7 16-16"
                        />
                    </svg>
                </div>
                <h2 className="text-xl font-semibold">{Message}</h2>
            </div>

            {/* ✅ Inline animation styles */}
            <style>{`
        .checkmark {
          stroke-dasharray: 48;
          stroke-dashoffset: 48;
          animation: draw-check 0.6s ease forwards;
        }

        @keyframes draw-check {
          to {
            stroke-dashoffset: 0;
          }
        }
      `}</style>
        </div>
    );
};

export default Popup;