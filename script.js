async function checkNews() {
  const input = document.getElementById("newsInput").value;
  const resultDiv = document.getElementById("result");

  if (!input) {
    alert("Enter some news!");
    return;
  }

  resultDiv.innerHTML = "Analyzing AI signals... ⏳";

  try {
    const response = await fetch("http://localhost:5000/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input })
    });

    const data = await response.json();

    const { verdict, score, message } = data.result;

    let color = "gray";
    if (verdict === "FAKE") color = "#ff4d4d";
    if (verdict === "SUSPICIOUS") color = "#ffb300";
    if (verdict === "REAL") color = "#2ecc71";

    resultDiv.innerHTML = `
      <div style="
        background:#fff;
        padding:20px;
        border-radius:15px;
        box-shadow:0 10px 25px rgba(0,0,0,0.1);
        border-left:8px solid ${color};
      ">
        <h2 style="color:${color}; margin-bottom:10px;">
          ${verdict}
        </h2>

        <p style="font-size:18px;"><b>Confidence Score:</b> ${score}/100</p>

        <p style="margin-top:10px;">${message}</p>
      </div>
    `;
  } catch (error) {
    resultDiv.innerHTML = "Server error!";
  }
}