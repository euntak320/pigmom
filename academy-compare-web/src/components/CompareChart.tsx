"use client";

import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import type { Academy } from "@/lib/types";
import styles from "./CompareChart.module.css";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
} as const;

function StatChart({
  title,
  labels,
  values,
  color,
}: {
  title: string;
  labels: string[];
  values: (number | null)[];
  color: string;
}) {
  return (
    <div className={styles.chartCard}>
      <h2 className={styles.chartTitle}>{title}</h2>
      <div className={styles.canvasWrap}>
        <Bar
          options={OPTIONS}
          data={{
            labels,
            datasets: [
              {
                label: title,
                data: values.map((v) => v ?? 0),
                backgroundColor: color,
                borderRadius: 6,
                maxBarThickness: 64,
              },
            ],
          }}
        />
      </div>
    </div>
  );
}

export default function CompareChart({ academies }: { academies: Academy[] }) {
  const labels = academies.map((a) => a.name);
  return (
    <div className={styles.grid}>
      <StatChart
        title="정원 (명)"
        labels={labels}
        values={academies.map((a) => a.capacity)}
        color="#17c3a3"
      />
      <StatChart
        title="강사 수 (명)"
        labels={labels}
        values={academies.map((a) => a.instructor_count)}
        color="#3b82f6"
      />
    </div>
  );
}
