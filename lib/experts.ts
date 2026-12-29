// Only sent with a saved receipt. Reference points are not scored entries.
export const experts = [
  {
    n: 4,
    who: "Gary Marcus and Miles Brundage",
    kind: "Opposing bets",
    detail:
      "Brundage took the side that AI could do eight tasks. Marcus took the other side. Their wager gives no individual probabilities.",
    url: "https://garymarcus.substack.com/p/where-will-ai-be-at-the-end-of-2027",
    match: "bet",
  },
  {
    n: 8,
    who: "Forecasting Research Institute",
    kind: "Model ensemble · 25 Dec 2026",
    detail:
      "The institute’s ensemble of AI models gave a 30.33% chance to this same rapid rise. This is a dated model forecast, separate from the human leaderboard.",
    url: "https://rsi.forecastingresearch.org/",
    match: "number",
  },
  {
    n: 10,
    who: "Mustafa Suleyman and James Landay",
    kind: "Opposing views",
    detail:
      "Suleyman expects open models to lose ground. Stanford’s Landay expects them to get closer. The six-month threshold is ours. A gap could narrow and still exceed it.",
    url: "https://x.com/mustafasuleyman/status/2137942334503370810",
    match: "gap",
    second:
      "https://hai.stanford.edu/news/what-will-happen-in-ai-in-2027-eight-predictions-from-stanford-hai-experts",
  },
  {
    n: 11,
    who: "Epoch AI",
    kind: "Trend projection",
    detail:
      "Epoch’s estimate centred on mid-2027, with a range from May to November. That range describes timing. Our July cutoff tests the middle of that window.",
    url: "https://epoch.ai/data-insights/laptop-open-models-eci-gap",
  },
  {
    n: 13,
    who: "Mustafa Suleyman",
    kind: "Shipment forecast",
    detail:
      "Suleyman expects at least 100,000 humanoids to ship. A shipment counts even if the robot never displaces a worker.",
    url: "https://x.com/mustafasuleyman/status/2137942334503370810",
    match: "yes",
  },
  {
    n: 14,
    who: "Elon Musk",
    kind: "Company target",
    detail:
      "Musk targeted customer deliveries by the end of 2027. The challenge requires a paid transaction with an outside customer.",
    url: "https://www.businessinsider.com/tesla-starts-producing-optimus-robots-at-its-fremont-factory-2026-10",
  },
  {
    n: 15,
    who: "Sam Altman",
    kind: "Interview",
    detail:
      "Altman expected an OpenAI humanoid demonstration in 2027. He allowed several more years for widespread use. We added the autonomous task requirement.",
    url: "https://fortune.com/2026/09/15/sam-altman-openai-ai-safety-pause-trump-xi/",
  },
  {
    n: 16,
    who: "Waymo",
    kind: "Launch plan",
    detail:
      "Waymo plans fully autonomous rides for the public in Tokyo in 2027, subject to approvals. We also require a paying passenger.",
    url: "https://waymo.com/blog/2026/09/opening-tokyo-in-2027-with-nihon-kotsu-go/",
  },
  {
    n: 3,
    who: "Mustafa Suleyman",
    kind: "Related forecast",
    detail:
      "Suleyman expects most computer-based professional tasks to be automatable by August. We chose an 80% project benchmark. It covers a narrower set of work.",
    url: "https://x.com/mustafasuleyman/status/2137942334503370810",
  },
  {
    n: 5,
    who: "Daniel Kokotajlo and Eli Lifland",
    kind: "AI Futures Project",
    detail:
      "Their team expects superhuman AI researchers in 2027 if development continues without a major deliberate slowdown. Our 20% threshold measures adoption inside one lab, a different question.",
    url: "https://blog.aifutures.org/p/q35-timelines-update-looks-like-the",
  },
  {
    n: 6,
    who: "Sam Altman and Jakub Pachocki",
    kind: "Research plan",
    detail:
      "They see a significant share of research being done alongside AI as possible by March 2028. Our question asks about research decisions specifically, three months earlier.",
    url: "https://openai.com/index/built-to-benefit-everyone-our-plan/",
  },
  {
    n: 21,
    who: "Mustafa Suleyman",
    kind: "Related forecast",
    detail:
      "He expects agents to earn income and pay for their own compute in 2027. We added the 90 days and $10,000 minimum to test whether that can last.",
    url: "https://x.com/mustafasuleyman/status/2137942334503370810",
  },
  {
    n: 22,
    who: "Mustafa Suleyman",
    kind: "Related forecast",
    detail:
      "He anticipates a serious loss of control involving agents that are difficult to remove. The one-hour test is our definition of persistence.",
    url: "https://x.com/mustafasuleyman/status/2137942334503370810",
  },
  {
    n: 23,
    who: "Geoffrey Hinton",
    kind: "Risk forecast",
    detail:
      "Hinton warned of a major incident such as a widespread power outage. He gave no exact duration or population threshold. The challenge sets both.",
    url: "https://www.theguardian.com/uk-news/2026/nov/03/ai-godfather-geoffrey-hinton-better-off-without-ai",
  },
  {
    n: 24,
    who: "Anthropic",
    kind: "Earlier experiment",
    detail:
      "Anthropic tested a 14-day waiting period. Our 30-day test asks whether a major lab goes further. The pilot was a past event, not a forecast.",
    url: "https://www.anthropic.com/news/piloting-a-speed-limit",
  },
  {
    n: 27,
    who: "Dario Amodei and Russ Altman",
    kind: "Different expectations",
    detail:
      "Amodei sees a potential breakthrough year for medicine. Stanford’s Russ Altman expects incremental progress in biology. Neither specified the study design in our question.",
    url: "https://www.axios.com/2026/12/15/dario-amodei-anthropic-2027-ai-warning",
    match: "science",
    second:
      "https://hai.stanford.edu/news/what-will-happen-in-ai-in-2027-eight-predictions-from-stanford-hai-experts",
  },
  {
    n: 28,
    who: "Demis Hassabis",
    kind: "Earlier target",
    detail:
      "Hassabis previously targeted the end of 2026 for first human trials. Our question gives the project an additional six months.",
    url: "https://www.investing.com/news/stock-market-news/googlebacked-ai-drug-discovery-startup-isomorphic-labs-delays-clinical-trial-timeline-4456134",
  },
  {
    n: 29,
    who: "Mustafa Suleyman",
    kind: "Related forecast",
    detail:
      "He expects an international pause with limits tied to safety milestones. We require an agreement that explicitly includes Washington and Beijing.",
    url: "https://x.com/mustafasuleyman/status/2137942334503370810",
  },
  {
    n: 30,
    who: "Mustafa Suleyman",
    kind: "Related forecast",
    detail:
      "He expects the first real use of the channel in 2027. We require public confirmation, so an undisclosed exchange would not count.",
    url: "https://x.com/mustafasuleyman/status/2137942334503370810",
  },
  {
    n: 32,
    who: "Mustafa Suleyman",
    kind: "Policy debate",
    detail:
      "He expects a contentious debate over taxing AI. Our test goes further and asks whether a bill wins a full chamber vote.",
    url: "https://x.com/mustafasuleyman/status/2137942334503370810",
  },
  {
    n: 36,
    who: "Mustafa Suleyman",
    kind: "Related forecast",
    detail:
      "He expects a political movement for AI rights. A bill protecting a model’s own interests is one specific sign of that movement. His own opposition is separate from his prediction.",
    url: "https://x.com/mustafasuleyman/status/2137942334503370810",
  },
];
