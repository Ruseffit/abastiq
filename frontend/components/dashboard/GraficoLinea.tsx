// components/dashboard/GraficoLinea.tsx
"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  type ChartOptions,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

interface DatasetInput {
  label: string;
  data: number[];
  color?: string;
  fill?: boolean;
  dashed?: boolean;
}

interface GraficoLineaProps {
  titulo?: string;
  labels: string[];
  datasets: DatasetInput[];
  altura?: number;
}

const COLORS = ["#0F6E56", "#1D9E75", "#888780", "#E24B4A"];

export default function GraficoLinea({
  titulo,
  labels,
  datasets,
  altura = 260,
}: GraficoLineaProps) {
  const data = {
    labels,
    datasets: datasets.map((ds, i) => {
      const color = ds.color ?? COLORS[i % COLORS.length];
      return {
        label: ds.label,
        data: ds.data,
        borderColor: color,
        backgroundColor: ds.fill ? `${color}22` : "transparent",
        fill: ds.fill ?? false,
        tension: 0.4,
        pointRadius: 3,
        pointBackgroundColor: color,
        // borderDash correcto en chart.js v4: va en la raíz del dataset
        borderDash: ds.dashed ? ([6, 4] as number[]) : ([] as number[]),
      };
    }),
  };

  const options: ChartOptions<"line"> = {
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
      <Line data={data} options={options} />
    </div>
  );
}
