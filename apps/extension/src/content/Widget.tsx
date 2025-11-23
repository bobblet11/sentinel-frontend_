

export function Widget() {
  return (
    <div
      style={{
        width: 350,
        height: "100vh",
        background: "white",
        borderLeft: "1px solid #ddd",
        boxShadow: "-4px 0 10px rgba(0,0,0,0.1)",
        padding: 16,
        overflowY: "auto"
      }}
    >
      <h2>Sentinel Analysis</h2>
      <p>Article title, trust score, bias, key claims, related coverage...</p>
    </div>
  );
}
