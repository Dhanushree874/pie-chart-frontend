
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Typography } from "@mui/material";
import { useEffect, useState } from "react";
import axios from "axios";

// Unique colors (max 9)
const COLORS = ["blue", "green", "yellow", "orange", "purple", "violet", "skyblue", "lightgreen", "lime"];


export default function UtsavPieChart() {
  const [level, setLevel] = useState("vasati");
  const [nagar] = useState("DASARAHALLI");
  const [vasati, setVasati] = useState(null);
  const [upavasati, setUpavasati] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      let query = "";
      if (level === "vasati" && nagar)
        query = `level=vasati&nagar=${encodeURIComponent(nagar)}`;
      if (level === "upavasati" && vasati)
        query = `level=upavasati&vasati=${encodeURIComponent(vasati)}`;
      if (level === "utsav" && upavasati)
        query = `level=utsav&upavasati=${encodeURIComponent(upavasati)}`;

      if (!query) return setData([]);

      setLoading(true);
      try {
        const res = await axios.get(
          `http://localhost:4000/api/drilldown?${query}`
        );
        const formatted = res.data.slice(0, 9).map((d, i) => ({
          name: d.label,
          value: d.value,
          color: COLORS[i % COLORS.length],
        }));
        setData(formatted);
      } catch (err) {
        console.error("Error fetching data", err);
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [level, nagar, vasati, upavasati]);

  const handleClick = (entry) => {
    const label = entry.name;
    if (level === "vasati") {
      setVasati(label);
      setLevel("upavasati");
    } else if (level === "upavasati") {
      setUpavasati(label);
      setLevel("utsav");
    }
  };

  const handleBack = () => {
    if (level === "utsav") {
      setLevel("upavasati");
      setUpavasati(null);
    } else if (level === "upavasati") {
      setLevel("vasati");
      setVasati(null);
    }
  };

  // Custom label renderer
  const renderCustomizedLabel = ({
    cx,
    cy,
    midAngle,
    outerRadius,
    name,
    value,
  }) => {
    const RADIAN = Math.PI / 180;
    const radius = outerRadius + 20; // position label outside
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="black"
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
        fontSize={14}
        fontWeight="500"
      >
        {`${name} (${value})`}
      </text>
    );
  };

  return (
    <div style={{ textAlign: "center", marginTop: 20 }}>
      <Typography variant="h6" gutterBottom>
        Nagar: <strong>{nagar}</strong>
      </Typography>

      <Typography variant="subtitle1" gutterBottom>
        Path:{" "}
        {`VASATI: ${vasati || "-"} → UPAVASATI: ${
          upavasati || "-"
        } → UTSAV`}
      </Typography>

      {level !== "vasati" && (
        <button
          onClick={handleBack}
          style={{
            marginBottom: 16,
            padding: "4px 10px",
            cursor: "pointer",
            borderRadius: "6px",
            border: "1px solid #ccc",
            backgroundColor: "#f0f0f0",
          }}
        >
          ← Back
        </button>
      )}

      {loading ? (
        <Typography>Loading data...</Typography>
      ) : data.length === 0 ? (
        <Typography>No data available</Typography>
      ) : (
        <ResponsiveContainer width="100%" height={400}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              cx="50%"
              cy="50%"
              outerRadius={140}
              labelLine
              label={renderCustomizedLabel}
              onClick={handleClick}
            >
              {data.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [`${value}`, `${name}`]}
              contentStyle={{
                backgroundColor: "#ffffff",
                borderRadius: "8px",
                fontSize: "12px",
                border: "1px solid #ccc",
              }}
            />
            <Legend
              layout="vertical"
              align="right"
              verticalAlign="middle"
              formatter={(value) => (
                <span style={{ color: "#000" }}>{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
