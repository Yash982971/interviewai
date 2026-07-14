import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

export default function ScoreChart({ progressOverTime = [] }) {
  const data = {
    labels: progressOverTime.map((_, i) => `#${i + 1}`),
    datasets: [
      {
        label: "Interview Score",
        data: progressOverTime.map((p) => p.score),
        borderColor: "#818cf8",
        backgroundColor: "rgba(129,140,248,0.15)",
        fill: true,
        tension: 0.35,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" } },
      y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.05)" }, min: 0, max: 10 },
    },
  };

  if (progressOverTime.length === 0) {
    return <p className="text-slate-500 text-sm">No interviews completed yet.</p>;
  }

  return <Line data={data} options={options} />;
}
