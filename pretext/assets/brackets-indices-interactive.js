(function () {
  "use strict";

  function startActivity() {
    if (document.getElementById("brackets-discovery")) return;

    const box = document.createElement("div");
    box.id = "brackets-discovery";

    box.innerHTML = `
      <style>
        #brackets-discovery {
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

        #brackets-discovery * {
          box-sizing: border-box;
        }

        #brackets-discovery .panel {
          background: white;
          padding: 16px;
          margin: 14px 0;
          border: 1px solid #d5e2f0;
          border-radius: 9px;
        }

        #brackets-discovery .inputs {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
        }

        #brackets-discovery label {
          display: block;
          margin: 10px 0 5px;
          font-weight: bold;
        }

        #brackets-discovery input[type="number"] {
          width: 100%;
          padding: 10px;
          border: 1px solid #8999ad;
          border-radius: 6px;
          font-size: 16px;
        }

        #brackets-discovery button {
          background: #155e9c;
          color: white;
          border: none;
          border-radius: 7px;
          padding: 11px 16px;
          margin: 10px 5px 5px 0;
          cursor: pointer;
        }

        #brackets-discovery button:focus-visible,
        #brackets-discovery input:focus-visible {
          outline: 3px solid #d18b00;
        }

        #brackets-discovery .math {
          font-size: 24px;
          font-weight: bold;
          text-align: center;
          margin: 16px 0;
          overflow-wrap: anywhere;
        }

        #brackets-discovery .expansion {
          background: #edf4ff;
          padding: 14px;
          border-radius: 8px;
          overflow-wrap: anywhere;
          line-height: 1.9;
        }

        #brackets-discovery .feedback {
          font-weight: bold;
          line-height: 1.6;
          margin-top: 12px;
        }

        #brackets-discovery .success {
          color: #176534;
        }

        #brackets-discovery .error {
          color: #a12b20;
        }

        @media (max-width: 550px) {
          #brackets-discovery .inputs {
            grid-template-columns: 1fr;
          }

          #brackets-discovery button {
            width: 100%;
          }

          #brackets-discovery .math {
            font-size: 19px;
          }
        }
      </style>

      <h2>Interactive Discovery: Indices with Brackets</h2>

      <p>
        Explore powers raised to other powers.
        Enter your own values and discover the rule.
      </p>

      <div class="panel">
        <h3>1. Explore the Powers</h3>

        <div class="inputs">
          <div>
            <label for="br-base">Base</label>
            <input id="br-base" type="number" value="2">
          </div>

          <div>
            <label for="br-inner">Inner index</label>
            <input id="br-inner" type="number" value="3">
          </div>

          <div>
            <label for="br-outer">Outer index</label>
            <input id="br-outer" type="number" value="4">
          </div>
        </div>

        <button type="button" id="br-explore">
          Explore Powers
        </button>

        <div id="br-expansion" aria-live="polite"></div>
      </div>

      <div class="panel">
        <h3>2. Discover the Pattern</h3>

        <p>
          After expanding the brackets,
          what is the resulting index?
        </p>

        <label for="br-answer">
          Enter the resulting index:
        </label>

        <input id="br-answer" type="number">

        <button type="button" id="br-check">
          Check My Answer
        </button>

        <p id="br-feedback"
           class="feedback"
           aria-live="polite"></p>
      </div>

      <div class="panel">
        <h3>3. Discover the Law</h3>

        <p>
          When a power is raised to another power,
          what happens to the indices?
        </p>

        <label>
          <input type="radio" name="br-rule" value="add">
          Add the indices
        </label>

        <label>
          <input type="radio" name="br-rule" value="multiply">
          Multiply the indices
        </label>

        <label>
          <input type="radio" name="br-rule" value="subtract">
          Subtract the indices
        </label>

        <button type="button" id="br-rule-check">
          Check Discovery
        </button>

        <p id="br-rule-feedback"
           class="feedback"
           aria-live="polite"></p>
      </div>

      <div class="panel">
        <h3>4. Investigate Further</h3>

        <p>
          Try different bases and indices.
          Does the same law always apply?
        </p>

        <button type="button" id="br-new">
          Try Another Example
        </button>
      </div>
    `;

    document.body.appendChild(box);

    const get = id => box.querySelector("#" + id);

    let current = null;

    function readInputs() {
      const ids = ["br-base", "br-inner", "br-outer"];
      const raw = ids.map(id => get(id).value.trim());
      const values = raw.map(Number);

      const [b, m, n] = values;

      if (
        raw.some(v => v === "") ||
        !values.every(Number.isSafeInteger) ||
        b === 0 ||
        Math.abs(b) > 1000000 ||
        m < 1 ||
        n < 1 ||
        m > 100 ||
        n > 100 ||
        m * n > 1000
      ) {
        return null;
      }

      return { b, m, n };
    }

    function repeatedPower(b, m, n) {
      const shown = Math.min(n, 15);
      const parts = [];

      for (let i = 0; i < shown; i++) {
        parts.push(
          "(" + b + "<sup>" + m + "</sup>)"
        );
      }

      let text = parts.join(" × ");

      if (n > 15) {
        text += " × ... (" + n + " groups altogether)";
      }

      return text;
    }

    function clearFeedback() {
      get("br-answer").value = "";

      get("br-feedback").textContent = "";
      get("br-feedback").className = "feedback";

      get("br-rule-feedback").textContent = "";
      get("br-rule-feedback").className = "feedback";

      box.querySelectorAll(
        'input[name="br-rule"]'
      ).forEach(radio => {
        radio.checked = false;
      });
    }

    function explore() {
      clearFeedback();

      current = readInputs();

      const output = get("br-expansion");

      if (!current) {
        output.innerHTML = `
          <p class="error">
            Enter a non-zero whole-number base and
            positive integer indices from 1 to 100.
            Their product must not exceed 1000.
          </p>
        `;
        return;
      }

      const { b, m, n } = current;

      const result = m * n;

      output.innerHTML = `
        <div class="expansion">

          <p><strong>Selected expression:</strong></p>

          <div class="math">
            (${b}<sup>${m}</sup>)<sup>${n}</sup>
          </div>

          <p>
            <strong>Expand the outer power:</strong>
          </p>

          <p>${repeatedPower(b, m, n)}</p>

          <p>
            <strong>Apply the multiplication law:</strong>
          </p>

          <p>
            There are ${n} groups, each containing
            ${m} factors of ${b}.
          </p>

          <p>
            Total factors:
            ${m} × ${n} = ${result}
          </p>

          <p>
            <strong>Resulting expression:</strong>
          </p>

          <div class="math">
            ${b}<sup>${result}</sup>
          </div>

          <p>
            What operation connects the two original
            indices to the resulting index?
          </p>

        </div>
      `;
    }

    function checkAnswer() {
      const feedback = get("br-feedback");

      if (!current) {
        feedback.textContent =
          "Enter valid powers and click Explore Powers.";
        feedback.className = "feedback error";
        return;
      }

      const raw = get("br-answer").value.trim();
      const response = Number(raw);

      if (raw === "" || !Number.isSafeInteger(response)) {
        feedback.textContent =
          "Enter a whole-number index.";
        feedback.className = "feedback error";
        return;
      }

      const correct = current.m * current.n;

      if (response === correct) {
        feedback.textContent =
          "Correct! " + current.m + " × " +
          current.n + " = " + correct +
          ". The indices are multiplied.";

        feedback.className = "feedback success";
      } else {
        feedback.textContent =
          "Not quite. Multiply the inner index by " +
          "the outer index: " +
          current.m + " × " + current.n +
          " = " + correct + ".";

        feedback.className = "feedback error";
      }
    }

    function checkRule() {
      const selected = box.querySelector(
        'input[name="br-rule"]:checked'
      );

      const feedback = get("br-rule-feedback");

      if (!selected) {
        feedback.textContent = "Select an answer first.";
        feedback.className = "feedback error";
        return;
      }

      if (selected.value === "multiply") {
        feedback.textContent =
          "Excellent! You discovered the law: " +
          "(aᵐ)ⁿ = aᵐⁿ.";

        feedback.className = "feedback success";
      } else {
        feedback.textContent =
          "Try again. Count the groups and the " +
          "number of factors in each group.";

        feedback.className = "feedback error";
      }
    }

    function newExample() {
      const bases = [2, 3, 4, 5, 6, 7, 8, 9, 10];

      get("br-base").value =
        bases[Math.floor(Math.random() * bases.length)];

      get("br-inner").value =
        Math.floor(Math.random() * 8) + 1;

      get("br-outer").value =
        Math.floor(Math.random() * 8) + 1;

      explore();
    }

    get("br-explore").addEventListener("click", explore);
    get("br-check").addEventListener("click", checkAnswer);
    get("br-rule-check").addEventListener("click", checkRule);
    get("br-new").addEventListener("click", newExample);

    explore();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startActivity);
  } else {
    startActivity();
  }
})();