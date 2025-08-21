import React from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, SubTitle } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { useSelector } from 'react-redux';

ChartJS.register(ArcElement, Tooltip, Legend, SubTitle);

const StatusChart = () => {
  const dashData = useSelector(state => state.dashboard.data);

  const active = dashData.task_status_summary?.Active || 0;
  const completed = dashData.task_status_summary?.Resolved || 0;
  const pending = dashData.task_status_summary?.Pending || 0;

  const totalTasks = active + completed + pending;

  if (totalTasks === 0) {
    return (
      <div className="bg-white rounded-xl h-100 w-100 flex items-center justify-center pl-7">
        <p className="text-gray-500 text-lg">There are currently no tasks to show</p>
      </div>
    );
  }

  const chartData = {
    labels: ['Active Tasks', 'Resolved Tasks', 'Pending Tasks'],
    datasets: [
      {
        label: 'Task Overview',
        data: [active, completed, pending],
        backgroundColor: ['#8b5cf6', '#84cc16', '#B04C4C'],
        borderWidth: 1,
      }
    ]
  };

  return (
    <div className="bg-white w-100 h-100">
      <Doughnut
        data={chartData}
        options={{
          plugins: {
            tooltip: {
              callbacks: {
                label: function (context) {
                  const label = context.label || '';
                  const value = context.raw || 0;
                  return `${label}: ${value} tasks`;
                }
              }
            },
            legend: {
              position: 'right',
              labels: {
                boxWidth: 20,
                padding: 20,
              }
            },
            subtitle: {
              display: true,
              position: 'bottom',
              text: `Total Tasks: ${totalTasks}`,
              font: {
                size: 16
              }
            },
          }
        }}
      />
    </div>
  );
};

export default StatusChart;
