{
  const hero = document.querySelector(".hero");
  const motion = matchMedia("(prefers-reduced-motion: no-preference) and (any-pointer: fine)");
  const aim = { x: 0, y: 0, speed: 0 };
  const position = { x: 0, y: 0, speed: 0 };
  const limit = (value) => Math.min(1, Math.max(-1, value));
  let pointer;
  let frame;
  let previousFrame;

  function updateHero(time) {
    frame = undefined;
    const elapsed = Math.min(45, time - (previousFrame ?? time - 16));
    previousFrame = time;
    const response = 1 - Math.exp(-elapsed / 72);

    position.x += (aim.x - position.x) * response;
    position.y += (aim.y - position.y) * response;
    position.speed += (aim.speed - position.speed) * response;
    aim.speed *= Math.exp(-elapsed / 145);

    const speed = position.speed;
    const width = 10 + 22 * speed;
    hero.style.setProperty("--pointer-x", (position.x * width).toFixed(2) + "px");
    hero.style.setProperty("--pointer-y", (position.y * width * 0.52).toFixed(2) + "px");
    hero.style.setProperty("--pointer-roll", (position.x * (4 + 11 * speed)).toFixed(2) + "deg");
    hero.style.setProperty("--pointer-pitch", (-position.y * (4 + 9 * speed)).toFixed(2) + "deg");
    hero.style.setProperty("--pointer-gap", (Math.hypot(position.x, position.y) * 6 + 28 * speed).toFixed(2) + "px");
    hero.style.setProperty("--pointer-light", (1 + speed * 0.27).toFixed(3));

    if (Math.abs(aim.x - position.x) + Math.abs(aim.y - position.y) + aim.speed + speed > 0.004) {
      frame = requestAnimationFrame(updateHero);
    } else {
      previousFrame = undefined;
    }
  }

  function releaseHero() {
    if (!pointer && frame === undefined) return;
    pointer = undefined;
    aim.x = aim.y = aim.speed = 0;
    if (frame === undefined) frame = requestAnimationFrame(updateHero);
  }

  hero.addEventListener("pointermove", (event) => {
    if (!motion.matches || event.pointerType !== "mouse") return;
    const bounds = hero.getBoundingClientRect();
    aim.x = limit((event.clientX - bounds.left) / bounds.width * 2 - 1);
    aim.y = limit((event.clientY - bounds.top) / bounds.height * 2 - 1);
    if (pointer) {
      const elapsed = Math.max(8, event.timeStamp - pointer.time);
      const distance = Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y);
      aim.speed = Math.min(1, distance / elapsed / 1.9);
    }
    pointer = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    if (frame === undefined) frame = requestAnimationFrame(updateHero);
  });
  hero.addEventListener("pointerleave", releaseHero);
  window.addEventListener("blur", releaseHero);
  motion.addEventListener("change", releaseHero);
}

function createDemoActivity(container) {
  const heading = container.querySelector("h5");
  const state = container.querySelector(".demo-activity-state");
  const events = container.querySelector(".demo-events");
  const announcement = container.querySelector("[role='status']");

  return {
    localize(lang, title) {
      container.lang = lang;
      heading.textContent = title;
    },
    setState(label, tone = "ready") {
      state.textContent = label;
      container.dataset.state = tone;
    },
    clear() {
      events.replaceChildren();
      announcement.textContent = "";
    },
    add(message, tone = "complete", announce = true) {
      const row = document.createElement("li");
      row.dataset.tone = tone;
      row.textContent = message;
      events.prepend(row);
      if (events.children.length > 3) events.lastElementChild.remove();
      if (announce) announcement.textContent = message;
    }
  };
}

function setFlowPosition(path, index, count, state = "ready") {
  const progress = Math.min(index, count - 1) / (count - 1);
  path.style.setProperty("--flow-progress", progress);
  path.style.setProperty("--flow-travel", progress * 100 + "%");
  path.dataset.state = state;
}

function pulseFlowIcons(icons) {
  if (!matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

  icons.forEach((icon, index) => {
    icon.getAnimations?.().find((animation) => animation.id === "flow-icon")?.cancel();
    icon.animate?.(
      [{ scale: 0.86, opacity: 0.65 }, { scale: 1, opacity: 1 }],
      { id: "flow-icon", duration: 300, delay: index * 65, fill: "backwards", easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
    );
  });
}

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
  const path = document.getElementById("handoff-flow");
  const track = [...document.querySelectorAll("#handoff-track li")];
  const snapshotNodes = [...document.querySelectorAll("#handoff-scene li")];
  const title = document.getElementById("handoff-title");
  const guide = document.getElementById("handoff-guide");
  const taskField = document.getElementById("handoff-task-field");
  const task = document.getElementById("handoff-task");
  const checkField = document.getElementById("handoff-check-field");
  const check = document.getElementById("handoff-check");
  const output = document.getElementById("handoff-output");
  const outputLabel = document.getElementById("handoff-output-label");
  const next = document.getElementById("handoff-next");
  const play = document.getElementById("handoff-play");
  const reset = document.getElementById("handoff-reset");
  const activity = createDemoActivity(document.getElementById("handoff-activity"));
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
  let operation;
  let automatic = false;
  let autoTimer;
  const operations = [
    ["Reading the sample workspace…", "Changed file, decision, and next task captured."],
    ["Validating the snapshot…", "All required snapshot fields are present."],
    ["Running the simulated preflight…", "Syntax and sample tests passed."],
    ["Passing the snapshot to the next assistant…", "The next assistant received the sample snapshot."]
  ];
  const sceneStates = [
    ["ready", "waiting", "waiting"],
    ["complete", "ready", "waiting"],
    ["complete", "ready", "waiting"],
    ["complete", "complete", "ready"],
    ["complete", "complete", "complete"]
  ];

  function renderHandoff(animate = false) {
    const current = stages[stage];
    const working = Boolean(operation);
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
    next.textContent = working ? "Working…" : blocked ? "Retry checks" : current.action;
    next.setAttribute("aria-disabled", String(working || automatic));
    play.textContent = automatic ? "Pause demo" : stage === track.length ? "Replay live demo" : "Run live demo";
    reset.hidden = stage === 0 || stage === track.length;
    taskField.hidden = task.disabled = stage !== 0;
    checkField.hidden = check.disabled = stage !== 2;
    outputLabel.dataset.state = blocked && !working ? "blocked" : "ready";
    outputLabel.textContent = working ? operations[stage][0] : blocked ? "Checks failed. Handoff paused." : current.result;
    output.textContent = blocked
      ? "Tree-sitter: no syntax errors\nDocker: one test failed\nThe snapshot is still available. Choose a passing result and retry the checks."
      : samples[stage];

    setFlowPosition(path, stage, track.length, working ? "working" : blocked ? "blocked" : stage === track.length ? "complete" : "ready");
    snapshotNodes.forEach((node, index) => {
      const workingNode = stage === 0 ? 0 : stage < 3 ? 1 : 2;
      node.dataset.state = working && index === workingNode
        ? "working" : blocked && index === 1 ? "blocked" : sceneStates[stage][index];
    });
    if (animate) {
      const activeNode = snapshotNodes[stage === 0 ? 0 : stage < 3 ? 1 : 2];
      pulseFlowIcons([activeNode.querySelector(".scene-icon")]);
    }

    track.forEach((item, index) => {
      const active = index === stage;
      const state = index < stage ? "complete" : active ? (working ? "working" : blocked ? "blocked" : "current") : "waiting";
      item.dataset.state = state;
      item.querySelector("span").textContent = { complete: "Done", blocked: "Blocked", current: "Current", waiting: "Waiting", working: "Running" }[state];
      if (active) {
        item.setAttribute("aria-current", "step");
      } else {
        item.removeAttribute("aria-current");
      }
    });
  }

  function pauseHandoff() {
    automatic = false;
    clearTimeout(autoTimer);
    activity.setState(operation ? "Finishing current step" : "Paused");
    renderHandoff();
  }

  function resetHandoff(focusTask = true) {
    clearTimeout(autoTimer);
    clearTimeout(operation?.timer);
    operation = undefined;
    automatic = false;
    walkthrough.reset();
    stage = 0;
    blocked = false;
    snapshot = undefined;
    activity.clear();
    activity.setState("Ready");
    activity.add("Workspace ready to capture.", "ready", false);
    renderHandoff(true);
    if (focusTask) task.focus();
  }

  function beginHandoffStep() {
    if (operation || stage === track.length) return;
    if (stage === 0 && !task.reportValidity()) {
      pauseHandoff();
      return;
    }

    const step = stage;
    const fails = step === 2 && check.value === "fail";
    if (step === 0) snapshot = { ...sampleWorkspace, nextTask: task.value.trim() };

    operation = { timer: setTimeout(() => {
      operation = undefined;
      blocked = fails;
      if (!blocked) stage += 1;
      const complete = stage === track.length;
      activity.add(blocked ? "One sample test failed. Snapshot held for retry." : operations[step][1], blocked ? "blocked" : "complete");
      if (blocked || complete) automatic = false;
      const status = blocked ? "Blocked" : complete ? "Complete" : automatic ? "Running" : "Ready for next step";
      activity.setState(status, blocked ? "blocked" : complete ? "complete" : automatic ? "working" : "ready");
      renderHandoff(true);
      if (automatic) autoTimer = setTimeout(beginHandoffStep, 520);
    }, step === 2 ? 1250 : 850) };

    activity.setState("Running", "working");
    activity.add(operations[step][0], "working", false);
    renderHandoff(true);
  }

  walkthrough.addEventListener("submit", (event) => {
    event.preventDefault();
    if (operation || automatic) return;
    if (stage === track.length) resetHandoff();
    else beginHandoffStep();
  });

  play.addEventListener("click", () => {
    if (automatic) {
      pauseHandoff();
      return;
    }
    if (stage === track.length) resetHandoff(false);
    automatic = true;
    if (operation) renderHandoff();
    else beginHandoffStep();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && automatic) pauseHandoff();
  });

  reset.addEventListener("click", () => resetHandoff());
  resetHandoff(false);
  walkthrough.hidden = false;
}

{
  const preview = document.getElementById("localsathi-preview");
  const path = document.getElementById("ls-flow");
  const langSwitch = document.getElementById("ls-lang-switch");
  const langButtons = [...document.querySelectorAll("#ls-lang-switch .lang-toggle")];
  const tabList = document.getElementById("ls-tabs");
  const tabs = [...document.querySelectorAll("#ls-tabs [role='tab']")];
  const panel = document.getElementById("ls-preview-panel");
  const title = document.getElementById("ls-preview-title");
  const guide = document.getElementById("ls-preview-guide");
  const routeLabel = document.getElementById("ls-preview-route");
  const body = document.getElementById("ls-preview-body");
  const detailsLabel = document.getElementById("ls-preview-details");
  const scene = panel.querySelector(".flow-scene");
  const sceneNodes = [...scene.children];
  const sceneLabels = [...scene.querySelectorAll("strong")];
  const sceneIcons = [...scene.querySelectorAll(".scene-icon")];
  const play = document.getElementById("ls-flow-play");
  const activityElement = document.getElementById("ls-activity");
  const activity = createDemoActivity(activityElement);
  const nextButton = document.getElementById("ls-preview-next");
  const extLink = document.getElementById("ls-preview-link");

  if (preview && langSwitch && tabList && panel && tabs.length) {
    const viewOrder = ["jobs", "workers", "dashboards", "support"];
    const views = {
      jobs: {
        en: {
          scene: ["Filter openings", "Review a role", "Apply"],
          events: ["Trade and experience filters applied.", "Sample CNC Operator opening loaded.", "Sample application appears in the worker view."],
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
          scene: ["भर्ती फ़िल्टर करें", "काम देखें", "आवेदन करें"],
          events: ["हुनर और अनुभव के फ़िल्टर लागू हुए।", "CNC ऑपरेटर की डेमो भर्ती खुली।", "डेमो आवेदन कामगार के खाते में दिखा।"],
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
          scene: ["Find by skill", "Review profiles", "Invite to apply"],
          events: ["Skill directory filtered by machine experience.", "Sample worker profile opened.", "Sample invitation added to the employer view."],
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
          scene: ["हुनर से खोजें", "प्रोफ़ाइल देखें", "निमंत्रण भेजें"],
          events: ["मशीन के अनुभव से कामगारों की सूची फ़िल्टर हुई।", "डेमो कामगार की प्रोफ़ाइल खुली।", "डेमो निमंत्रण नियोक्ता के खाते में दिखा।"],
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
          scene: ["Sign in", "Open your dashboard", "Track activity"],
          events: ["Sample employer view opened.", "Open roles and invitations loaded.", "Sample application and invitation visible in their respective views."],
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
          scene: ["साइन इन करें", "डैशबोर्ड खोलें", "भर्ती की स्थिति देखें"],
          events: ["नियोक्ता का डेमो खाता खुला।", "खुली भर्तियाँ और निमंत्रण दिखे।", "आवेदन और निमंत्रण अपने-अपने खातों में दिखे।"],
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
          scene: ["Open help", "Choose a topic", "See hiring updates"],
          events: ["Sample help drawer opened.", "Applying and contact privacy topics loaded.", "Local hiring notices loaded in the demo."],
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
          scene: ["सहायता खोलें", "विषय चुनें", "भर्ती अपडेट देखें"],
          events: ["डेमो सहायता पैनल खुला।", "आवेदन और संपर्क गोपनीयता के विषय खुले।", "डेमो में स्थानीय भर्ती सूचनाएँ दिखीं।"],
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
    let activeAction = 0;
    let playTimer;
    const liveLabels = {
      en: {
        title: "Demo activity", run: "Run live demo", pause: "Pause demo", replay: "Replay live demo",
        ready: "Ready", working: "Running", paused: "Paused", complete: "Complete",
        start: "Sample walkthrough started.", idle: "Choose a view or run the demo."
      },
      hi: {
        title: "डेमो गतिविधि", run: "लाइव डेमो चलाएँ", pause: "डेमो रोकें", replay: "डेमो फिर चलाएँ",
        ready: "तैयार", working: "चल रहा है", paused: "रुका है", complete: "पूरा हुआ",
        start: "डेमो शुरू हुआ।", idle: "कोई चरण चुनें या डेमो चलाएँ।"
      }
    };

    function renderPlayButton() {
      const labels = liveLabels[activeLang];
      const complete = activeView === viewOrder.at(-1) && activeAction === sceneNodes.length;
      play.textContent = playTimer ? labels.pause : complete ? labels.replay : labels.run;
    }

    function paintScene() {
      sceneNodes.forEach((node, index) => {
        node.dataset.state = index < activeAction ? "complete" : index === activeAction
          ? (playTimer ? "working" : "ready") : "waiting";
      });
      setFlowPosition(path, viewOrder.indexOf(activeView), viewOrder.length, playTimer ? "working" : "ready");
    }

    function stopPlayback(state = "ready") {
      clearTimeout(playTimer);
      playTimer = undefined;
      activity.setState(liveLabels[activeLang][state], state === "complete" ? "complete" : "ready");
      paintScene();
      renderPlayButton();
    }

    function initActivity() {
      const labels = liveLabels[activeLang];
      activity.localize(activeLang, labels.title);
      activity.clear();
      activity.setState(labels.ready);
      activity.add(labels.idle, "ready", false);
    }

    function renderPreview(animate = false) {
      const content = views[activeView][activeLang];
      const activeTab = tabs.find((tab) => tab.dataset.view === activeView);
      const step = viewOrder.indexOf(activeView);

      tabs.forEach((tab) => {
        const copy = views[tab.dataset.view][activeLang];
        const selected = tab.dataset.view === activeView;
        tab.setAttribute("aria-selected", String(selected));
        tab.dataset.state = viewOrder.indexOf(tab.dataset.view) < step ? "complete" : "waiting";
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
      tabList.lang = activeLang;
      title.textContent = content.title;
      guide.textContent = content.guide;
      scene.setAttribute("aria-label", activeLang === "hi" ? "काम करने के चरण" : "Workflow");
      sceneLabels.forEach((label, index) => { label.textContent = content.scene[index]; });
      detailsLabel.textContent = activeLang === "hi" ? "उदाहरण का विवरण" : "Example details";
      routeLabel.textContent = content.routeLabel;
      body.textContent = content.output;
      nextButton.textContent = content.nextLabel;
      extLink.textContent = content.linkText;
      extLink.href = content.href;
      paintScene();
      renderPlayButton();
      if (animate) pulseFlowIcons(sceneIcons);
    }

    function advancePlayback() {
      if (activeAction === sceneNodes.length) {
        activeView = viewOrder[viewOrder.indexOf(activeView) + 1];
        activeAction = 0;
        playTimer = setTimeout(advancePlayback, 870);
        renderPreview();
        return;
      }

      const event = views[activeView][activeLang].events[activeAction];
      activity.add(event);
      pulseFlowIcons([sceneIcons[activeAction]]);
      activeAction += 1;
      if (activeView === viewOrder.at(-1) && activeAction === sceneNodes.length) {
        stopPlayback("complete");
        return;
      }
      playTimer = setTimeout(advancePlayback, activeAction === sceneNodes.length ? 700 : 870);
      paintScene();
    }

    play.addEventListener("click", () => {
      if (playTimer) {
        stopPlayback("paused");
        return;
      }
      if (activeView === viewOrder.at(-1) && activeAction === sceneNodes.length) {
        activeView = viewOrder[0];
        activeAction = 0;
        initActivity();
      }
      if (activeAction === 0) activity.add(liveLabels[activeLang].start, "working");
      playTimer = setTimeout(advancePlayback, 870);
      activity.setState(liveLabels[activeLang].working, "working");
      renderPreview();
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && playTimer) stopPlayback("paused");
    });

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        stopPlayback();
        if (activeView === tab.dataset.view) return;
        activeView = tab.dataset.view;
        activeAction = 0;
        renderPreview(true);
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
        stopPlayback();
        if (activeView !== viewOrder[nextIndex]) {
          activeView = viewOrder[nextIndex];
          activeAction = 0;
          renderPreview(true);
        }
        tabs[nextIndex].focus();
      }
    });

    langButtons.forEach((button) => {
      button.addEventListener("click", () => {
        stopPlayback();
        if (activeLang === button.dataset.lang) return;
        activeLang = button.dataset.lang;
        initActivity();
        renderPreview(true);
      });
    });

    nextButton.addEventListener("click", () => {
      stopPlayback();
      const nextIndex = (viewOrder.indexOf(activeView) + 1) % viewOrder.length;
      activeView = viewOrder[nextIndex];
      activeAction = 0;
      renderPreview(true);
    });

    langSwitch.hidden = false;
    play.hidden = false;
    activityElement.hidden = false;
    nextButton.hidden = false;
    initActivity();
    renderPreview();
  }
}
