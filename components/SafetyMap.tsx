import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { Incident } from '../types';

interface SafetyMapProps {
  incidents: Incident[];
  totalDeaths: number;
}

const SafetyMap: React.FC<SafetyMapProps> = ({ incidents, totalDeaths }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [rotation, setRotation] = useState(0);

  // Memoize the sphere projection to prevent re-calculation on every render
  const projection = useMemo(() => {
    return d3.geoOrthographic()
      .scale(250)
      .center([0, 0])
      .translate([300, 300]) // Half of width/height 600
      .clipAngle(90);
  }, []);

  const pathGenerator = useMemo(() => {
    return d3.geoPath().projection(projection);
  }, [projection]);

  // Auto-rotate the globe
  useEffect(() => {
    const timer = d3.timer((elapsed) => {
      setRotation(elapsed * 0.01);
    });
    return () => timer.stop();
  }, []);

  // Update projection rotation
  useEffect(() => {
    projection.rotate([rotation, -15]);
  }, [rotation, projection]);

  // Render D3 elements
  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    
    // Clear previous renders (simplified approach for React + D3 hybrid)
    svg.selectAll("*").remove();

    // 1. Globe Water/Background
    svg.append("circle")
      .attr("cx", 300)
      .attr("cy", 300)
      .attr("r", projection.scale())
      .style("fill", "#1e293b")
      .style("stroke", "#475569")
      .style("stroke-width", "2px");

    // 2. Graticules (Grid lines)
    const graticule = d3.geoGraticule();
    svg.append("path")
      .datum(graticule())
      .attr("d", pathGenerator)
      .style("fill", "none")
      .style("stroke", "#334155")
      .style("stroke-width", "0.5px")
      .style("opacity", 0.5);

    // 3. Land Masses (Simulated for this demo without loading heavy external GeoJSON)
    // In a real app, we would fetch World GeoJSON. 
    // Here, we draw a few simple polygons or just rely on the graticule/incidents for aesthetics
    // to ensure the code runs offline/without external assets failing.
    // However, to make it look good, let's render points.
    
    // 4. Render Incidents (The "Real-time" pings)
    incidents.forEach((incident) => {
      const coords: [number, number] = [incident.lng, incident.lat];
      
      // Only render if visible (on the front side of the globe)
      // d3.geoOrthographic clipAngle(90) handles the path clipping, but for circles we check manually or use path
      const center = projection.invert?.([300, 300]);
      if (center) {
        const d = d3.geoDistance(coords, center);
        if (d > Math.PI / 2) return; // Back of globe
      }

      const [x, y] = projection(coords) || [0, 0];

      // Pulse effect circle
      svg.append("circle")
        .attr("cx", x)
        .attr("cy", y)
        .attr("r", 2)
        .style("fill", "#ef4444")
        .style("opacity", 1)
        .transition()
        .duration(1000)
        .attr("r", 15)
        .style("opacity", 0)
        .remove();

      // Static dot
      svg.append("circle")
        .attr("cx", x)
        .attr("cy", y)
        .attr("r", 3)
        .style("fill", "#f87171")
        .style("stroke", "#fff")
        .style("stroke-width", 1);
    });

  }, [rotation, incidents, pathGenerator, projection]);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-slate-900 rounded-xl overflow-hidden border border-slate-800 shadow-2xl">
      <div className="absolute top-4 left-4 z-10 bg-slate-900/80 backdrop-blur-md p-4 rounded-lg border border-red-900/50">
        <h2 className="text-red-500 text-xs font-bold uppercase tracking-widest mb-1">Live Global Fatality Est.</h2>
        <div className="text-4xl font-mono font-bold text-white flex items-center gap-2">
          {totalDeaths.toLocaleString()}
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
          </span>
        </div>
        <p className="text-slate-400 text-xs mt-2">Based on WHO global annual avg (~1.19m/yr)</p>
      </div>

      <svg 
        ref={svgRef} 
        width={600} 
        height={600} 
        viewBox="0 0 600 600"
        className="max-w-full max-h-full"
      />
      
      <div className="absolute bottom-4 right-4 text-xs text-slate-500">
        D3.js Orthographic Projection
      </div>
    </div>
  );
};

export default SafetyMap;