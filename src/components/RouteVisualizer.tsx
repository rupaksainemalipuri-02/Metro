import React, { useEffect, useRef, useState } from 'react';
import type { MetroStation } from '../types';
import { lineThemes } from '../data/metroStations';
import { Target, RefreshCw, Train, Layers } from 'lucide-react';

interface RouteVisualizerProps {
  route: MetroStation[];
  currentIndex: number;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

interface TimelineNode {
  id: string;
  name: string;
  line: 'Purple' | 'Green' | 'Yellow';
  index: number;
  isCurrent: boolean;
  isCompleted: boolean;
  isDestination: boolean;
  isInterchange: boolean;
  interchangeToLine?: 'Purple' | 'Green' | 'Yellow';
  isSeparator?: boolean;
}

export const RouteVisualizer: React.FC<RouteVisualizerProps> = ({
  route,
  currentIndex,
  isExpanded: controlledExpanded,
  onToggleExpand,
}) => {
  const [localExpanded, setLocalExpanded] = useState(false);
  const isExpanded = controlledExpanded !== undefined ? controlledExpanded : localExpanded;
  const toggleExpanded = () => {
    if (onToggleExpand) {
      onToggleExpand();
    } else {
      setLocalExpanded(!localExpanded);
    }
  };
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to keep the active station centered in the visualizer when expanded
  useEffect(() => {
    if (isExpanded && containerRef.current) {
      const activeEl = containerRef.current.querySelector('[data-active="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    }
  }, [currentIndex, isExpanded, route]);

  if (route.length === 0 || currentIndex === -1) return null;

  // 1. Build distinct nodes from the route to clean up interchange duplicates
  const getFullTimelineNodes = (): TimelineNode[] => {
    const nodes: TimelineNode[] = [];
    for (let i = 0; i < route.length; i++) {
      const station = route[i];
      
      const isInterchange = i < route.length - 1 &&
        route[i].name === route[i + 1].name &&
        route[i].line !== route[i + 1].line;
        
      const isInterchangeSecondHalf = i > 0 &&
        route[i].name === route[i - 1].name &&
        route[i].line !== route[i - 1].line;
        
      if (isInterchangeSecondHalf) continue;

      nodes.push({
        id: `${station.id}-${i}`,
        name: station.name,
        line: station.line,
        index: i,
        isCurrent: i === currentIndex,
        isCompleted: i < currentIndex,
        isDestination: i === route.length - 1,
        isInterchange,
        interchangeToLine: isInterchange ? route[i + 1].line : undefined
      });
    }
    return nodes;
  };

  const getFocusedTimelineNodes = (): TimelineNode[] => {
    const nodes: TimelineNode[] = [];
    
    // Always include current station
    const current = route[currentIndex];
    const currentIsInterchange = currentIndex < route.length - 1 &&
      route[currentIndex].name === route[currentIndex + 1].name &&
      route[currentIndex].line !== route[currentIndex + 1].line;
      
    nodes.push({
      id: `${current.id}-${currentIndex}`,
      name: current.name,
      line: current.line,
      index: currentIndex,
      isCurrent: true,
      isCompleted: false,
      isDestination: currentIndex === route.length - 1,
      isInterchange: currentIsInterchange,
      interchangeToLine: currentIsInterchange ? route[currentIndex + 1].line : undefined
    });

    // Build the list of all remaining distinct stops
    const upcomingStops: TimelineNode[] = [];
    for (let i = currentIndex + 1; i < route.length; i++) {
      const station = route[i];
      
      const isInterchange = i < route.length - 1 &&
        route[i].name === route[i + 1].name &&
        route[i].line !== route[i + 1].line;
        
      const isInterchangeSecondHalf = i > 0 &&
        route[i].name === route[i - 1].name &&
        route[i].line !== route[i - 1].line;
        
      if (isInterchangeSecondHalf) continue;
      
      upcomingStops.push({
        id: `${station.id}-${i}`,
        name: station.name,
        line: station.line,
        index: i,
        isCurrent: false,
        isCompleted: false,
        isDestination: i === route.length - 1,
        isInterchange,
        interchangeToLine: isInterchange ? route[i + 1].line : undefined
      });
    }

    if (upcomingStops.length === 0) return nodes;

    // Collect next 5 stops
    const nextFiveLimit = Math.min(5, upcomingStops.length);
    const nextFive = upcomingStops.slice(0, nextFiveLimit);
    nodes.push(...nextFive);

    // Find first upcoming interchange that is after the next 5 stops
    let upcomingInterchange: TimelineNode | undefined;
    if (upcomingStops.length > 5) {
      upcomingInterchange = upcomingStops.slice(5, upcomingStops.length - 1).find(node => node.isInterchange);
    }

    const destNode = upcomingStops[upcomingStops.length - 1];
    const isDestIncluded = nextFive.some(node => node.index === destNode.index);

    if (upcomingInterchange) {
      // Add separator
      nodes.push({
        id: 'focused-sep-1',
        name: '...',
        line: nextFive[nextFive.length - 1].line,
        index: -1,
        isCurrent: false,
        isCompleted: false,
        isDestination: false,
        isInterchange: false,
        isSeparator: true
      });
      nodes.push(upcomingInterchange);

      // Add second separator if destination is not the interchange
      if (destNode.index !== upcomingInterchange.index) {
        nodes.push({
          id: 'focused-sep-2',
          name: '...',
          line: upcomingInterchange.line,
          index: -1,
          isCurrent: false,
          isCompleted: false,
          isDestination: false,
          isInterchange: false,
          isSeparator: true
        });
        nodes.push(destNode);
      }
    } else if (!isDestIncluded) {
      // No interchange, but destination is far away
      nodes.push({
        id: 'focused-sep-1',
        name: '...',
        line: nextFive[nextFive.length - 1].line,
        index: -1,
        isCurrent: false,
        isCompleted: false,
        isDestination: false,
        isInterchange: false,
        isSeparator: true
      });
      nodes.push(destNode);
    }

    return nodes;
  };

  const timelineNodes = isExpanded ? getFullTimelineNodes() : getFocusedTimelineNodes();

  return (
    <div className="w-full">
      <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800 backdrop-blur-md shadow-md flex flex-col">
        {/* Card Header */}
        <div className="flex justify-between items-center mb-4 pb-2 border-b border-zinc-800/60">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-zinc-500" />
            Route Progress
          </h3>
          <button
            onClick={toggleExpanded}
            className="text-xs font-semibold text-violet-400 hover:text-violet-300 transition duration-150 cursor-pointer"
          >
            {isExpanded ? 'Hide Details' : 'Show Full Route'}
          </button>
        </div>

        {/* Timeline wrapper */}
        <div
          ref={containerRef}
          className={`custom-scrollbar ${
            isExpanded ? 'max-h-[340px] overflow-y-auto pr-2 flex flex-col' : 'flex flex-col gap-0'
          }`}
        >
          {timelineNodes.map((node, idx) => {
            const isNotLast = idx < timelineNodes.length - 1;
            const nextNode = isNotLast ? timelineNodes[idx + 1] : null;
            const theme = lineThemes[node.line];

            // Determine connecting line color/style
            let lineBg = 'bg-zinc-800';
            const isDashed = node.isSeparator || (nextNode && nextNode.isSeparator);

            if (!isDashed && !node.isCompleted && nextNode && !nextNode.isCompleted) {
              lineBg = theme.bgClass;
            } else if (node.isCompleted && nextNode && nextNode.isCompleted) {
              lineBg = 'bg-zinc-800';
            }

            if (node.isSeparator) {
              return (
                <div key={node.id} className="flex items-start gap-4 min-h-[36px] relative">
                  {/* Left connector column */}
                  <div className="flex flex-col items-center w-8 shrink-0 relative self-stretch justify-center">
                    {/* Vertical dashed line */}
                    <div className="absolute top-0 bottom-0 w-[2px] border-l-2 border-dashed border-zinc-800"></div>
                  </div>
                  {/* Right column */}
                  <div className="flex-1 py-1 text-zinc-600 font-extrabold text-xs tracking-widest pl-1">
                    •••
                  </div>
                </div>
              );
            }

            return (
              <div
                key={node.id}
                className="flex flex-col w-full relative"
                data-active={node.isCurrent ? 'true' : 'false'}
              >
                <div className="flex items-start gap-4 min-h-[56px] relative">
                  {/* Left Column: Node indicators and connectors */}
                  <div className="flex flex-col items-center w-8 shrink-0 relative self-stretch">
                    {/* Connecting line to the next node */}
                    {isNotLast && (
                      <div
                        className={`absolute top-6 bottom-0 w-[3px] ${
                          isDashed 
                            ? 'border-l-2 border-dashed border-zinc-800' 
                            : lineBg
                        }`}
                      ></div>
                    )}

                    {/* Station Node Icon */}
                    <div className="z-10 mt-1.5 flex items-center justify-center">
                      {node.isDestination ? (
                        <div className={`p-1 rounded-full bg-zinc-950 border-2 border-red-500 shadow-md ${node.isCurrent ? 'glow-red' : ''}`}>
                          <Target className="w-4 h-4 text-red-500 animate-pulse" />
                        </div>
                      ) : node.isCurrent ? (
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center bg-zinc-950 border-2 ${theme.glowClass} ${theme.borderClass}`}>
                          <Train className={`w-3 h-3 ${theme.textClass}`} />
                        </div>
                      ) : node.isInterchange ? (
                        <div className="w-5 h-5 rounded-full flex items-center justify-center bg-zinc-950 border-2 border-amber-500/80 shadow-sm animate-pulse">
                          <RefreshCw className="w-2.5 h-2.5 text-amber-500" />
                        </div>
                      ) : node.isCompleted ? (
                        <div className="w-3.5 h-3.5 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                          <div className="w-1 h-1 rounded-full bg-zinc-600"></div>
                        </div>
                      ) : (
                        <div className={`w-3.5 h-3.5 rounded-full bg-zinc-950 border-2 ${
                          node.line === 'Purple'
                            ? 'border-violet-500/40'
                            : node.line === 'Green'
                              ? 'border-emerald-500/40'
                              : 'border-yellow-500/40'
                        }`}></div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Station Details */}
                  <div className="flex-1 pb-4 flex flex-col justify-center">
                    <div className="flex items-baseline gap-1.5">
                      <span
                        className={`text-sm font-bold tracking-tight transition duration-200 ${
                          node.isCurrent
                            ? 'text-white text-base font-extrabold'
                            : node.isCompleted
                              ? 'text-zinc-500 line-through decoration-zinc-700/50'
                              : 'text-zinc-300'
                        }`}
                      >
                        {node.name}
                      </span>
                      
                      {node.isCurrent && (
                        <span className={`text-[8px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 ${theme.textClass}`}>
                          Current
                        </span>
                      )}

                      {node.isDestination && !node.isCurrent && (
                        <span className="text-[8px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-red-950/20 border border-red-900/20 text-red-400">
                          Destination
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-0.5 text-xs text-zinc-500 font-semibold">
                      <span className={node.isCompleted ? 'text-zinc-600' : theme.textClass}>{node.line} Line</span>
                      {node.isInterchange && node.interchangeToLine && (
                        <>
                          <span>•</span>
                          <span className="text-amber-400 font-bold flex items-center gap-1">
                            Switch to {node.interchangeToLine} Line
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
