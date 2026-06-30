import React, { useState } from 'react';

// 1. Placement Overview Chart (Area/Line Chart)
export function PlacementOverviewChart({ data }) {
  const months = data?.months && data.months.length > 0 ? data.months : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
  const datasets = {
    Placed: data?.placed && data.placed.length > 0 ? data.placed : [80, 120, 190, 240, 290, 320, 342],
    Pending: data?.pending && data.pending.length > 0 ? data.pending : [150, 130, 110, 95, 88, 80, 78],
    Rejected: data?.rejected && data.rejected.length > 0 ? data.rejected : [20, 25, 22, 28, 30, 27, 30]
  };

  const colors = {
    Placed: '#10b981',
    Pending: '#f59e0b',
    Rejected: '#ef4444'
  };

  // SVG dimensions
  const width = 500;
  const height = 220;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // Dynamically calculate max value for graph scaling
  const allVals = [...datasets.Placed, ...datasets.Pending, ...datasets.Rejected];
  const maxVal = Math.max(...allVals, 10);
  const maxValue = Math.ceil(maxVal / 50) * 50; // round up to multiple of 50

  // Helper to map index & value to SVG X & Y coordinates
  const getCoords = (idx, value) => {
    const x = paddingLeft + (idx / (months.length - 1)) * chartWidth;
    const y = paddingTop + chartHeight - (value / maxValue) * chartHeight;
    return { x, y };
  };

  // Generate paths for each dataset
  const generatePaths = (dataList) => {
    let linePath = '';
    let areaPath = '';

    dataList.forEach((val, idx) => {
      const { x, y } = getCoords(idx, val);
      if (idx === 0) {
        linePath = `M ${x} ${y}`;
        areaPath = `M ${x} ${paddingTop + chartHeight} L ${x} ${y}`;
      } else {
        linePath += ` L ${x} ${y}`;
        areaPath += ` L ${x} ${y}`;
      }
      if (idx === dataList.length - 1) {
        areaPath += ` L ${x} ${paddingTop + chartHeight} Z`;
      }
    });

    return { linePath, areaPath };
  };

  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Generate dynamic grid levels
  const gridStep = maxValue / 3;
  const gridVals = [0, Math.round(gridStep), Math.round(gridStep * 2), maxValue];

  return (
    <div className="chart-wrapper">
      <div className="chart-legend">
        {Object.keys(datasets).map(key => (
          <div key={key} className="legend-item">
            <span className="legend-dot" style={{ backgroundColor: colors[key] }} />
            <span className="legend-label">{key}</span>
          </div>
        ))}
      </div>

      <div className="svg-container">
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%">
          {/* Y Axis Grid Lines */}
          {gridVals.map((gridVal, i) => {
            const y = paddingTop + chartHeight - (gridVal / maxValue) * chartHeight;
            return (
              <g key={i}>
                <line x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y} stroke="var(--border)" strokeDasharray="3 3" />
                <text x={paddingLeft - 8} y={y + 4} textAnchor="end" className="chart-text">{gridVal}</text>
              </g>
            );
          })}

          {/* Area and Line paths */}
          {Object.entries(datasets).map(([key, dataList]) => {
            const { linePath, areaPath } = generatePaths(dataList);
            return (
              <g key={key}>
                <path d={areaPath} fill={colors[key]} fillOpacity="0.06" className="chart-fade-in" />
                <path d={linePath} fill="none" stroke={colors[key]} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="chart-draw-line" />
                
                {/* Dots on line */}
                {dataList.map((val, idx) => {
                  const { x, y } = getCoords(idx, val);
                  const isHovered = hoveredPoint && hoveredPoint.key === key && hoveredPoint.idx === idx;
                  return (
                    <circle
                      key={idx}
                      cx={x}
                      cy={y}
                      r={isHovered ? 6 : 4}
                      fill={colors[key]}
                      stroke="#fff"
                      strokeWidth="1.5"
                      style={{ cursor: 'pointer', transition: 'r 0.15s ease' }}
                      onMouseEnter={() => setHoveredPoint({ key, idx, val, x, y })}
                      onMouseLeave={() => setHoveredPoint(null)}
                    />
                  );
                })}
              </g>
            );
          })}

          {/* X Axis labels */}
          {months.map((m, idx) => {
            const x = paddingLeft + (idx / (months.length - 1)) * chartWidth;
            return (
              <text key={idx} x={x} y={height - 8} textAnchor="middle" className="chart-text">{m}</text>
            );
          })}
        </svg>

        {/* Hover Tooltip */}
        {hoveredPoint && (
          <div 
            className="chart-tooltip"
            style={{ 
              left: `${(hoveredPoint.x / width) * 100}%`, 
              top: `${(hoveredPoint.y / height) * 100 - 45}%`
            }}
          >
            <strong>{hoveredPoint.key}</strong>: {hoveredPoint.val}
          </div>
        )}
      </div>

      <style>{`
        .chart-wrapper {
          display: flex;
          flex-direction: column;
          gap: 12px;
          height: 100%;
          position: relative;
        }
        .chart-legend {
          display: flex;
          justify-content: flex-end;
          gap: 16px;
        }
        .legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }
        .legend-label {
          font-size: 11px;
          font-weight: 600;
          color: var(--text-muted);
        }
        .svg-container {
          position: relative;
          width: 100%;
          height: 100%;
        }
        .chart-text {
          font-family: var(--font-family);
          font-size: 10px;
          fill: var(--text-light);
          font-weight: 500;
        }
        .chart-tooltip {
          position: absolute;
          transform: translateX(-50%);
          background-color: var(--bg-sidebar);
          color: #fff;
          padding: 6px 10px;
          border-radius: 4px;
          font-size: 11px;
          pointer-events: none;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.15);
          white-space: nowrap;
          z-index: 10;
        }
        .chart-fade-in {
          animation: chartFade 0.8s ease forwards;
        }
        @keyframes chartFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

// 2. Department-Wise Placement Chart (Donut Chart)
export function DepartmentWisePlacementChart({ data }) {
  const chartData = data && data.length > 0 ? data : [
    { name: 'CSE', count: 122, percent: 36, color: '#14b8a6' },
    { name: 'ECE', count: 86, percent: 25, color: '#06b6d4' },
    { name: 'AIDS', count: 52, percent: 15, color: '#f59e0b' },
    { name: 'AIML', count: 48, percent: 14, color: '#10b981' },
    { name: 'EEE', count: 34, percent: 10, color: '#8b5cf6' }
  ];

  const total = chartData.reduce((sum, item) => sum + item.count, 0);
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  
  let accumulatedPercent = 0;

  return (
    <div className="donut-wrapper">
      <div className="donut-visual">
        <svg viewBox="0 0 160 160" width="160" height="160">
          <circle cx="80" cy="80" r={radius} fill="none" stroke="var(--border)" strokeWidth="18" />
          {chartData.map((item, index) => {
            const strokeDashoffset = circumference - (item.percent / 100) * circumference;
            const rotation = (accumulatedPercent / 100) * 360 - 90;
            accumulatedPercent += item.percent;
            return (
              <circle
                key={index}
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke={item.color}
                strokeWidth="18"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                transform={`rotate(${rotation} 80 80)`}
                strokeLinecap="round"
                className="donut-segment"
              />
            );
          })}
          {/* Central Label */}
          <text x="80" y="78" textAnchor="middle" className="donut-total" fill="var(--text-main)">{total}</text>
          <text x="80" y="94" textAnchor="middle" className="donut-label" fill="var(--text-light)">Placed</text>
        </svg>
      </div>

      <div className="donut-legend">
        {chartData.map((item, index) => (
          <div key={index} className="donut-legend-item">
            <div className="donut-legend-left">
              <span className="donut-legend-dot" style={{ backgroundColor: item.color }} />
              <span className="donut-legend-name">{item.name}</span>
            </div>
            <span className="donut-legend-value">{item.count} ({item.percent}%)</span>
          </div>
        ))}
      </div>

      <style>{`
        .donut-wrapper {
          display: flex;
          align-items: center;
          justify-content: space-around;
          gap: 16px;
          padding: 10px 0;
          flex-wrap: wrap;
        }
        .donut-visual {
          position: relative;
        }
        .donut-segment {
          transition: stroke-dashoffset 0.8s ease;
        }
        .donut-total {
          font-family: var(--font-family);
          font-size: 20px;
          font-weight: 800;
        }
        .donut-label {
          font-family: var(--font-family);
          font-size: 10px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .donut-legend {
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex: 1;
          min-width: 140px;
        }
        .donut-legend-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12px;
        }
        .donut-legend-left {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .donut-legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }
        .donut-legend-name {
          font-weight: 600;
          color: var(--text-main);
        }
        .donut-legend-value {
          font-weight: 500;
          color: var(--text-muted);
        }
      `}</style>
    </div>
  );
}

// 3. Top Performing Batches Chart (Vertical Bar Chart)
export function TopPerformingBatchesChart({ data }) {
  const batches = data && data.length > 0 ? data : [
    { name: 'SDE1', score: 93.2, color: '#3b82f6' },
    { name: 'SDE2', score: 90.0, color: '#10b981' },
    { name: 'SDE3', score: 83.7, color: '#f59e0b' },
    { name: 'Salesforce', score: 79.5, color: '#ef4444' },
    { name: 'SAP', score: 76.8, color: '#8b5cf6' },
    { name: 'Testing', score: 71.2, color: '#06b6d4' }
  ];

  return (
    <div className="bar-chart-container">
      <div className="bars-flex">
        {batches.map((batch, index) => (
          <div key={index} className="bar-column">
            <div className="bar-wrapper">
              <div className="bar-tooltip-val">{batch.score}</div>
              <div 
                className="bar-fill" 
                style={{ 
                  height: `${batch.score}%`, 
                  backgroundColor: batch.color 
                }}
              />
            </div>
            <span className="bar-label">{batch.name}</span>
          </div>
        ))}
      </div>

      <style>{`
        .bar-chart-container {
          display: flex;
          flex-direction: column;
          height: 180px;
          margin-top: 24px;
        }
        .bars-flex {
          display: flex;
          justify-content: space-around;
          align-items: flex-end;
          height: 100%;
          border-bottom: 2px solid var(--border);
          padding-bottom: 8px;
        }
        .bar-column {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          flex: 1;
        }
        .bar-wrapper {
          width: 28px;
          height: 120px;
          background-color: var(--bg-app);
          border-radius: 4px 4px 0 0;
          display: flex;
          align-items: flex-end;
          position: relative;
          cursor: pointer;
        }
        .bar-fill {
          width: 100%;
          border-radius: 4px 4px 0 0;
          transition: height 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          height: 0; /* Animated to batch.score% */
        }
        .bar-tooltip-val {
          position: absolute;
          top: -24px;
          left: 50%;
          transform: translateX(-50%);
          background-color: var(--bg-sidebar);
          color: #fff;
          font-size: 9px;
          padding: 2px 4px;
          border-radius: 2px;
          opacity: 0;
          transition: opacity 0.2s ease;
          pointer-events: none;
        }
        .bar-wrapper:hover .bar-tooltip-val {
          opacity: 1;
        }
        .bar-label {
          font-size: 11px;
          font-weight: 600;
          color: var(--text-muted);
          text-align: center;
        }
      `}</style>
    </div>
  );
}
