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

{
  const preview = document.getElementById("localsathi-preview");
  const langSwitch = document.getElementById("ls-lang-switch");
  const langButtons = [...document.querySelectorAll("#ls-lang-switch .lang-toggle")];
  const tabList = document.getElementById("ls-tabs");
  const tabs = [...document.querySelectorAll("#ls-tabs [role='tab']")];
  const panel = document.getElementById("ls-preview-panel");
  const title = document.getElementById("ls-preview-title");
  const guide = document.getElementById("ls-preview-guide");
  const routeLabel = document.getElementById("ls-preview-route");
  const body = document.getElementById("ls-preview-body");
  const nextButton = document.getElementById("ls-preview-next");
  const extLink = document.getElementById("ls-preview-link");

  if (preview && langSwitch && tabList && panel && tabs.length) {
    const viewOrder = ["jobs", "workers", "dashboards", "support"];
    const views = {
      jobs: {
        en: {
          tabTitle: "Jobs",
          tabMeta: "Filter openings",
          title: "Search factory & workshop jobs",
          guide: "Filter open roles across Pithampur sectors by trade, job type, and experience.",
          routeLabel: "Route: /jobs · English UI",
          output: "Trades: CNC Operator · Welder · ITI Fitter\nAreas: Sector 1–3, Pithampur · Sagore · Rau · Mhow\nFilters: Job type, minimum experience, urgent hiring",
          linkText: "Open /jobs",
          href: "https://localsathii.in/jobs",
          nextLabel: "Next: Workers"
        },
        hi: {
          tabTitle: "काम खोजें",
          tabMeta: "भर्ती फ़िल्टर",
          title: "फ़ैक्टरी और वर्कशॉप में काम खोजें",
          guide: "पीथमपुर और आस-पास के इलाकों में काम, अनुभव और प्रकार के आधार पर नौकरी फ़िल्टर करें।",
          routeLabel: "रूट: /jobs · हिन्दी UI",
          output: "काम: CNC ऑपरेटर · वेल्डर · ITI फिटर\nइलाके: सेक्टर 1–3, पीथमपुर · सागौर · राऊ · महू\nफ़िल्टर: काम का प्रकार, अनुभव, तुरंत भर्ती",
          linkText: "/jobs खोलें",
          href: "https://localsathii.in/jobs",
          nextLabel: "आगे: कामगार"
        }
      },
      workers: {
        en: {
          tabTitle: "Workers",
          tabMeta: "Skill directory",
          title: "Browse the worker directory",
          guide: "Employers look up available tradespeople by machine experience and invite them to apply.",
          routeLabel: "Route: /workers · English UI",
          output: "Trades: Lathe Operator · Electrician · Quality Inspector\nProfiles: Trade, years of experience, listed machines\nAction: Invite available workers to open job postings",
          linkText: "Open /workers",
          href: "https://localsathii.in/workers",
          nextLabel: "Next: Dashboards"
        },
        hi: {
          tabTitle: "कामगार",
          tabMeta: "हुनर सूची",
          title: "उपलब्ध कामगार सूची देखें",
          guide: "कंपनियां मशीन के अनुभव और काम के हिसाब से कामगार खोजकर सीधे निमंत्रण भेज सकती हैं।",
          routeLabel: "रूट: /workers · हिन्दी UI",
          output: "काम: लेथ ऑपरेटर · इलेक्ट्रिशियन · गुणवत्ता निरीक्षक\nप्रोफ़ाइल: हुनर, अनुभव के साल, मशीन की जानकारी\nकार्रवाई: खुली भर्ती के लिए आवेदन का निमंत्रण भेजें",
          linkText: "/workers खोलें",
          href: "https://localsathii.in/workers",
          nextLabel: "आगे: डैशबोर्ड"
        }
      },
      dashboards: {
        en: {
          tabTitle: "Dashboards",
          tabMeta: "Track & invite",
          title: "Separate worker & employer dashboards",
          guide: "Role-based accounts keep applications, invitations, open jobs, and completed hires organized.",
          routeLabel: "Route: /dashboard · English UI",
          output: "Worker view: Matching jobs, applications, invitations\nEmployer view: Open postings, pending invites, hires\nSign-in: Email/password or Google OAuth",
          linkText: "Open sign-in",
          href: "https://localsathii.in/sign-in",
          nextLabel: "Next: Support"
        },
        hi: {
          tabTitle: "डैशबोर्ड",
          tabMeta: "आवेदन व भर्ती",
          title: "कामगार और नियोक्ता के अलग डैशबोर्ड",
          guide: "खाते के प्रकार के अनुसार आवेदन, निमंत्रण, खुली भर्तियाँ और पूरी हुई भर्तियाँ एक जगह दिखती हैं।",
          routeLabel: "रूट: /dashboard · हिन्दी UI",
          output: "कामगार: मिलते-जुलते काम, आवेदन और निमंत्रण\nनियोक्ता: खुली भर्ती पोस्ट, भेजे गए निमंत्रण, भर्तियाँ\nलॉग इन: ईमेल/पासवर्ड या Google साइन-इन",
          linkText: "साइन-इन खोलें",
          href: "https://localsathii.in/sign-in",
          nextLabel: "आगे: सहायता"
        }
      },
      support: {
        en: {
          tabTitle: "Support",
          tabMeta: "Built-in guide",
          title: "In-app help & hiring updates",
          guide: "A support drawer answers common worker and employer questions alongside local hiring notices.",
          routeLabel: "Route: /updates · English UI",
          output: "Quick topics: Applying, contact privacy, ratings\nUpdates feed: New openings and hiring notices\nPolicies: About, Terms, Privacy, Legal & Grievances",
          linkText: "Open /updates",
          href: "https://localsathii.in/updates",
          nextLabel: "Back to Jobs"
        },
        hi: {
          tabTitle: "सहायता",
          tabMeta: "त्वरित उत्तर",
          title: "ऐप में सहायता और भर्ती की खबरें",
          guide: "सहायता ड्रॉअर और भर्ती सूचना पेज से आवेदन, संपर्क गोपनीयता और नई भर्तियों की जानकारी मिलती है।",
          routeLabel: "रूट: /updates · हिन्दी UI",
          output: "मुख्य विषय: आवेदन प्रक्रिया, संपर्क गोपनीयता, रेटिंग\nअपडेट्स: पीथमपुर के आस-पास नई भर्तियाँ और सूचनाएं\nनीतियाँ: परिचय, शर्तें, गोपनीयता और शिकायतें",
          linkText: "/updates खोलें",
          href: "https://localsathii.in/updates",
          nextLabel: "काम खोजें पर लौटें"
        }
      }
    };

    let activeView = "jobs";
    let activeLang = "en";

    function renderPreview() {
      const content = views[activeView][activeLang];
      const activeTab = tabs.find((tab) => tab.dataset.view === activeView);

      tabs.forEach((tab) => {
        const copy = views[tab.dataset.view][activeLang];
        const selected = tab.dataset.view === activeView;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        tab.querySelector("strong").textContent = copy.tabTitle;
        tab.querySelector("span").textContent = copy.tabMeta;
      });

      langButtons.forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.lang === activeLang));
      });

      if (activeTab) {
        panel.setAttribute("aria-labelledby", activeTab.id);
      }
      panel.lang = activeLang;
      title.textContent = content.title;
      guide.textContent = content.guide;
      routeLabel.textContent = content.routeLabel;
      body.textContent = content.output;
      nextButton.textContent = content.nextLabel;
      extLink.textContent = content.linkText;
      extLink.href = content.href;
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activeView = tab.dataset.view;
        renderPreview();
      });
    });

    tabList.addEventListener("keydown", (event) => {
      const currentIndex = viewOrder.indexOf(activeView);
      const offsets = { ArrowRight: 1, ArrowLeft: -1 };
      let nextIndex = -1;

      if (event.key in offsets) {
        nextIndex = (currentIndex + offsets[event.key] + viewOrder.length) % viewOrder.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = viewOrder.length - 1;
      }

      if (nextIndex >= 0) {
        event.preventDefault();
        activeView = viewOrder[nextIndex];
        renderPreview();
        tabs[nextIndex].focus();
      }
    });

    langButtons.forEach((button) => {
      button.addEventListener("click", () => {
        activeLang = button.dataset.lang;
        renderPreview();
      });
    });

    nextButton.addEventListener("click", () => {
      const nextIndex = (viewOrder.indexOf(activeView) + 1) % viewOrder.length;
      activeView = viewOrder[nextIndex];
      renderPreview();
    });

    langSwitch.hidden = false;
    nextButton.hidden = false;
    renderPreview();
  }
}
