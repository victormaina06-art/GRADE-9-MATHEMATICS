(function () {
  "use strict";

  function startActivity() {
    if (document.getElementById("division-discovery")) return;

    const box = document.createElement("div");
    box.id = "division-discovery";

    box.innerHTML = `
      <style>
        #division-discovery {
          font-family: Arial, sans-serif;
          max-width: 900px;
          margin: 12px auto;
          padding: 18px;
          background: #f1f7ff;
          border: 1px solid #b5cce5;
          border-radius: 12px;
          color: #183153;
          box-sizing: border-box;
        }
        #division-discovery * { box-sizing: border-box; }
        #division-discovery .panel {
          background: white;
          padding: 16px;
          margin: 14px 0;
          border: 1px solid #d5e2f0;
          border-radius: 9px;
        }
        #division-discovery .inputs {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
        }
        #division-discovery label {
          display: block;
          margin: 10px 0 5px;
          font-weight: bold;
        }
        #division-discovery input[type="number"] {
          width: 100%;
          padding: 10px;
          border: 1px solid #8999ad;
          border-radius: 6px;
          font-size: 16px;
        }
        #division-discovery button {
          background: #155e9c;
          color: white;
          border: none;
          border-radius: 7px;
          padding: 11px 16px;
          margin: 10px 5px 5px 0;
          cursor: pointer;
        }
        #division-discovery button:focus-visible,
        #division-discovery input:focus-visible {
          outline: 3px solid #d18b00;
        }
        #division-discovery .math {
          font-size: 22px;
          font-weight: bold;
          text-align: center;
          margin: 14px 0;
        }
        #division-discovery .expansion {
          background: #edf4ff;
          padding: 12px;
          border-radius: 8px;
          overflow-wrap: anywhere;
          line-height: 1.9;
        }
        #division-discovery .cancelled {
          color: #b42318;
          text-decoration: line-through;
        }
        #division-discovery .remaining {
          color: #176534;
          font-weight: bold;
        }
        #division-discovery .feedback {
          font-weight: bold;
          line-height: 1.6;
        }
        #division-discovery .success { color: #176534; }
        #division-discovery .error { color: #a12b20; }
        @media (max-width: 550px) {
          #division-discovery .inputs {
            grid-template-columns: 1fr;
          }
          #division-discovery button {
            width: 100%;
          }
        }
      </style>

      <h2>Interactive Discovery: Division Law of Indices</h2>
      <p>Enter your own numbers and discover the division law.</p>

      <div class="panel">
        <h3>1. Explore the Powers</h3>

        <div class="inputs">
          <div>
            <label for="div-base">Base</label>
            <input id="div-base" type="number" value="2">
          </div>
          <div>
            <label for="div-first">Numerator index</label>
            <input id="div-first" type="number" value="5">
          </div>
          <div>
            <label for="div-second">Denominator index</label>
            <input id="div-second" type="number" value="3">
          </div>
        </div>

        <button type="button" id="div-explore">Explore Powers</button>
        <div id="div-expansion" aria-live="polite"></div>
      </div>

      <div class="panel">
        <h3>2. Discover the Pattern</h3>
        <p>After cancelling common factors, what is the resulting index?</p>

        <label for="div-answer">Enter the resulting index:</label>
        <input id="div-answer" type="number">

        <button type="button" id="div-check">Check My Answer</button>
        <p id="div-feedback" class="feedback" aria-live="polite"></p>
      </div>

      <div class="panel">
        <h3>3. Discover the Law</h3>
        <p>When dividing powers with the same non-zero base, we:</p>

        <label>
          <input type="radio" name="div-rule" value="add">
          Add the indices
        </label>
        <label>
          <input type="radio" name="div-rule" value="subtract">
          Subtract the denominator index from the numerator index
        </label>
        <label>
          <input type="radio" name="div-rule" value="multiply">
          Multiply the indices
        </label>

        <button type="button" id="div-rule-check">Check Discovery</button>
        <p id="div-rule-feedback" class="feedback" aria-live="polite"></p>
      </div>

      <div class="panel">
        <h3>4. Investigate Further</h3>
        <p>Try equal indices or a larger denominator index.</p>
        <button type="button" id="div-new">Try Another Example</button>
      </div>
    `;

    document.body.appendChild(box);

    const get = id => box.querySelector("#" + id);
    let current = null;

    function readInputs() {
      const ids = ["div-base", "div-first", "div-second"];
      const raw = ids.map(id => get(id).value.trim());
      const values = raw.map(Number);
      const [b, m, n] = values;

      if (
        raw.some(v => v === "") ||
        !values.every(Number.isSafeInteger) ||
        b === 0 || Math.abs(b) > 1000000 ||
        m < 0 || n < 0 || m > 100 || n > 100
      ) {
        return null;
      }
      return { b, m, n };
    }

    function factors(b, count, cancelCount) {
      if (count === 0) return "1";

      const shown = Math.min(count, 20);
      const parts = [];

      for (let i = 0; i < shown; i++) {
        const cls = i < cancelCount ? "cancelled" : "remaining";
        parts.push('<span class="' + cls + '">' + b + "</span>");
      }

      let text = parts.join(" × ");
      if (count > 20) {
        text += " × ... (" + count + " factors in total)";
      }
      return text;
    }

    function clearFeedback() {
      get("div-answer").value = "";
      get("div-feedback").textContent = "";
      get("div-rule-feedback").textContent = "";

      box.querySelectorAll('input[name="div-rule"]').forEach(radio => {
        radio.checked = false;
      });
    }

    function explore() {
      clearFeedback();

      current = readInputs();
      const output = get("div-expansion");

      if (!current) {
        output.textContent =
          "Enter a non-zero whole-number base and indices from 0 to 100.";
        return;
      }

      const { b, m, n } = current;
      const common = Math.min(m, n);
      const result = m - n;

      let remaining;

      if (result > 0) {
        remaining = b + "<sup>" + result + "</sup>";
      } else if (result === 0) {
        remaining = "1";
      } else {
        remaining = "1 / (" + b + "<sup>" + (-result) + "</sup>)";
      }

      output.innerHTML = `
        <div class="expansion">
          <p><strong>Selected expression:</strong></p>
          <div class="math">
            ${b}<sup>${m}</sup> ÷ ${b}<sup>${n}</sup>
          </div>

          <p><strong>Expanded numerator:</strong></p>
          <p>${factors(b, m, 0)}</p>

          <p><strong>Expanded denominator:</strong></p>
          <p>${factors(b, n, 0)}</p>

          <p><strong>Cancel common factors:</strong></p>
          <p>Numerator: ${factors(b, m, common)}</p>
          <p>Denominator: ${factors(b, n, common)}</p>

          <p>${common} matching factors cancel from each side.</p>

          <p><strong>Remaining expression:</strong> ${remaining}</p>
          <p>What is the resulting index?</p>
        </div>
      `;
    }

    function checkAnswer() {
      const feedback = get("div-feedback");

      if (!current) {
        feedback.textContent = "Enter valid powers first.";
        return;
      }

      const raw = get("div-answer").value.trim();
      const response = Number(raw);

      if (raw === "" || !Number.isSafeInteger(response)) {
        feedback.textContent = "Enter a whole-number index.";
        return;
      }

      const correct = current.m - current.n;

      if (response === correct) {
        feedback.textContent =
          "Correct! " + current.m + " - " + current.n +
          " = " + correct + ".";
        feedback.className = "feedback success";
      } else {
        feedback.textContent =
          "Not quite. Subtract the denominator index: " +
          current.m + " - " + current.n + " = " + correct + ".";
        feedback.className = "feedback error";
      }
    }

    function checkRule() {
      const selected = box.querySelector(
        'input[name="div-rule"]:checked'
      );
      const feedback = get("div-rule-feedback");

      if (!selected) {
        feedback.textContent = "Select an answer first.";
        return;
      }

      if (selected.value === "subtract") {
        feedback.textContent =
          "Excellent! aᵐ ÷ aⁿ = aᵐ⁻ⁿ, where a is non-zero.";
        feedback.className = "feedback success";
      } else {
        feedback.textContent =
          "Try again. Compare the two original indices.";
        feedback.className = "feedback error";
      }
    }

    function newExample() {
      get("div-base").value = Math.floor(Math.random() * 9) + 2;
      get("div-first").value = Math.floor(Math.random() * 9);
      get("div-second").value = Math.floor(Math.random() * 9);
      explore();
    }

    get("div-explore").addEventListener("click", explore);
    get("div-check").addEventListener("click", checkAnswer);
    get("div-rule-check").addEventListener("click", checkRule);
    get("div-new").addEventListener("click", newExample);

    explore();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startActivity);
  } else {
    startActivity();
  }
})();