const { useState, useEffect, useRef } = React;


// DCA Calculator — React single-file app for Canvas preview
// Default export component. Tailwind classes used for styling (no extra imports needed).

function DcaCalculatorCanvasApp() {
  const defaults = {
    direction: "LONG",
    coin: "",
    entry: 26.378,
    leverage: 10,
    safetyCount: 3,
    spacing: 3.5,
    sl: 1.5,
    tp: 1,
    mmr: 0.005,
    baseSize: 50,
    safetyStart: 50,
    volScale: 1.2,
    feeRate: 0.06,
    manualLiq: 23.993,
  };

  const [inputs, setInputs] = useState({ ...defaults });
  const [levels, setLevels] = useState([]);
  const [outLines, setOutLines] = useState(["Click Calculate to see results."]);

  useEffect(() => {
    // prefill when component mounts
    setInputs({ ...defaults });
  }, []);

  const round8 = (v) => Math.round(v * 1e8) / 1e8;
  const fmt5 = (v) => (Math.round(v * 1e5) / 1e5).toFixed(5);

  function calculate() {
    const direction = (inputs.direction || "LONG").toUpperCase();
    const entry = parseFloat(inputs.entry);
    const spacing = parseFloat(inputs.spacing) / 100;
    const slPercent = parseFloat(inputs.sl) / 100;
    const tpPercent = parseFloat(inputs.tp) / 100;
    const count = parseInt(inputs.safetyCount, 10);
    const manualLiq = parseFloat(inputs.manualLiq);

    if (isNaN(entry) || entry <= 0) return alert("Enter a valid Entry Price");
    if (isNaN(spacing) || spacing < 0) return alert("Enter a valid Spacing %");
    if (isNaN(slPercent) || slPercent < 0) return alert("Enter a valid SL %");
    if (isNaN(tpPercent) || tpPercent < 0) return alert("Enter a valid TP %");
    if (isNaN(count) || count < 0) return alert("Enter a valid Safety Orders Count");

    const lvls = [];
    const total = count + 1;
    lvls.push({ orderPrice: round8(entry) });
    for (let i = 1; i < total; i++) {
      const prev = lvls[i - 1].orderPrice;
      let next;
      if (direction === "LONG") next = round8(prev * (1 - spacing));
      else next = round8(prev * (1 + spacing));
      lvls.push({ orderPrice: next });
    }

    lvls.forEach((lv) => {
      const p = lv.orderPrice;
      if (direction === "LONG") {
        lv.slPrice = round8(p * (1 - slPercent));
        lv.tpPrice = round8(p * (1 + tpPercent));
      } else {
        lv.slPrice = round8(p * (1 + slPercent));
        lv.tpPrice = round8(p * (1 - tpPercent));
      }
    });

    const lines = [];
    lines.push(`Level 0 TP Price: ${fmt5(lvls[0].tpPrice)}`);
    lines.push(`Level 0 Order Price: ${fmt5(lvls[0].orderPrice)}`);
    for (let i = 1; i < lvls.length; i++) {
      lines.push(`Level ${i} Order Price: ${fmt5(lvls[i].orderPrice)}`);
    }
    const lastIndex = lvls.length - 1;
    lines.push(`Level ${lastIndex} SL Price: ${fmt5(lvls[lastIndex].slPrice)}`);
    const level0Liq = !isNaN(manualLiq) && manualLiq > 0 ? fmt5(round8(manualLiq)) : "N/A";
    lines.push(`Level 0 Liquidation Price: ${level0Liq}`);

    setLevels(lvls);
    setOutLines(lines);
  }

  // Drawing helpers: map price range to svg Y coords
  function renderSvgDiagram() {
    if (!levels || levels.length === 0) {
      return (
        <div className="flex items-center justify-center h-40 text-sm text-gray-500">No levels to draw</div>
      );
    }

    const prices = levels.map((l) => l.orderPrice).concat(levels.map((l) => l.slPrice), levels.map((l) => l.tpPrice));
    const maxP = Math.max(...prices);
    const minP = Math.min(...prices);
    const padding = (maxP - minP) * 0.12 || 1; // avoid zero span
    const top = maxP + padding;
    const bottom = minP - padding;

    const width = 300;
    const height = 240;

    const priceToY = (price) => {
      const t = (price - top) / (bottom - top); // 0..1
      return Math.max(8, Math.min(height - 8, t * height));
    };

    return (
      <svg width={width} height={height} className="w-full h-auto bg-white rounded-md border">
        {/* Price axis labels on left */}
        <rect x={0} y={0} width={width} height={height} fill="transparent" />

        {/* Draw level lines */}
        {levels.map((lv, idx) => {
          const y = priceToY(lv.orderPrice);
          return (
            <g key={`lvl-${idx}`}>
              <line x1={40} x2={width - 8} y1={y} y2={y} strokeWidth={2} strokeOpacity={0.9} stroke={inputs.direction === 'LONG' ? '#10b981' : '#f43f5e'} />
              <text x={8} y={y - 6} fontSize={11} fill="#0f172a">P {idx}:</text>
              <text x={width - 80} y={y - 6} fontSize={11} fill="#0f172a">{lv.orderPrice.toFixed(5)}</text>
            </g>
          );
        })}

        {/* Draw TP and SL markers for level 0 and last level */}
        {levels.length > 0 && (() => {
          const tpY = priceToY(levels[0].tpPrice);
          const slY = priceToY(levels[levels.length - 1].slPrice);
          return (
            <g>
              <line x1={40} x2={width - 8} y1={tpY} y2={tpY} strokeDasharray="4 4" strokeWidth={1.5} stroke="#6366f1" />
              <text x={8} y={tpY - 6} fontSize={11} fill="#3730a3">TP0: {levels[0].tpPrice.toFixed(5)}</text>

              <line x1={40} x2={width - 8} y1={slY} y2={slY} strokeDasharray="4 4" strokeWidth={1.5} stroke="#f97316" />
              <text x={8} y={slY - 6} fontSize={11} fill="#b45309">SLn: {levels[levels.length - 1].slPrice.toFixed(5)}</text>
            </g>
          );
        })()}

        
      </svg>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 font-sans">
      <h1 className="text-lg font-semibold mb-3">DCA Calculator — Canvas App</h1>
      <p className="text-sm text-gray-600 mb-4">All inputs visible. Change values and click <strong>Calculate</strong>. The diagram on the right visualises the result levels.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 border rounded-lg bg-white shadow-sm">
          <h3 className="font-medium mb-3">Inputs</h3>

          <div className="space-y-3">
            <label className="block text-sm">Direction
              <select value={inputs.direction} onChange={(e) => setInputs({ ...inputs, direction: e.target.value })} className={`mt-1 block w-full rounded-md border px-2 py-2 text-white ${inputs.direction === 'LONG' ? 'bg-green-500' : 'bg-red-500'}`}>
                <option>LONG</option>
                <option>SHORT</option>
              </select>
            </label>

            <label className="block text-sm">Coin / Pair
              <input value={inputs.coin} onChange={(e) => setInputs({ ...inputs, coin: e.target.value })} className="mt-1 block w-full rounded-md border px-2 py-2" placeholder="e.g. BTCUSDT" />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block text-sm">Entry Price
                <input value={inputs.entry} onChange={(e) => setInputs({ ...inputs, entry: e.target.value })} type="number" step="0.00000001" className="mt-1 w-full rounded-md border px-2 py-2" />
              </label>

              <label className="block text-sm">Leverage
                <input value={inputs.leverage} onChange={(e) => setInputs({ ...inputs, leverage: e.target.value })} type="number" step="1" className="mt-1 w-full rounded-md border px-2 py-2" />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="block text-sm">Safety Orders Count (N)
                <input value={inputs.safetyCount} onChange={(e) => setInputs({ ...inputs, safetyCount: e.target.value })} type="number" step="1" className="mt-1 w-full rounded-md border px-2 py-2" />
              </label>

              <label className="block text-sm">Spacing %
                <input value={inputs.spacing} onChange={(e) => setInputs({ ...inputs, spacing: e.target.value })} type="number" step="0.01" className="mt-1 w-full rounded-md border px-2 py-2" />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="block text-sm">SL %
                <input value={inputs.sl} onChange={(e) => setInputs({ ...inputs, sl: e.target.value })} type="number" step="0.01" className="mt-1 w-full rounded-md border px-2 py-2" />
              </label>
              <label className="block text-sm">TP %
                <input value={inputs.tp} onChange={(e) => setInputs({ ...inputs, tp: e.target.value })} type="number" step="0.01" className="mt-1 w-full rounded-md border px-2 py-2" />
              </label>
            </div>

            <label className="block text-sm">Base Order Size (USDT)
              <input value={inputs.baseSize} onChange={(e) => setInputs({ ...inputs, baseSize: e.target.value })} type="number" step="0.01" className="mt-1 w-full rounded-md border px-2 py-2" />
            </label>

            <label className="block text-sm">First Open Liquidation Price (manual)
              <input value={inputs.manualLiq} onChange={(e) => setInputs({ ...inputs, manualLiq: e.target.value })} type="number" step="0.0001" className="mt-1 w-full rounded-md border px-2 py-2" />
            </label>

            <div className="pt-2">
              <button onClick={calculate} className="px-4 py-2 rounded-md bg-teal-500 text-white">Calculate</button>
              <button onClick={() => { setInputs({ ...defaults }); setLevels([]); setOutLines(["Click Calculate to see results."]); }} className="ml-2 px-3 py-2 rounded-md border">Reset</button>
            </div>
          </div>
        </div>

        <div className="p-4 border rounded-lg bg-white shadow-sm flex flex-col">
          <h3 className="font-medium mb-3">Results (Level prices)</h3>

          <div className={`p-3 rounded-md mb-3 ${inputs.direction === 'LONG' ? 'bg-green-50 border border-green-200 text-green-800' : 'bg-red-50 border border-red-200 text-red-800'}`}>
            <div className="text-sm font-mono">
              {outLines.map((line, idx) => {
                const parts = line.split(":");
                const label = parts[0] ? parts[0] + ':' : '';
                const value = parts.length > 1 ? parts.slice(1).join(":").trim() : '';
                return (
                  <div key={idx} className="flex items-center py-1">
                    <div className="flex-1 text-gray-700 truncate">{label}</div>
                    <div className="w-40 text-right font-mono">{value}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex-1">
            <div className="mb-2 text-sm text-gray-600">Diagram</div>
            {renderSvgDiagram()}
          </div>
        </div>
      </div>

      <div className="mt-4 text-xs text-gray-500">Tip: the diagram scales to the computed price range; TP and SL are shown as dashed lines.</div>
    </div>
  );
}