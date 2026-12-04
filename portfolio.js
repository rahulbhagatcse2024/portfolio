const emailAddress = document.getElementById("contact-email");
const contactForm = document.getElementById("contact-form");
const senderName = document.getElementById("sender-name");
const senderMessage = document.getElementById("sender-message");
const draftStatus = document.getElementById("draft-status");
const draftLink = document.getElementById("draft-link");

contactForm.hidden = false;

contactForm.addEventListener("input", (event) => {
  event.target.setCustomValidity("");
  draftLink.hidden = true;
  draftStatus.textContent = "";
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  for (const [field, label] of [[senderName, "your name"], [senderMessage, "a message"]]) {
    if (!field.value.trim()) {
      field.setCustomValidity("Enter " + label + ".");
      field.reportValidity();
      return;
    }
  }

  const fields = new FormData(contactForm);
  const name = senderName.value.trim();
  const replyTo = fields.get("senderEmail").trim();
  const subject = fields.get("messageSubject").trim() || "Portfolio enquiry from " + name;
  const body = [senderMessage.value.trim(), "", name, replyTo].join("\r\n");

  draftLink.href = emailAddress.href
    + "?subject=" + encodeURIComponent(subject)
    + "&body=" + encodeURIComponent(body);
  draftLink.hidden = false;
  draftStatus.textContent = "Review and send your message in your email app.";
  draftLink.click();
});

{
  const walkthrough = document.getElementById("handoff-demo");
  const track = [...document.querySelectorAll("#handoff-track li")];
  const title = document.getElementById("handoff-title");
  const guide = document.getElementById("handoff-guide");
  const taskField = document.getElementById("handoff-task-field");
  const task = document.getElementById("handoff-task");
  const checkField = document.getElementById("handoff-check-field");
  const check = document.getElementById("handoff-check");
  const output = document.getElementById("handoff-output");
  const outputLabel = document.getElementById("handoff-output-label");
  const outputPanel = output.closest(".handoff-output");
  const next = document.getElementById("handoff-next");
  const reset = document.getElementById("handoff-reset");
  const sampleWorkspace = {
    changedFile: "src/auth.ts",
    decision: "Keep the session format"
  };
  const stages = [
    {
      title: "Capture the working state",
      guide: "Change the next task, then capture it with the sample Git change.",
      action: "Capture snapshot",
      result: "Sample workspace"
    },
    {
      title: "Validate the snapshot",
      guide: "Check that the snapshot contains a changed file, a decision, and a next task.",
      action: "Validate snapshot",
      result: "Snapshot captured"
    },
    {
      title: "Run the preflight checks",
      guide: "Choose a sample test outcome to see whether the handoff can proceed.",
      action: "Run checks",
      result: "Snapshot validated"
    },
    {
      title: "Hand off to the next assistant",
      guide: "The proposed server would now make the snapshot available through MCP.",
      action: "Hand off snapshot",
      result: "Preflight checks passed"
    },
    {
      title: "The next assistant can resume",
      guide: "The handoff tells the assistant where to look and what to do next.",
      action: "Start again",
      result: "Handoff complete"
    }
  ];

  let stage = 0;
  let blocked = false;
  let snapshot;

  function renderHandoff() {
    const current = stages[stage];
    const samples = [
      "Modified: " + sampleWorkspace.changedFile + "\nDecision: " + sampleWorkspace.decision,
      JSON.stringify(snapshot, null, 2),
      "Zod / JSON Schema: required fields present\nSnapshot is ready for preflight.",
      "Tree-sitter: no syntax errors\nDocker: tests passed",
      snapshot && "MCP snapshot received\nChanged file: " + snapshot.changedFile
        + "\nDecision: " + snapshot.decision + "\nNext task: " + snapshot.nextTask
    ];

    title.textContent = current.title;
    guide.textContent = current.guide;
    next.textContent = blocked ? "Retry checks" : current.action;
    reset.hidden = stage === 0 || stage === track.length;
    taskField.hidden = task.disabled = stage !== 0;
    checkField.hidden = check.disabled = stage !== 2;
    outputPanel.dataset.state = blocked ? "blocked" : "ready";
    outputLabel.textContent = blocked ? "Checks failed. Handoff paused." : current.result;
    output.textContent = blocked
      ? "Tree-sitter: no syntax errors\nDocker: one test failed\nThe snapshot is still available. Choose a passing result and retry the checks."
      : samples[stage];

    track.forEach((item, index) => {
      const active = index === stage;
      const state = index < stage ? "complete" : active ? (blocked ? "blocked" : "current") : "waiting";
      item.dataset.state = state;
      item.querySelector("span").textContent = { complete: "Done", blocked: "Blocked", current: "Current", waiting: "Waiting" }[state];
      if (active) {
        item.setAttribute("aria-current", "step");
      } else {
        item.removeAttribute("aria-current");
      }
    });
  }

  function resetHandoff() {
    walkthrough.reset();
    stage = 0;
    blocked = false;
    snapshot = undefined;
    renderHandoff();
    task.focus();
  }

  walkthrough.addEventListener("submit", (event) => {
    event.preventDefault();
    if (stage === track.length) {
      resetHandoff();
      return;
    }

    if (stage === 0) {
      snapshot = { ...sampleWorkspace, nextTask: task.value.trim() };
    }

    blocked = stage === 2 && check.value === "fail";
    if (!blocked) {
      stage += 1;
    }
    renderHandoff();
    next.focus();
  });

  reset.addEventListener("click", resetHandoff);
  renderHandoff();
  walkthrough.hidden = false;
}
