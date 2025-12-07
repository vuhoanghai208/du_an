import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { GraphData, MindNode, MindLink } from '../types';
import { Plus, Trash2, ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';

interface MindMapProps {
  initialData?: GraphData;
}

const MindMap: React.FC<MindMapProps> = ({ initialData }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [data, setData] = useState<GraphData>(initialData || {
    nodes: [{ id: "Safety", label: "Traffic Safety", group: 1 }],
    links: []
  });
  
  const [newNodeLabel, setNewNodeLabel] = useState("");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Force simulation logic
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear canvas

    const g = svg.append("g"); // Group for zoom

    // Zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });

    svg.call(zoom);

    // Simulation setup
    const simulation = d3.forceSimulation(data.nodes as d3.SimulationNodeDatum[])
      .force("link", d3.forceLink(data.links).id((d: any) => d.id).distance(100))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collide", d3.forceCollide().radius(40));

    // Links
    const link = g.append("g")
      .selectAll("line")
      .data(data.links)
      .enter().append("line")
      .attr("stroke", "#94a3b8")
      .attr("stroke-width", 2);

    // Nodes
    const node = g.append("g")
      .selectAll("g")
      .data(data.nodes)
      .enter().append("g")
      .call(d3.drag<any, any>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended)
      )
      .on("click", (event, d) => {
        event.stopPropagation();
        setSelectedNodeId(d.id);
      });

    // Node circles
    node.append("circle")
      .attr("r", 30)
      .attr("fill", (d) => d.id === selectedNodeId ? "#3b82f6" : (d.group === 1 ? "#ef4444" : "#1e293b"))
      .attr("stroke", "#fff")
      .attr("stroke-width", 2)
      .style("cursor", "pointer")
      .style("transition", "fill 0.3s");

    // Node Labels
    node.append("text")
      .text((d) => d.label)
      .attr("dy", 45)
      .attr("text-anchor", "middle")
      .attr("fill", "#e2e8f0")
      .style("font-size", "12px")
      .style("font-weight", "bold")
      .style("pointer-events", "none")
      .style("text-shadow", "0px 1px 3px rgba(0,0,0,0.8)");

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    return () => {
      simulation.stop();
    };
  }, [data, selectedNodeId]); // Re-run when data or selection changes

  const handleAddNode = useCallback(() => {
    if (!newNodeLabel.trim()) return;
    
    // Default to adding to root if nothing selected, or the selected node
    const sourceId = selectedNodeId || data.nodes[0].id;
    const newId = `${Date.now()}`;
    
    const newNode: MindNode = {
      id: newId,
      label: newNodeLabel,
      group: 2
    };

    const newLink: MindLink = {
      source: sourceId,
      target: newId
    };

    setData(prev => ({
      nodes: [...prev.nodes, newNode],
      links: [...prev.links, newLink]
    }));
    
    setNewNodeLabel("");
  }, [newNodeLabel, selectedNodeId, data.nodes]);

  const handleDeleteNode = useCallback(() => {
    if (!selectedNodeId) return;
    if (selectedNodeId === data.nodes[0].id) {
        alert("Cannot delete the root node.");
        return;
    }

    setData(prev => ({
      nodes: prev.nodes.filter(n => n.id !== selectedNodeId),
      links: prev.links.filter(l => l.source !== selectedNodeId && l.target !== selectedNodeId)
    }));
    setSelectedNodeId(null);
  }, [selectedNodeId, data.nodes]);

  return (
    <div className="flex flex-col h-full bg-slate-900 rounded-xl border border-slate-800 shadow-xl overflow-hidden">
      {/* Controls Header */}
      <div className="p-4 bg-slate-800 border-b border-slate-700 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-300">
                {selectedNodeId 
                  ? `Selected: ${data.nodes.find(n => n.id === selectedNodeId)?.label}` 
                  : "Select a node to add child"}
            </span>
        </div>
        
        <div className="flex gap-2">
            <input 
              type="text" 
              value={newNodeLabel}
              onChange={(e) => setNewNodeLabel(e.target.value)}
              placeholder="New Idea..."
              className="bg-slate-700 border border-slate-600 rounded px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
              onKeyDown={(e) => e.key === 'Enter' && handleAddNode()}
            />
            <button 
                onClick={handleAddNode}
                className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors"
            >
                <Plus size={16} /> Add
            </button>
             {selectedNodeId && (
                <button 
                    onClick={handleDeleteNode}
                    className="bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded text-sm flex items-center gap-1 transition-colors"
                >
                    <Trash2 size={16} /> Delete
                </button>
            )}
        </div>
      </div>

      {/* D3 Canvas */}
      <div ref={containerRef} className="flex-1 relative cursor-move">
        <svg 
            ref={svgRef} 
            className="w-full h-full block"
            onClick={() => setSelectedNodeId(null)}
        />
        <div className="absolute bottom-4 left-4 flex flex-col gap-2 bg-slate-800/80 p-2 rounded backdrop-blur">
             <div className="text-[10px] text-slate-400 text-center uppercase font-bold">Zoom</div>
             <ZoomIn size={20} className="text-slate-300" />
             <ZoomOut size={20} className="text-slate-300" />
        </div>
      </div>
    </div>
  );
};

export default MindMap;