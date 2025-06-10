  
    
import { PieChart } from "@mui/x-charts/PieChart";
import axios from "axios";
import { useEffect, useState } from "react";
import { Button, Typography } from "@mui/material";

export default function UtsavPieChart() {
  const [level, setLevel] = useState("vasati");
  const [nagar] = useState("DASARAHALLI");
  const [vasati, setVasati] = useState(null);
  const [upavasati, setUpavasati] = useState(null);
  const [data, setData] = useState([]);
  const [path, setPath] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (
        (level === "vasati" && !nagar) ||
        (level === "upavasati" && !vasati) ||
        (level === "utsav" && !upavasati)
      ) {
        setData([]);
        return;
      }

      setLoading(true);
      let query = "";

      if (level === "vasati") query = `level=vasati&nagar=${encodeURIComponent(nagar)}`;
      if (level === "upavasati") query = `level=upavasati&vasati=${encodeURIComponent(vasati)}`;
      if (level === "utsav") query = `level=utsav&upavasati=${encodeURIComponent(upavasati)}`;

      try {
        const res = await axios.get(`http://localhost:4000/api/drilldown?${query}`);
        const formatted = res.data.slice(0, 9).map((d, i) => ({
  id: i,
  value: d.value,
  label: d.label,
}));

        setData(formatted);
      } catch (err) {
        console.error("API error:", err);
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [level, vasati, upavasati, nagar]);


  const handleClick = (item) => {
  if (level === "vasati") {
    setVasati(item.label);
    setLevel("upavasati");
    setPath([item.label]);
  } else if (level === "upavasati") {
    setUpavasati(item.label);
    setLevel("utsav");
    setPath((prev) => [...prev, item.label]);
  } else if (level === "utsav") {
    // Append Utsav name and arpaks in this format: Name (Number)
    setPath((prev) => [...prev, `${item.label} (${item.value})`]);
  }
};

 


  const handleBack = () => {
    if (level === "utsav") {
      setLevel("upavasati");
      setUpavasati(null);
      setPath((prev) => prev.slice(0, -1));
    } else if (level === "upavasati") {
      setLevel("vasati");
      setVasati(null);
      setPath([]);
    }
  };
  


  const onItemClick = (event, pieItemIdentifier, item) => {
    console.log("Clicked slice:", item);
    handleClick(item);
  };

 return (
  <div style={{ textAlign: "center" }}>
    

    {/* ✅ Display the Nagar Name */}
    <Typography variant="subtitle1" color="textSecondary" gutterBottom>
      Nagar: <strong>{nagar}</strong>
    </Typography>

   
<Typography variant="subtitle1" color="textSecondary" gutterBottom>
  Path: {["VASATI", "UPAVASATI", "UTSAV"]
    .slice(0, path.length)
    .map((title, i) => `${title}: ${path[i]}`)
    .join(" → ")}
</Typography>





    {level !== "vasati" && (
      <Button onClick={handleBack} variant="outlined" style={{ marginBottom: "1rem" }}>
        ← Back
      </Button>
    )}

    {loading ? (
      <Typography>Loading...</Typography>
    ) : data.length > 0 ? (
      <PieChart
        series={[{ data, innerRadius: 40 }]}
        width={600}
        height={400}
        onItemClick={onItemClick}
        
      />
    ) : (
      <Typography>No data available</Typography>
    )}
  </div>
);
}
