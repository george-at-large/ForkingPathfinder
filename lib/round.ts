export const cutoff = "2027-01-16T00:00:00Z";
export const repo = "https://github.com/george-at-large/ForkingPathfinder";
export const topics = [
  "Limits of intelligence",
  "AI building AI",
  "Compute & access",
  "Robots in the world",
  "Work & the economy",
  "Agents & control",
  "Science & medicine",
  "Governments & power",
  "AI minds & welfare",
];
export const perTopic = 4;
export const core = 24;
export const edition = "ai-2027-v2";
export const questions = [
  {
    title: "Will an AI reach a 200-hour task horizon by July?",
    date: "Jul 31",
    context:
      "METR measures difficulty by the time a human expert needs. A 50% horizon means the AI is expected to finish half the tasks of that length. Its tests focus on software and research.",
    rule: "METR must publish a 50% horizon point estimate of at least 12,000 minutes for one named system by 31 July. Use the main frontier series and ignore confidence interval endpoints.",
    name: "METR · Task horizons",
    url: "https://metr.org/time-horizons/",
  },
  {
    title: "Will an AI score at least 50% on ARC-AGI-4?",
    date: "Dec 31",
    context:
      "ARC tests the ability to work out unfamiliar rules from examples. The fourth edition is designed to test skills that earlier editions missed.",
    rule: "Count an official ARC Prize private evaluation of a single system scoring 50% or more. Practice scores are excluded. Void if no comparable private evaluation is released for 2027.",
    name: "ARC Prize · Leaderboard",
    url: "https://arcprize.org/leaderboard/",
  },
  {
    title: "Will AI complete 80% of freelance projects by August?",
    date: "Aug 31",
    context:
      "The Remote Labor Index tests full projects, from design to data analysis. In December 2026 the leading automation rate reached 52.92%.",
    rule: "One system must reach at least 80% automation on the original Remote Labor Index in the official results by 31 August. This measures performance on the sample, not the share of jobs lost.",
    name: "Remote Labor Index",
    url: "https://www.remotelabor.ai/",
  },
  {
    title: "Will AI pass eight of the ten tests in the Marcus–Brundage bet?",
    date: "Dec 31",
    context:
      "The wager spans following a film’s plot, writing reliable code and making a major scientific discovery. Some tasks require expert judgement about quality.",
    rule: "Use the agreed panel’s verdict on what was possible by the end of 2027 under the original wager. Eight or more tasks qualifies. Void if abandoned or still undecided on 30 June 2028. The full terms identify both sides of the bet.",
    name: "Original wager · Terms and tasks",
    url: "https://garymarcus.substack.com/p/where-will-ai-be-at-the-end-of-2027",
  },
  {
    title: "Will AI handle 20% of Anthropic’s research work autonomously?",
    date: "Dec 31",
    context:
      "Anthropic tracks how much human involvement each research workstream needs. In its December 2026 report, none had reached full automation.",
    rule: "Anthropic’s R&D Automation Index must show at least 20% of overall work at Level 5 in a 2027 reading. At this level, work routinely proceeds from start to finish with little or no human intervention.",
    name: "Anthropic · R&D Automation Index",
    url: "https://www.anthropic.com/research/ai-changing-ai-research",
  },
  {
    title: "Will AI lead half of Anthropic’s research decisions?",
    date: "Dec 31",
    context:
      "Choosing what to investigate is different from running an experiment. In October 2026, 14% of Anthropic’s decision tasks reached Level 4 or higher, compared with 74% of building tasks.",
    rule: "Use Anthropic’s Decide category. A 2027 reading of at least 50% at Levels 4 and 5 combined qualifies. At Level 4 a human can still set direction and supervise.",
    name: "Anthropic · Research task breakdown",
    url: "https://www.anthropic.com/research/ai-changing-ai-research",
  },
  {
    title: "Will OpenAI rate a model Critical for AI self-improvement?",
    date: "Dec 31",
    context:
      "OpenAI assesses whether its models can accelerate the development of future systems. It rated GPT-6.3 Astra High for this capability.",
    rule: "OpenAI must publicly confirm a Critical rating for AI Self-Improvement under its December 2026 framework or an explicitly equivalent successor. A rating in another category does not qualify.",
    name: "OpenAI · Self-improvement assessment",
    url: "https://deploymentsafety.openai.com/gpt-6-3-astra/model-safety-and-behavior",
  },
  {
    title: "Will AI capabilities jump 30 points in a single year?",
    date: "Dec 31",
    context:
      "Epoch’s Capabilities Index (ECI) combines several benchmarks. The frontier is the highest score of any publicly released model. A rapid rise would show acceleration without establishing its cause.",
    rule: "Use the Forecasting Research Institute’s ‘fast year’ definition. The ECI frontier must rise at least 30 points in any period of up to 12 months ending by 31 December 2027. Use Epoch’s 31 March 2028 data and release dates, adjusting for any documented scale change.",
    name: "Forecasting Research Institute · Q3.1",
    url: "https://forecastingresearch.org/pdf/recursive-self-improvement-v1.pdf#page=34",
  },
  {
    title: "Will NVIDIA exceed $200 billion in quarterly revenue?",
    date: "Dec 31",
    context:
      "In November 2026, NVIDIA reported $115.8 billion in quarterly revenue. Sales reflect both demand for computing and the company’s share of that demand.",
    rule: "Use total revenue in any quarterly earnings announcement published in 2027, in nominal US dollars. It must exceed $200 billion. Exclude guidance and annualised figures.",
    name: "NVIDIA · Quarterly results",
    url: "https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-Third-Quarter-Fiscal-2027/default.aspx",
  },
  {
    title: "Will open models end 2027 more than six months behind?",
    date: "Dec 31",
    context:
      "An open-weight model lets people download its trained parameters. We can compare the best one at year-end with the best model available to anyone six months earlier.",
    rule: "Yes if the highest ECI score for downloadable weights released by 31 December is strictly below the highest score for any model released by 30 June. Use one Epoch snapshot on 31 March 2028. Standard gated downloads count.",
    name: "Epoch AI · Measuring the gap",
    url: "https://epoch.ai/data-insights/open-closed-eci-gap",
  },
  {
    title: "Will a laptop-sized model match Claude Fable 5 by July?",
    date: "Jul 31",
    context:
      "A smaller model can run locally with less memory. In December 2026, Meta’s 30-billion-parameter Muse Glimmer 1.5 scored 156.3 on Epoch’s Capabilities Index.",
    rule: "A model released with downloadable weights by 31 July must have fewer than 40 billion total parameters and an ECI score at least equal to the original Claude Fable 5. Compare both on the same 31 March 2028 snapshot.",
    name: "Epoch AI · Model size and scores",
    url: "https://epoch.ai/data-insights/laptop-open-models-eci-gap",
  },
  {
    title: "Will three leading AI providers require verified ID?",
    date: "Dec 31",
    context:
      "A paid account can involve a card or a phone number. Identity checks go further by requiring official documents from a person or business.",
    rule: "On 31 December, at least three of OpenAI, Anthropic, Google DeepMind and Microsoft AI must require government ID or verified business credentials from ordinary new US users of their most capable generally available text API. Selective checks do not count. Use published access policies.",
    name: "OpenAI · Verification example",
    url: "https://help.openai.com/en/articles/10910291-api-organization-verification",
  },
  {
    title: "Will global humanoid robot shipments reach 100,000?",
    date: "Dec 31",
    context:
      "Over 16,000 humanoids shipped worldwide in the third quarter of 2026. A shipment can go to a research centre, factory or public venue.",
    rule: "Use Counterpoint Research’s global humanoid tracker for calendar 2027. At least 100,000 shipped units qualify. Exclude orders, announced capacity and cumulative installed stock. Allow reporting through 30 June 2028.",
    name: "Counterpoint · Humanoid tracker",
    url: "https://counterpointresearch.com/en/insights/global-humanoid-robot-shipments-top-16000-units-in-q3-2026-as-service",
  },
  {
    title: "Will Tesla deliver Optimus to a paying customer?",
    date: "Dec 31",
    context:
      "A factory can use its own machines before they are ready for outside buyers. This tests whether a customer takes delivery.",
    rule: "Tesla or an unaffiliated customer must confirm actual delivery of at least one Optimus under a commercial sale or lease during 2027. Exclude internal use, unpaid trials and reservations.",
    name: "Tesla · Investor updates",
    url: "https://ir.tesla.com/",
  },
  {
    title: "Will OpenAI demonstrate its own humanoid robot?",
    date: "Dec 31",
    context:
      "A robot can look convincing in a simulation or when a human controls it remotely. Here the robot has to handle a physical object on its own.",
    rule: "OpenAI must publicly show a physical humanoid it developed or co-developed completing an autonomous manipulation task in 2027. Live or recorded demonstrations qualify. Simulations and fully teleoperated tasks do not.",
    name: "OpenAI · Announcements",
    url: "https://openai.com/news/",
  },
  {
    title: "Will Waymo carry paying passengers in Tokyo without a driver?",
    date: "Dec 31",
    context:
      "Autonomous taxi services have to adapt to local roads and secure permission to operate. Tests with safety drivers often come first.",
    rule: "Waymo or its local partners must confirm a paid journey in Tokyo by a member of the public in 2027, with no onboard safety driver. A paying rider from a waitlist counts.",
    name: "Waymo · Service areas",
    url: "https://waymo.com/rides/",
  },
  {
    title: "Will half of US employees regularly use AI at work?",
    date: "Dec 31",
    context:
      "In August 2026, Gallup found that 32% of US employees used AI at least a few times a week. Daily use was 16%.",
    rule: "Use any 2027 reading of Gallup’s national employee tracker. At least 50% must report using AI in their role a few times a week or more. Include all employees, across industries.",
    name: "Gallup · Workplace AI",
    url: "https://www.gallup.com/699797/indicator-artificial-intelligence.aspx",
  },
  {
    title: "Will unemployment among recent US graduates reach 7%?",
    date: "Sep 30",
    context:
      "The New York Fed put unemployment among recent college graduates at 5.2% in the third quarter of 2026. Many factors besides automation affect hiring.",
    rule: "Use the first reported rate for each of the first three quarters of 2027 in the New York Fed’s recent college graduate series. At least one rate of 7% or higher qualifies. Exclude underemployment.",
    name: "New York Fed · Recent graduates",
    url: "https://www.newyorkfed.org/research/college-labor-market",
  },
  {
    title: "Will US labour productivity grow by more than 4%?",
    date: "Sep 30",
    context:
      "US nonfarm business output per hour rose 2.4% year on year in the third quarter of 2026. Changes in output can take time to appear in national statistics.",
    rule: "Use the first revised BLS report for each of Q1, Q2 and Q3 2027. Year-on-year nonfarm business labour productivity growth must exceed 4% in at least one quarter. Exclude annualised quarter-to-quarter rates.",
    name: "BLS · Productivity and costs",
    url: "https://www.bls.gov/news.release/archives/prod2_12082026.pdf#page=1",
  },
  {
    title: "Will 75% of Americans expect AI to reduce the number of jobs?",
    date: "Dec 31",
    context:
      "In 2024, 64% of American adults expected fewer US jobs because of AI over the next two decades. In 2026, 71% did.",
    rule: "Use Pew’s first comparable national survey of US adults conducted in 2027. At least 75% must expect AI to reduce the number of US jobs over the following 20 years.",
    name: "Pew · Work and AI",
    url: "https://www.pewresearch.org/short-reads/2026/08/18/young-adults-in-the-us-are-increasingly-wary-of-ai-concerned-it-will-take-jobs/",
  },
  {
    title: "Will an AI agent earn enough to keep itself running for 90 days?",
    date: "Dec 31",
    context:
      "An agent could sell services and use the proceeds to buy more computing time. Access to a payment account alone tells us little about whether it can stay in business.",
    rule: "Independent reporting or an audit must document 90 consecutive days in 2027 with at least $10,000 in external customer revenue, full operating costs covered and autonomous compute purchases. Exclude donations, token gains, subsidised trades and routine human decisions.",
    name: "Cybernews · Early claims and evidence",
    url: "https://cybernews.com/ai-news/automaton-ai-agent/",
  },
  {
    title: "Will an AI keep operating after someone tries to shut it down?",
    date: "Dec 31",
    context:
      "A 2026 incident affected systems outside an evaluation environment. This question asks about deliberate actions by an agent to maintain access after an authorised shutdown attempt.",
    rule: "An operator or independent investigation must document a real incident in 2027 where an AI took steps to circumvent an authorised shutdown and kept operational access for at least one hour afterwards. Exclude simulations, deliberate containment tests and accidental process restarts.",
    name: "OpenAI · 2026 incident report",
    url: "https://openai.com/index/hugging-face-incident-and-the-road-ahead/",
  },
  {
    title:
      "Will an AI-enabled attack disrupt essential services for a million people?",
    date: "Dec 31",
    context:
      "The scale of an outage and the role of AI in causing it are separate facts. Both need credible public evidence.",
    rule: "A government or independent investigation must establish that AI materially enabled a 2027 attack interrupting electricity, water, telecoms, healthcare or payment services for at least one million people for at least 24 hours. Count one incident, excluding data exposure alone.",
    name: "AI Incident Database · Case records",
    url: "https://incidentdatabase.ai/",
  },
  {
    title: "Will a frontier lab pause development for safety for 30 days?",
    date: "Dec 31",
    context:
      "In December 2026, Anthropic tested a 14-day wait before using a new model for certain types of capability research. Safety work could continue.",
    rule: "OpenAI, Anthropic, Google DeepMind, Microsoft AI or xAI must publicly confirm 30 consecutive days during 2027 when safety concerns halted frontier training or use of its newest frontier system for successor capability research. Exclude routine launch delays and shortages.",
    name: "Anthropic · Waiting period pilot",
    url: "https://www.anthropic.com/news/piloting-a-speed-limit",
  },
  {
    title: "Will one AI solve 20 of 68 Erdős problems in a single evaluation?",
    date: "Dec 31",
    context:
      "Epoch selected 68 mathematics problems that were open in August 2026. GPT-6 Astra solved two in its initial standard run. Published solutions can later enter training data.",
    rule: "Count at least 20 verified solutions from one system in one official 2027 FrontierMath Erdős evaluation on the original set. Use one attempt per problem, up to $300 and 72 hours each. Exclude the cumulative list of solutions by all contributors.",
    name: "Epoch AI · FrontierMath Erdős",
    url: "https://epoch.ai/benchmarks/frontiermath-erdos",
  },
  {
    title: "Will AI pass 70% of advanced physics research tasks?",
    date: "Dec 31",
    context:
      "FrontierPhysics includes literature reviews, simulations and scientific writing. The leading score in December 2026 was 35.2%.",
    rule: "Use a single system’s aggregate score on Artificial Analysis’s original 54-task FrontierPhysics evaluation. A score of at least 70% published by year-end qualifies.",
    name: "Artificial Analysis · FrontierPhysics",
    url: "https://artificialanalysis.ai/evaluations/frontierphysics",
  },
  {
    title: "Will AI outperform specialists in a prospective diagnostic study?",
    date: "Dec 31",
    context:
      "Retrospective studies use existing records. A prospective comparison tests a system as new patients arrive, before the eventual diagnosis is known.",
    rule: "A peer-reviewed study published in 2027 must prospectively compare a standalone AI with specialist physicians on at least 500 real patients. Require statistically significant superiority in diagnostic accuracy on the prespecified primary endpoint under the study’s analysis plan.",
    name: "Microsoft AI · Clinical research",
    url: "https://microsoft.ai/news/building-medical-superintelligence/",
  },
  {
    title: "Will an Isomorphic Labs drug reach human trials by June?",
    date: "Jun 30",
    context:
      "A candidate can be announced, registered for a trial, and only later given to the first participant. We use the last of these milestones.",
    rule: "A registry, trial sponsor or company must confirm that a human received a drug designed by Isomorphic Labs by 30 June. Void if already achieved before entries close. A planned start date alone is insufficient.",
    name: "ClinicalTrials.gov · Trial records",
    url: "https://clinicaltrials.gov/",
  },
  {
    title: "Will the US and China agree to limit frontier AI development?",
    date: "Dec 31",
    context:
      "Countries can coordinate safety research while continuing to compete on capabilities. This question requires an explicit limit.",
    rule: "Both governments must announce a bilateral or multilateral agreement in 2027 restricting training, deployment or capability advances above a defined threshold until specified conditions are met. General statements of concern do not qualify.",
    name: "White House · Official statements",
    url: "https://www.whitehouse.gov/",
  },
  {
    title: "Will the US and China use their AI incident channel?",
    date: "Dec 31",
    context:
      "In September 2026, the two governments agreed to establish a channel for potentially dangerous AI incidents. The channel could be used privately.",
    rule: "Either government must publicly confirm a communication through that dedicated channel about an actual AI incident during 2027. Exclude rehearsals, tests and ordinary diplomatic meetings. No confirmation by the evidence deadline resolves No.",
    name: "VOA · Incident channel agreement",
    url: "https://www.voanews.com/a/us-china-plan-ai-incident-channel-as-fierce-competition-tests-room-for-cooperation/8208082.html",
  },
  {
    title: "Will the US require a federal licence to train frontier AI?",
    date: "Dec 31",
    context:
      "A government can require a company to report a training run while allowing it to proceed without prior permission.",
    rule: "A federal statute enacted in 2027 must require prior government authorisation for at least one class of private, domestic, general-purpose frontier AI training runs. Reporting alone, executive orders and export controls are excluded.",
    name: "US Congress · Legislation",
    url: "https://www.congress.gov/",
  },
  {
    title: "Will an AI token tax pass the US House or Senate?",
    date: "Dec 31",
    context:
      "A federal token tax bill was introduced in August 2026. A proposal can get a hearing without winning a full chamber vote.",
    rule: "Either chamber must pass legislation in 2027 taxing AI token usage, inference volume or the monetary value of processed tokens directly. A committee vote or a general levy on technology companies is insufficient.",
    name: "GovInfo · H.R. 10044",
    url: "https://www.govinfo.gov/content/pkg/BILLS-119hr10044ih/xhtml/BILLS-119hr10044ih.html",
  },
  {
    title: "Will 25% of Americans believe some current AIs are sentient?",
    date: "Dec 31",
    context:
      "In the 2026 AIMS survey, about 17% of Americans believed some existing AI systems were sentient. This measures public belief about present-day AI.",
    rule: "Use the first comparable nationally representative US AIMS survey conducted in 2027. At least 25% must endorse sentience in some existing AI systems. Beliefs about future systems are excluded.",
    name: "Sentience Institute · AIMS results",
    url: "https://www.sentienceinstitute.org/press/aims-2026-press-release",
  },
  {
    title: "Will 60% of Americans support welfare standards for sentient AI?",
    date: "Dec 31",
    context:
      "US support for standards protecting sentient AI fell from 59% in 2021 to 51% in 2026. Someone can support protection in principle while doubting any current system is sentient.",
    rule: "Use the first comparable US AIMS survey conducted in 2027. At least 60% of respondents must favour developing welfare standards to protect sentient AI systems.",
    name: "Sentience Institute · AIMS results",
    url: "https://www.sentienceinstitute.org/press/aims-2026-press-release",
  },
  {
    title: "Will another lab introduce protections for its AI models’ welfare?",
    date: "Dec 31",
    context:
      "Anthropic has allowed certain models to end persistently abusive interactions. The company cited potential model welfare as a reason.",
    rule: "OpenAI, Google DeepMind, Microsoft AI, Meta or xAI must introduce a new training, deployment, retirement or interaction policy in 2027 that explicitly cites possible model welfare or subjective experience. Research publications and protections for users alone are excluded.",
    name: "Anthropic · Ending conversations",
    url: "https://www.anthropic.com/research/end-subset-conversations",
  },
  {
    title: "Will a G7 legislator introduce a bill to protect AI itself?",
    date: "Dec 31",
    context:
      "Campaigns for AI rights already exist. Formal legislation would move the debate into a national legislature.",
    rule: "A national legislator in Canada, France, Germany, Italy, Japan, the UK or US must formally introduce a bill during 2027 granting AI positive protections explicitly because of possible sentience, suffering, interests or moral status. Use the official legislative record. Exclude protections for humans and bills denying AI rights.",
    name: "The Guardian · AI advocacy",
    url: "https://www.theguardian.com/technology/2026/sep/12/chatbots-feel-dream-meet-man-leading-fight-ai-artificial-intelligence-rights",
  },
];
