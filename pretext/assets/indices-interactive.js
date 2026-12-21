(function () {
  "use strict";

  function startActivity() {
    if (document.getElementById("indices-discovery")) return;

    const box = document.createElement("div");
    box.id = "indices-discovery";

    box.innerHTML = `
      <style>
        #indices-discovery {
          font-family: Arial, sans-serif;
          padding: 20px;
          margin: 10px auto;
          max-width: 750px;
          background: #f1f7ff;
          border: 1px solid #b5cce5;
          border-radius: 12px;
          color: #183153;
          box-sizing: border-box;
        }

        #indices-discovery * {
          box-sizing: border-box;
        }

        #indices-discovery .panel {
          background: white;
          padding: 15px;
          margin: 15px 0;
          border-radius: 8px;
          border: 1px solid #d5e2f0;
        }

        #indices-discovery label {
          display: block;
          margin: 12px 0 5px;
        }

        #indices-discovery input[type="number"] {
          width: 100%;
          max-width: 200px;
          padding: 10px;
          font-size: 16px;
          border: 1px solid #8999ad;
          border-radius: 6px;
        }

        #indices-discovery button {
          background: #155e9c;
          color: white;
          padding: 10px 15px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          margin: 10px 5px 5px 0;
        }

        #indices-discovery button:focus-visible,
        #indices-discovery input:focus-visible {
          outline: 3px solid #d18b00;
        }

        #indices-discovery .math {
          font-size: 22px;
          font-weight: bold;
          margin: 15px 0;
        }

        #indices-discovery .feedback {
          font-weight: bold;
          margin-top: 12px;
        }

        #indices-discovery .expansion {
          overflow-wrap: anywhere;
          line-height: 1.8;
        }

        @media (max-width: 500px) {
          #indices-discovery {
            padding: 10px;
          }

          #indices-discovery button {
            width: 100%;
          }
        }
      </style>

      <h2>Discover the Multiplication Law of Indices</h2>

      <p>
        Enter your own base and indices.
        Explore the pattern and discover the law.
      </p>

      <div class="panel">
        <h3>1. Explore Powers</h3>

        <label for="idx-base">Enter the base:</label>
        <input id="idx-base" type="number" value="2">

        <label for="idx-first">First index:</label>
        <input id="idx-first" type="number" value="3">

        <label for="idx-second">Second index:</label>
        <input id="idx-second" type="number" value="2">

        <button type="button" id="idx-explore">
          Explore Powers
        </button>

        <div id="idx-expansion"
             class="expansion"
             aria-live="polite"></div>
      </div>

      <div class="panel">
        <h3>2. Discover the Pattern</h3>

        <p>How many factors are there altogether?</p>

        <label for="idx-answer">Your answer:</label>
        <input id="idx-answer" type="number">

        <button type="button" id="idx-check">
          Check My Answer
        </button>

        <p id="idx-feedback"
           class="feedback"
           aria-live="polite"></p>
      </div>

      <div class="panel">
        <h3>3. Discover the Law</h3>

        <p>
          When multiplying powers with the same base,
          what happens to the indices?
        </p>

        <label>
          <input type="radio" name="idx-rule" value="add">
          Add the indices
        </label>

        <label>
          <input type="radio" name="idx-rule" value="multiply">
          Multiply the indices
        </label>

        <label>
          <input type="radio" name="idx-rule" value="subtract">
          Subtract the indices
        </label>

        <button type="button" id="idx-rule-check">
          Check Discovery
        </button>

        <p id="idx-rule-feedback"
           class="feedback"
           aria-live="polite"></p>
      </div>

      <button type="button" id="idx-new">
        Try Another Example
      </button>
    `;

    document.body.appendChild(box);

    const get = id => box.querySelector("#" + id);

    let current = null;

    function factors(base, count) {
      const shown = Math.min(count, 20);

      let text = Array(shown).fill(base).join(" × ");

      if (count > 20) {
        text += " × ... (" + count + " factors)";
      }

      return text;
    }

    function explore() {
      const fields = [
        get("idx-base"),
        get("idx-first"),
        get("idx-second")
      ];

      const raw = fields.map(field => field.value.trim());
      const values = raw.map(Number);

      const [b, m, n] = values;

      const valid =
        raw.every(value => value !== "") &&
        values.every(Number.isSafeInteger) &&
        b !== 0 &&
        m >= 1 &&
        n >= 1 &&
        m <= 1000 &&
        n <= 1000 &&
        m + n <= 1000;

      get("idx-answer").value = "";
      get("idx-feedback").textContent = "";
      get("idx-rule-feedback").textContent = "";

      box.querySelectorAll(
        'input[name="idx-rule"]'
      ).forEach(radio => radio.checked = false);

      if (!valid) {
        current = null;

        get("idx-expansion").textContent =
          "Enter a non-zero whole-number base and " +
          "positive integer indices. Each index and " +
          "their sum must not exceed 1000.";

        return;
      }

      current = { b, m, n };

      get("idx-expansion").innerHTML = `
        <p><strong>Expression:</strong></p>

        <div class="math">
          ${b}<sup>${m}</sup> ×
          ${b}<sup>${n}</sup>
        </div>

        <p><strong>First power:</strong></p>
        <p>${factors(b, m)}</p>

        <p><strong>Second power:</strong></p>
        <p>${factors(b, n)}</p>

        <p><strong>Combined factors:</strong></p>
        <p>${factors(b, m + n)}</p>

        <p>
          Count the factors and enter your answer below.
        </p>
      `;
    }

    function checkAnswer() {
      const feedback = get("idx-feedback");

      if (!current) {
        feedback.textContent =
          "Enter valid powers and click Explore Powers.";
        return;
      }

      const raw = get("idx-answer").value.trim();
      const response = Number(raw);

      if (raw === "" || !Number.isSafeInteger(response)) {
        feedback.textContent =
          "Please enter a whole-number answer.";
        return;
      }

      const correct = current.m + current.n;

      if (response === correct) {
        feedback.textContent =
          "Correct! " + current.m + " + " +
          current.n + " = " + correct +
          ". The indices are added.";

        feedback.style.color = "#176534";
      } else {
        feedback.textContent =
          "Not quite. Count the factors in both groups.";

        feedback.style.color = "#a12b20";
      }
    }

    function checkRule() {
      const selected = box.querySelector(
        'input[name="idx-rule"]:checked'
      );

      const feedback = get("idx-rule-feedback");

      if (!selected) {
        feedback.textContent = "Select an answer first.";
        return;
      }

      if (selected.value === "add") {
        feedback.textContent =
          "Excellent! You discovered the law: " +
          "aᵐ × aⁿ = aᵐ⁺ⁿ.";

        feedback.style.color = "#176534";
      } else {
        feedback.textContent =
          "Try again. Think about repeated multiplication.";

        feedback.style.color = "#a12b20";
      }
    }

    function newExample() {
      get("idx-base").value =
        Math.floor(Math.random() * 12) + 2;

      get("idx-first").value =
        Math.floor(Math.random() * 8) + 1;

      get("idx-second").value =
        Math.floor(Math.random() * 8) + 1;

      explore();
    }

    get("idx-explore").addEventListener("click", explore);
    get("idx-check").addEventListener("click", checkAnswer);
    get("idx-rule-check").addEventListener("click", checkRule);
    get("idx-new").addEventListener("click", newExample);

    explore();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startActivity);
  } else {
    startActivity();
  }
})();