// components/dashboard/GraficoBarras.tsx
"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  type ChartOptions,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface DatasetInput {
  label: string;
  data: number[];
  color?: string;
}

interface GraficoBarrasProps {
  titulo?: string;
  labels: string[];
  datasets: DatasetInput[];
  altura?: number;
}

const COLORS = ["#0F6E56", "#1D9E75", "#888780", "#E24B4A"];

export default function GraficoBarras({
  titulo,
  labels,
  datasets,
  altura = 260,
}: GraficoBarrasProps) {
  const data = {
    labels,
    datasets: datasets.map((ds, i) => ({
      label: ds.label,
      data: ds.data,
      backgroundColor: ds.color ?? COLORS[i % COLORS.length],
      borderRadius: 6,
      borderSkipped: false as const,
    })),
  };

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          font: { family: "Inter", size: 12 },
          color: "#555",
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
    scales: {
      x: {
        ticks: { font: { family: "Inter", size: 11 }, color: "#888" },
        grid: { display: false },
      },
      y: {
        ticks: { font: { family: "Inter", size: 11 }, color: "#888" },
        grid: { color: "#f0f0f0" },
        beginAtZero: true,
      },
    },
  };

  return (
    <div style={{ height: altura }}>
      <Bar data={data} options={options} />
    </div>
  );
}
