import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Node } from '../types';

interface PieChartProps {
  nodes: Node[];
}

export default function PieChart({ nodes }: PieChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) return;

    const width = 400;
    const height = 400;
    const radius = Math.min(width, height) / 2;

    // Clear previous content
    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    const pie = d3.pie<any>()
      .value((d: any) => d.data.value);

    const arc = d3.arc<any>()
      .innerRadius(0)
      .outerRadius(radius);

    const arcs = pie(nodes.map(node => ({ data: node.data })));

    // Add the segments
    svg.selectAll('path')
      .data(arcs)
      .enter()
      .append('path')
      .attr('d', arc)
      .attr('fill', (d: any) => d.data.data.color || d3.schemeCategory10[d.index % 10])
      .attr('stroke', 'white')
      .style('stroke-width', '2px');

    // Add labels
    svg.selectAll('text')
      .data(arcs)
      .enter()
      .append('text')
      .attr('transform', (d: any) => `translate(${arc.centroid(d)})`)
      .attr('dy', '0.35em')
      .attr('text-anchor', 'middle')
      .text((d: any) => `${d.data.data.label} (${d.data.data.value}%)`);

  }, [nodes]);

  return (
    <svg ref={svgRef} className="w-full h-full"></svg>
  );
}