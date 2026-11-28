// components/dashboard/GraficoDona.tsx
"use client";

import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  type ChartOptions,
} from "chart.js";
import { Doughnut } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

interface GraficoDonaProps {
  titulo?: string;
  labels: string[];
  data: number[];
  colors?: string[];
  altura?: number;
}

const DEFAULT_COLORS = [
  "#0F6E56",
  "#1D9E75",
  "#888780",
  "#E24B4A",
  "#F59E0B",
  "#3B82F6",
  "#8B5CF6",
];

export default function GraficoDona({
  titulo,
  labels,
  data,
  colors,
  altura = 260,
}: GraficoDonaProps) {
  const chartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: colors ?? DEFAULT_COLORS.slice(0, data.length),
        borderWidth: 2,
        borderColor: "#fff",
        hoverOffset: 6,
      },
    ],
  };

  const options: ChartOptions<"doughnut"> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "65%",
    plugins: {
      legend: {
        position: "right",
        labels: {
          font: { family: "Inter", size: 12 },
          color: "#555",
          padding: 16,
          usePointStyle: true,
          pointStyleWidth: 10,
        },
      },
      title: titulo
        ? {
            display: true,
            text: titulo,
            font: { family: "Inter", size: 14 },
            color: "#333",
          }
        : { display: false },
      tooltip: {
        bodyFont: { family: "Inter" },
        titleFont: { family: "Inter" },
      },
    },
  };

  return (
    <div style={{ height: altura }}>
      <Doughnut data={chartData} options={options} />
    </div>
  );
}
