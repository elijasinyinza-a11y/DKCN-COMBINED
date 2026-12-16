/**
 * DKCN News: written news stories.
 *
 * Stories come from two places and are shown together, newest first:
 * - the Sanity Studio ("DKCN News stories"), once the CMS is in use;
 * - the news desk list below, for stories prepared in the code.
 *
 * A desk story marked "candidate" is a suggestion waiting for the editor's
 * choice. Candidates show (labelled) on preview and local builds only, never on
 * the live site. Change `status` to "published" to put a story on the site.
 */
import { sanityFetch, type SanityImage } from "./sanity";
import type { RichText } from "./types";

export type NewsSection = "zambia" | "africa" | "world" | "business" | "church" | "community";

export const newsSections: { value: NewsSection; label: string }[] = [
  { value: "zambia", label: "Zambia" },
  { value: "africa", label: "Africa" },
  { value: "world", label: "World" },
  { value: "business", label: "Business and tech" },
  { value: "church", label: "Church" },
  { value: "community", label: "Community" },
];

export const newsSectionLabel = (s?: string) => newsSections.find((x) => x.value === s)?.label ?? "News";

export type NewsSource = { name: string; url?: string; date?: string };

/**
 * An openly licensed photo (Unsplash Licence) hotlinked from images.unsplash.com.
 * It illustrates the subject and is not a photo of the event, so it is captioned
 * "Illustrative photo" with the photographer's credit.
 */
export type NewsPhoto = {
  /** Base images.unsplash.com URL, without a query string. */
  src: string;
  alt: string;
  credit: string;
  /** The photo's page on Unsplash. */
  creditUrl: string;
};

/** The photo URL at a given size, cropped to fill. */
export function newsPhotoUrl(photo: NewsPhoto, width: number, height?: number) {
  const q = new URLSearchParams({ auto: "format", fit: "crop", q: "75", w: String(width) });
  if (height) q.set("h", String(height));
  return `${photo.src}?${q.toString()}`;
}

export type NewsStory = {
  _id: string;
  slug: string;
  title: string;
  /** Calendar day of the story (YYYY-MM-DD). */
  date: string;
  section: NewsSection;
  place?: string;
  byline?: string;
  summary: string;
  body?: RichText;
  image?: SanityImage;
  /** Illustrative photo for desk stories (CMS stories use `image`). */
  photo?: NewsPhoto;
  /** YouTube link when DKCN filmed the story: the video plays in place of the picture. */
  videoUrl?: string;
  /** Who made the video, when it is not DKCN's own, e.g. "Bloomberg Television on YouTube". */
  videoCredit?: string;
  sources?: NewsSource[];
  /** "perspective" is commentary and is labelled as opinion. */
  kind?: "news" | "perspective";
  /** Dated note shown at the foot of a story when it has been corrected. */
  correction?: string;
  /** True for a desk candidate shown only on preview builds. */
  candidate?: boolean;
};

type DeskStory = Omit<NewsStory, "_id" | "body" | "candidate"> & {
  status: "published" | "candidate";
  paragraphs: string[];
};

/** Live site only shows published stories; preview and local builds also show candidates. */
export const showNewsCandidates = process.env.VERCEL_ENV !== "production";

const desk = "DKCN News Desk";

export const newsDesk: DeskStory[] = [
  {
    status: "published",
    slug: "karislab-technologies-ocam-gold-caspa",
    title: "Karislab Technologies develops tools for workplace culture, leadership and strategy",
    date: "2026-12-16",
    section: "business",
    place: "Mufulira",
    byline: desk,
    summary:
      "A Mufulira technology company is developing strategic management, culture assessment and leadership assessment tools to help organisations understand their culture, grow their leaders and turn their plans into action.",
    paragraphs: [
      "A technology company based in Mufulira, Karislab Technologies Limited, is developing a set of tools to help organisations understand their culture, grow their leaders and turn their strategic plans into action. They cover three areas: culture assessment, leadership assessment and strategic management.",
      "The company describes its work as building intelligent platforms that strengthen how organisations lead, align and perform. Each of the three tools takes on one part of that work.",
      "The culture assessment tool looks at how staff and leaders experience their workplace. According to the company, it turns what they say into a clear verdict on which part of the culture to work on first, with three actions and a named owner for each. It is meant for public and private organisations, and it grew out of practice in the water sector.",
      "The leadership assessment tool is built on a framework for assessing leaders and growing them deliberately. It is designed to gather views on a leader from staff, the leader’s manager and peers, alongside the leader’s own rating, and to give the leader a report on where to grow next.",
      "The strategic management tool is about carrying out strategy. It links each goal in a strategic plan to the objectives, KPIs, budget lines and people that deliver it, and checks that nothing is missing. The work is organised in four areas: strategy, cascading goals, budget and performance.",
      "The tools draw on frameworks on leadership, organisational culture and strategy developed by Karislab’s founder, Elijah Sinyinza, an electrical engineer and author. His leadership framework is set out in his book Business Beyond the Strategic Plan.",
      "Disclosure: DKCN and Karislab Technologies have the same owner, Elijah Sinyinza. This story is based on the websites of Karislab and its products.",
    ],
    sources: [
      { name: "Karislab Technologies: Solutions", url: "https://karislab-technologies.vercel.app/solutions", date: "2026-12-16" },
      { name: "Karislab Technologies: About", url: "https://karislab-technologies.vercel.app/about", date: "2026-12-16" },
      { name: "Karislab culture assessment website", url: "https://ocam-2.vercel.app", date: "2026-12-16" },
      { name: "Karislab leadership assessment page", url: "https://ocam-2.vercel.app/gold", date: "2026-12-16" },
      { name: "Karislab strategic management website", url: "https://caspa-system.vercel.app", date: "2026-12-16" },
    ],
  },
  {
    status: "candidate",
    slug: "seven-arrested-after-plateau-attacks",
    title: "Seven arrested after attacks that killed more than 100 in Nigeria’s Plateau State",
    date: "2026-12-14",
    section: "africa",
    place: "Plateau State, Nigeria",
    byline: desk,
    summary:
      "Nigerian security agencies have arrested seven suspects over attacks on communities in Barkin Ladi between 2 and 5 December. No official death toll has been published.",
    paragraphs: [
      "Nigerian security agencies have arrested seven suspects, including an alleged mastermind, over attacks on communities in Barkin Ladi Local Government Area, Plateau State, between 2 and 5 December.",
      "The Department of State Services and the Nigeria Police Force made the arrests between 10 and 12 December in operations in Plateau and Bauchi States, Channels Television reported. Rifles and ammunition were reportedly recovered.",
      "No official death toll has been published. A local youth group, the Berom Youth Moulders Association, says more than 100 people were killed. The Christian advocacy group CSW reported at least 98 deaths in Plateau and said more than 2,000 homes, churches and food stores were burned, leaving thousands displaced.",
      "Vice President Kashim Shettima visited Plateau State on 11 December on President Bola Tinubu’s instruction. The President ordered a full investigation, more security deployment, the rebuilding of destroyed homes and relief supplies for displaced families.",
    ],
    sources: [
      { name: "Channels Television", url: "https://www.channelstv.com/2026/12/14/breaking-dss-police-arrest-seven-suspected-masterminds-of-barkin-ladi-attacks/", date: "2026-12-14" },
      { name: "Religion Unplugged (Baptist Press)", url: "https://religionunplugged.com/news/2026/12/9/christians-killed-in-nigeria-during-christmastime-massacre", date: "2026-12-09" },
    ],
  },
  {
    status: "published",
    slug: "unza-ai-innovation-centre",
    title: "UNZA to get a K8.7 million artificial intelligence innovation centre",
    date: "2026-12-15",
    section: "zambia",
    place: "Lusaka",
    byline: desk,
    summary:
      "Work is to begin on an AI innovation facility at the University of Zambia. Ministers say AI will be central to Zambia’s digital transformation.",
    paragraphs: [
      "Work is to begin on an Artificial Intelligence Innovation UniPod at the University of Zambia (UNZA), at a total cost of K8.7 million.",
      "The Zambia National Service (ZNS), which is to carry out the refurbishment, and the United Nations Development Programme (UNDP) have signed a letter of agreement for the work.",
      "Technology and Science Minister Felix Mutati said AI “will be central to the country’s digital transformation agenda.” He said Zambia has a National AI Strategy and is developing an AI policy and laws on safeguards. Higher Education Minister Douglas Syakalima urged researchers to build the human skills needed to guide AI, including critical thinking and ethics.",
      "UNZA Vice-Chancellor Professor Mundia Muya said the facility will strengthen teaching, research and community service.",
    ],
    sources: [{ name: "Lusaka Times", url: "https://www.lusakatimes.com/2026/12/15/zambia-to-invest-k8-7-million-in-unza-ai-hub/", date: "2026-12-15" }],
  },
  {
    status: "candidate",
    slug: "tabernacle-of-david-leaves-paogz",
    title: "Tabernacle of David leaves PAOGZ after Bishop Sakala is disfellowshipped",
    date: "2026-12-13",
    section: "church",
    place: "Lusaka",
    byline: desk,
    summary:
      "Tabernacle of David Assembly has ended its affiliation with the Pentecostal Assemblies of God Zambia, days after the denomination disfellowshipped Bishop Harrison Sakala.",
    paragraphs: [
      "Tabernacle of David Assembly has ended its affiliation with the Pentecostal Assemblies of God Zambia (PAOGZ), days after the denomination disfellowshipped its leader, Bishop Harrison Sakala.",
      "A PAOGZ letter dated 9 December, signed by General Secretary Bishop Lenson Bwalya, declared Bishop Sakala disfellowshipped with immediate effect and said the PAOGZ disciplinary committee had recommended revoking his ministerial credentials. The process began in November with a charge that he had breached the PAOGZ constitution’s rule on ministerial courtesy. Bishop Sakala denied the charge in a written defence.",
      "Announcing the decision at a Sunday service, Bishop Sakala said the provision “does not impose a blanket ban on evangelism or church planting.” He urged his members to respect PAOGZ, and said members who remain in the denomination are welcome at his church. He said he was willing to meet PAOGZ leaders on 17 December.",
    ],
    sources: [
      {
        name: "Lusaka Times",
        url: "https://www.lusakatimes.com/2026/12/13/tabernacle-of-david-cuts-ties-with-paogz-as-bishop-sakala-urges-members-to-respect-mother-body/",
        date: "2026-12-13",
      },
    ],
  },
  {
    status: "candidate",
    slug: "november-releases-k11-5-billion-maize-farmers",
    title: "Government released K11.5 billion in November, most of it to pay maize farmers",
    date: "2026-12-08",
    section: "zambia",
    place: "Lusaka",
    byline: desk,
    summary:
      "K9 billion of November’s releases went to the Food Reserve Agency to pay farmers for maize delivered this season, the Ministry of Finance says.",
    paragraphs: [
      "The Ministry of Finance and National Planning says it released K11.5 billion in November for transfers, subsidies and social benefits. Of this, K9 billion went to the Food Reserve Agency (FRA) to pay farmers for maize delivered this marketing season.",
      "Public hospitals and universities received K1 billion, the Constituency Development Fund K1 billion and the Public Service Pensions Fund K335.6 million, according to the ministry’s statement of 6 December. Total releases for November, including debt service, infrastructure and running costs, were K25 billion, up 23% from K20.3 billion in October.",
      "Parliament approved K14.7 billion in extra spending on 4 November for farmers who supplied the FRA in 2026, and the Ministry of Agriculture said payments would begin on 13 November.",
    ],
    sources: [
      { name: "Ecofin Agency", url: "https://www.ecofinagency.com/news-agriculture/0812-61594-zambia-releases-540-million-for-agriculture-and-social-protection-in-november", date: "2026-12-08" },
      { name: "The Rio Times", url: "https://www.riotimesonline.com/zambia-fra-maize-farmer-payments-november-2026/", date: "2026-11-20" },
    ],
  },
  {
    status: "candidate",
    slug: "government-will-buy-maize-in-2027",
    title: "Government reverses plan and will buy maize in 2027",
    date: "2026-12-07",
    section: "zambia",
    place: "Lusaka",
    byline: desk,
    summary:
      "Chief Government Spokesperson Elvis Nkandu says the Government will buy maize in the 2027 marketing season, reversing an earlier decision.",
    paragraphs: [
      "The Government will buy maize from farmers in the 2027 crop marketing season, Chief Government Spokesperson Elvis Nkandu has said, reversing an earlier decision.",
      "In October, Finance Minister Situmbeko Musokotwane said the Treasury would not release funds to the Food Reserve Agency for the next season, because the agency had already bought more maize this season than was budgeted.",
      "Speaking on Millennium TV, Mr Nkandu said the Government had released over K14 billion to the agency.",
    ],
    sources: [{ name: "News Diggers", url: "https://diggers.news/local/2026/12/07/govt-will-buy-maize-in-2027-nkandu/", date: "2026-12-07" }],
  },
  {
    status: "candidate",
    slug: "chipata-bishop-advent-message",
    title: "Chipata bishop calls for reconciliation and renewal this Advent",
    date: "2026-12-05",
    section: "church",
    place: "Chipata",
    byline: desk,
    summary:
      "Bishop George Zumaire Lungu has urged Zambians to prepare for Christmas by renewing their relationship with God and with one another.",
    paragraphs: [
      "The Catholic Bishop of Chipata, George Zumaire Lungu, has called on Zambians to prepare for Christmas by renewing their relationship with God and with one another.",
      "In his Advent message dated 3 December, Bishop Lungu prayed that God would “renew our country with the gifts of peace, justice, reconciliation and genuine fraternity.” He acknowledged progress in people’s well-being, but named fear, unemployment, injustice, poverty, corruption, broken promises and falling trust in institutions as threats to hope and dignity.",
      "He urged Catholics to take part in the Sacrament of Reconciliation and to show their faith in practical care for vulnerable people. “Reconciliation should not end in the confessional,” he said. “Our faith becomes credible when it is expressed through concrete acts of love.”",
      "He also encouraged families to pray together, and cautioned against letting shopping and celebrations crowd out spiritual preparation.",
    ],
    sources: [{ name: "ACI Africa", url: "https://www.aciafrica.org/news/25791/zambian-catholic-bishop-prays-for-nations-renewal-in-advent-message", date: "2026-12-05" }],
  },
  {
    status: "candidate",
    slug: "ccz-urges-churches-to-farm",
    title: "Council of Churches urges churches to put their land into farming",
    date: "2026-12-01",
    section: "church",
    place: "Lusaka",
    byline: desk,
    summary:
      "The Council of Churches in Zambia says churches can support the Grow Zambia Agenda by starting farms, livestock projects and irrigation schemes.",
    paragraphs: [
      "The Council of Churches in Zambia (CCZ) has called on churches to use their land, buildings and community networks to start farms, livestock projects and irrigation schemes.",
      "In a statement, the CCZ General Secretary, Reverend Canon Phiri, said the church has a significant role in supporting the Government’s Grow Zambia Agenda through agriculture, food security and sustainable livelihoods.",
      "Such projects “increase food production, create employment opportunities and improve household incomes,” he said, adding that rural communities stand to benefit most.",
    ],
    sources: [{ name: "Lusaka Times", url: "https://www.lusakatimes.com/2026/12/01/ccc-recognizes-churchs-role-in-supporting-gza/", date: "2026-12-01" }],
  },
  {
    status: "published",
    slug: "g20-doral-declaration-debt-ai",
    title: "G20 leaders call for faster debt relief and back AI investment at Florida summit",
    date: "2026-12-15",
    section: "business",
    place: "Doral, Florida, United States",
    byline: desk,
    summary:
      "The G20’s Doral Declaration covers growth, trade, energy and AI, and asks for faster debt relief under the Common Framework, the process Zambia used to restructure its debt. It makes no specific commitments on African debt.",
    paragraphs: [
      "Leaders at the G20 summit hosted by President Donald Trump at Doral, Florida, endorsed the Doral Declaration on 15 December. The African Union was among the endorsing leaders, and Kenya, Nigeria and Egypt attended as guests.",
      "On growth, the leaders called for cutting “overly burdensome” regulation, lowering the high cost of capital and supporting small and medium-sized businesses. On trade, they condemned “food weaponization” and urged countries to avoid unnecessary export restrictions.",
      "On debt, the declaration welcomes progress on the G20 Common Framework and calls for “more predictable, timely, orderly, and coordinated sovereign debt treatments.” It supports IMF and World Bank work for countries with heavy debt-service burdens, but sets out no specific measures for Africa.",
      "On artificial intelligence, the text commits to secure and trustworthy use, stronger protection of intellectual property and training for workers, and says each country will set its own rules. Ahead of the summit, President Trump said he was “totally against” broad global AI regulation.",
      "Leaders also welcomed more than US$2.5 billion pledged for the Ebola response in the Democratic Republic of the Congo and other affected countries.",
    ],
    sources: [
      { name: "The White House: Doral Declaration", url: "https://www.whitehouse.gov/presidential-actions/2026/12/doral-declaration/", date: "2026-12-15" },
      { name: "Havana Times (Democracy Now news briefs)", url: "https://havanatimes.org/news/international-news-briefs-for-wednesday-december-16-2026", date: "2026-12-16" },
    ],
  },
  {
    status: "candidate",
    slug: "afdb-us-dfc-joint-financing-framework",
    title: "African Development Bank and US finance agency agree to look for joint projects",
    date: "2026-12-07",
    section: "business",
    place: "Mauritius",
    byline: desk,
    summary:
      "A two-year, non-binding framework aims to bring more private money into African energy, transport, minerals, farming and health projects. No money has been committed yet.",
    paragraphs: [
      "The African Development Bank Group and the US International Development Finance Corporation (DFC) signed a partnership framework on 7 December on the sidelines of the US-Africa Business Summit in Mauritius.",
      "The two institutions will look for projects to finance together, using tools such as parallel loans, guarantees, risk-sharing and syndicated loans. Priority sectors are energy, transport and logistics, critical minerals, agriculture and food security, health and industry.",
      "The framework runs for two years and is non-binding. No projects or amounts have been announced, and each loan will still go through each institution’s own approval process.",
      "“Africa needs investment on a large scale. Public resources alone cannot meet these needs,” said the Bank’s President, Dr Sidi Ould Tah. “We have signed the partnership framework. Now, let us turn it into concrete investments.”",
      "The Bank says the deal could also help Mission 300, the plan with the World Bank to connect 300 million Africans to electricity by 2030.",
    ],
    sources: [
      { name: "African Development Bank (press release)", url: "https://www.afdb.org/en/news-and-events/press-releases/african-development-bank-group-us-dfc-open-new-99287", date: "2026-12-09" },
      { name: "Ecofin Agency", url: "https://www.ecofinagency.com/news-finances/1112-61784-afdb-u-s-dfc-sign-agreement-to-explore-joint-financing-for-african-projects", date: "2026-12-11" },
    ],
  },
  {
    status: "published",
    slug: "zambia-signs-9-billion-investment-agreements",
    title: "Zambia signs US$9 billion in investment agreements, almost double its target",
    date: "2026-12-14",
    section: "business",
    place: "Lusaka",
    byline: desk,
    summary:
      "Twenty-three agreements worth US$9.04 billion were signed at the Invest-Zambia International Conference. The Finance Minister says the next test is turning them into jobs.",
    paragraphs: [
      "Investors signed 23 agreements worth US$9.04 billion at the second Invest-Zambia International Conference in Lusaka, according to Zambia Development Agency figures. The target was US$5 billion.",
      "Among the deals, the Industrial Development Corporation agreed a US$50 million joint venture with Good Nature Agro to process fortified precooked beans at the Figtree plant in Chisamba, and a US$30 million memorandum of understanding with CNMC International Trading to start a logistics park at Kapiri Mposhi, Ecofin Agency reported.",
      "Opening the conference, President Hakainde Hichilema said: “Our success will be measured not by discussions, but by capital deployed.”",
      "Finance Minister Dr Situmbeko Musokotwane has urged investors to move from commitments to implementation, so that the agreements become factories, jobs and business for local suppliers. Agreements signed at a conference are promises; they are not yet money spent.",
    ],
    sources: [
      { name: "Lusaka Times", url: "https://www.lusakatimes.com/2026/12/14/zambia-pledges-must-become-jobs-musokotwane-hichilema-100-days/", date: "2026-12-14" },
      { name: "IntelliNews", url: "https://www.intellinews.com/zambia-prioritises-job-creation-project-implementation-following-9bn-investment-pledges/", date: "2026-12-14" },
      { name: "Ecofin Agency", url: "https://www.ecofinagency.com/news-agriculture/1112-61785-zambias-idc-signs-50-million-food-processing-deal-30-million-logistics-mou", date: "2026-12-11" },
    ],
  },
  {
    status: "candidate",
    slug: "windhoek-declaration-ai-future-of-work",
    title: "African governments, employers and unions agree how AI should change work",
    date: "2026-12-04",
    section: "business",
    place: "Windhoek, Namibia",
    byline: desk,
    summary:
      "The Windhoek Declaration, adopted at the ILO’s African Regional Meeting, commits countries to use AI to raise productivity and create decent jobs while protecting workers’ rights.",
    paragraphs: [
      "Governments, employers and workers from across Africa adopted the Windhoek Declaration at the close of the International Labour Organization’s 15th African Regional Meeting, held in Windhoek, Namibia, from 2 to 4 December. More than 250 delegates from 35 countries took part, Tribune Online reported.",
      "The declaration commits countries to “harness digitalization and artificial intelligence to enhance human capabilities,” while keeping technology “human-centred” and protecting privacy, non-discrimination and human oversight at work.",
      "It also calls for investment in skills and apprenticeships, more local processing of minerals, wider social protection and support for small businesses to move workers into formal jobs. An implementation plan goes to the ILO Governing Body in March 2027.",
      "“Africa’s future of work is not predetermined,” said ILO Director-General Gilbert Houngbo.",
    ],
    sources: [
      { name: "International Labour Organization: Windhoek Declaration", url: "https://www.ilo.org/sites/default/files/2026-12/AFRM-15-D1-Declaration-EN.pdf", date: "2026-12-04" },
      { name: "Tribune Online", url: "https://tribuneonlineng.com/ai-revolution-africa-adopts-18-point-declaration-to-shape-future-of-work/", date: "2026-12-15" },
    ],
  },
  {
    status: "candidate",
    slug: "ethiopia-africa-ai-creator",
    title: "Ethiopia urges Africa to build its own AI, not just buy it",
    date: "2026-12-13",
    section: "business",
    place: "Addis Ababa, Ethiopia",
    byline: desk,
    summary:
      "The head of Ethiopia’s AI institute says Africa must become a creator of AI, pointing to datasets in five local languages and AI training for young people from 12 countries.",
    paragraphs: [
      "Worku Gachena, Director General of the Ethiopian Artificial Intelligence Institute, has called on African countries to share data and expertise and build their own AI tools. “Africa must not only be a consumer, it must also be a creator,” he told the Ethiopian News Agency.",
      "He said the institute is building datasets in five Ethiopian languages and has made an AI assistant called Mella Agent available to the media and the public. Young people from 12 African countries recently received AI training in Ethiopia.",
      "On data sovereignty, he said it “doesn’t mean we fence it off and give it to no one,” but that countries keep informed control over how their data is used.",
    ],
    sources: [{ name: "Ethiopian News Agency (via AllAfrica)", url: "https://allafrica.com/stories/202612140062.html", date: "2026-12-13" }],
  },
  {
    status: "published",
    slug: "zambia-validates-ai-readiness-assessment",
    title: "Zambia checks how ready it is for AI in a review with UNESCO",
    date: "2026-12-16",
    section: "business",
    place: "Lusaka",
    byline: desk,
    summary:
      "Government, universities, business and civil society have reviewed Zambia’s AI readiness report under UNESCO’s method, as the national AI strategy for 2024 to 2026 nears its end.",
    paragraphs: [
      "The Ministry of Technology and Science has held a national workshop to validate Zambia’s artificial intelligence readiness assessment, carried out with UNESCO’s Readiness Assessment Methodology.",
      "The report measures Zambia against the 11 policy areas of UNESCO’s Recommendation on the Ethics of Artificial Intelligence. It comes as the National AI Strategy for 2024 to 2026 reaches the end of its period.",
      "Permanent Secretary Brilliant Habeenzu asked participants to take “an honest look at where Zambia stands across the 11 policy action areas.” UNESCO’s Abdul Lamin said the central question “is not simply how rapidly we can adopt AI.”",
    ],
    sources: [{ name: "Lusaka Times", url: "https://www.lusakatimes.com/2026/12/16/zambia-validates-ai-readiness-framework/", date: "2026-12-16" }],
  },
  {
    status: "published",
    slug: "zambia-investment-attractiveness-dashboard",
    title: "New online dashboard shows investors what Zambia offers",
    date: "2026-12-11",
    section: "business",
    place: "Lusaka",
    byline: desk,
    summary:
      "The Zambia Development Agency has launched a digital dashboard with data on investment flows, skills, infrastructure and markets, built with the International Trade Centre and the European Union.",
    paragraphs: [
      "The Government launched the Zambia Investment Attractiveness Dashboard at the Invest-Zambia International Conference at Mulungushi International Conference Centre.",
      "Built by the Zambia Development Agency with the International Trade Centre and the European Union, the platform shows foreign investment flows, where investment comes from, the sectors attracting it, and available skills, infrastructure and markets. It also compares Zambia with other countries in COMESA and across Africa.",
      "Minister of Industry Noel Nkoma, in a speech delivered by Permanent Secretary Crusivia Hichikumba, said the platform will “provide investors with critical information to assess the country’s investment potential.”",
    ],
    sources: [{ name: "Lusaka Times", url: "https://www.lusakatimes.com/2026/12/11/government-launches-zambia-investment-attractiveness-dashboard/", date: "2026-12-11" }],
  },
  {
    status: "published",
    slug: "infratel-hackathon-local-innovators",
    title: "INFRATEL challenges Zambian innovators to turn ideas into products",
    date: "2026-12-15",
    section: "business",
    place: "Lusaka",
    byline: desk,
    summary:
      "Nineteen finalists in INFRATEL’s iHub Hackathon solved real problems from the company’s operations. INFRATEL plans to mentor and incubate the best entries.",
    paragraphs: [
      "INFRATEL Corporation has handed out prizes in its 2026 iHub Hackathon at Digital House in Lusaka. Out of 36 shortlisted innovators, 19 reached the final demonstrations.",
      "The challenges came from INFRATEL’s own work: monitoring telecom towers, automating commercial operations, market intelligence and IT service management. The company says it will support promising entries with mentorship and incubation.",
      "Chief Executive Dr Evans Silavwe urged innovators to build solutions that “address real challenges faced by businesses and institutions,” and called on banks, farms, hospitals, energy firms and mines to open their own problems to local innovators.",
    ],
    sources: [{ name: "Lusaka Times", url: "https://www.lusakatimes.com/2026/12/15/infratel-challenges-local-innovators/", date: "2026-12-15" }],
  },
  {
    status: "published",
    slug: "agreenect-ai-satellites-farmers",
    title: "Zambian startup uses AI and satellites to help farmers restore damaged land",
    date: "2026-12-15",
    section: "business",
    place: "Copperbelt",
    byline: desk,
    summary:
      "AgreeNect Technologies gives smallholder farmers AI soil and crop advice, satellite warnings and a marketplace. It has a government grant and Mastercard Foundation support, and aims to reach 20,000 farmers by 2028.",
    paragraphs: [
      "AgreeNect Technologies, founded in 2022 by agronomist David Chapoloko, gives smallholder farmers AI-based soil and crop advice, satellite early warnings, tools to restore degraded land and a marketplace where they can find buyers and pool land to bid for contracts.",
      "Its pilot reached 500 farmers on 500 hectares. The company has a US$30,000 grant from the Zambian Government and funding from the Mastercard Foundation, and aims to reach 20,000 farmers and restore 200,000 hectares by 2028, with plans for Malawi and Botswana.",
      "Chapoloko started the company after seeing land near his childhood home in Roan Township damaged by mining pollution, iAfrica reported, citing Forbes Africa.",
    ],
    sources: [{ name: "iAfrica (citing Forbes Africa)", url: "https://iafrica.com/zambian-agritech-agreenect-uses-ai-and-satellites-to-help-farmers-restore-degraded-land/", date: "2026-12-15" }],
  },
  {
    status: "candidate",
    slug: "zambia-national-ai-data-centre-plan",
    title: "Zambia’s national AI data centre: still a plan, with no cost or site named",
    date: "2026-11-10",
    section: "business",
    place: "Lusaka",
    byline: desk,
    summary:
      "Zambia has asked China and Huawei to help build a data centre powerful enough for advanced AI. So far there is a memorandum and a training plan, but no budget, financier, site or start date.",
    paragraphs: [
      "Minister of Technology and Science Felix Mutati met Chinese Ambassador Han Jing on 9 November and asked for Chinese support to build a data centre that can run advanced AI, calling it a national priority. He proposed drawing up a roadmap in the coming weeks, Ecofin Agency reported.",
      "Smart Zambia and Huawei announced a memorandum of understanding at the Zambia Mobile Congress in May to support a National AI Data Centre, train 5,000 ICT professionals by 2028 and bring AI services to 25 government ministries.",
      "No cost, financier, site or construction date has been announced. The existing government data centres were built mainly for storage, not for the computing power advanced AI needs.",
    ],
    sources: [
      { name: "Ecofin Agency", url: "https://www.ecofinagency.com/news-digital/1011-60662-zambia-turns-to-china-in-race-to-build-its-own-ai-computing-muscle", date: "2026-11-10" },
      { name: "iAfrica", url: "https://iafrica.com/zambia-and-huawei-sign-partnership-to-build-national-ai-data-centre-and-train-5000-ict-professionals/", date: "2026-05-29" },
    ],
  },

  {
    status: "candidate",
    slug: "russia-ukraine-prisoner-exchange-belarus",
    title: "Russia and Ukraine each free 500 prisoners of war in a US-brokered exchange",
    date: "2026-12-15",
    section: "world",
    place: "Homel, Belarus",
    byline: desk,
    summary:
      "Moscow and Kyiv each released 500 prisoners of war on 15 December, the first stage of an exchange expected to be the largest of the war.",
    paragraphs: [
      "Russia and Ukraine each released 500 prisoners of war on Tuesday 15 December, in the first stage of an exchange expected to be the largest since the war began nearly five years ago, the Associated Press reported.",
      "The handover took place in Belarus’s Homel region, according to Belarus’s state news agency Belta. Three planes carrying Ukrainian prisoners landed at Homel airport before buses took them to the border. The exchange was due to be completed on Wednesday.",
      "The United States mediated the arrangement. Talks in Abu Dhabi in November involved Russian, Ukrainian and US envoys, and the details were announced on 11 December after a call between President Donald Trump and President Vladimir Putin. Mr Trump said the call finalised an exchange of 3,404 prisoners, split evenly between the two sides.",
      "Ukrainian President Volodymyr Zelenskyy said some of those freed had been held since 2022, and thanked the United States for its mediation.",
    ],
    sources: [
      { name: "PBS NewsHour (Associated Press)", url: "https://www.pbs.org/newshour/world/russia-and-ukraine-say-theyve-exchanged-500-prisoners-of-war-from-each-side", date: "2026-12-15" },
    ],
  },
  {
    status: "published",
    slug: "qatari-lng-carrier-hit-strait-of-hormuz",
    title: "Qatari gas carrier hit by an unidentified object in the Strait of Hormuz",
    date: "2026-12-14",
    section: "world",
    place: "Strait of Hormuz",
    byline: desk,
    summary:
      "Nakilat says its LNG carrier Al Kharsaah was damaged while passing through the strait on 14 December. No crew were hurt.",
    paragraphs: [
      "The Qatari shipping company Nakilat says its jointly owned liquefied natural gas (LNG) carrier, Al Kharsaah, was hit by an unidentified object while passing through the Strait of Hormuz on Monday 14 December.",
      "In a statement, the company said none of the crew were injured. The ship was damaged, and checks on the full extent of the damage and on any pollution were still going on. Nakilat did not say what struck the vessel or who was responsible.",
      "The company said any action that puts seafarers and commercial shipping at risk is unacceptable, and promised further updates as verified information becomes available.",
      "The strait carries a large share of the world’s oil and LNG trade. Several commercial ships have been struck in and near it in recent weeks.",
    ],
    sources: [
      { name: "Nakilat (company statement)", url: "https://www.nakilat.com/al-kharsaah-vessel-incident-in-the-strait-of-hormuz/", date: "2026-12-14" },
      { name: "Gulf News (earlier incident, background)", url: "https://gulfnews.com/world/mena/middle-east-war-maritime-security-concerns-rise-as-lng-tanker-hit-in-hormuz-1.500769118", date: "2026-12-02" },
    ],
  },
  {
    status: "published",
    slug: "congo-ebola-outbreak-passes-13000-cases",
    title: "DR Congo Ebola outbreak passes 13,000 confirmed cases as WHO asks for a truce",
    date: "2026-12-11",
    section: "africa",
    place: "Eastern DR Congo",
    byline: desk,
    summary:
      "Congolese health authorities have confirmed 13,037 cases and 6,495 deaths since May. The WHO chief says fighting is now the biggest obstacle to ending the outbreak.",
    paragraphs: [
      "The Ebola outbreak in the Democratic Republic of the Congo has passed 13,000 confirmed cases, UN News reported on 11 December, citing Congolese health authorities. They count 13,037 confirmed cases and 6,495 deaths since the outbreak began in May, which means nearly half of those infected have died.",
      "Ituri and North Kivu provinces account for 94 percent of all cases and almost all new ones. More than 80 new cases were reported in a single day.",
      "World Health Organization Director-General Tedros Adhanom Ghebreyesus asked the UN Security Council for a humanitarian truce of at least six months. He warned that unless the violence stops immediately, it will become almost impossible to contain the outbreak.",
      "The UN’s senior Ebola coordinator, Julien Harneis, said violence in eastern Congo is one of the biggest obstacles to the response.",
    ],
    sources: [{ name: "UN News", url: "https://news.un.org/en/story/2026/12/1168991", date: "2026-12-11" }],
  },
  {
    status: "published",
    slug: "bitcoin-falls-below-45000-crypto-hacks-record",
    title: "Bitcoin falls below US$45,000 as crypto hacks reach a record US$9.6 billion for 2026",
    date: "2026-12-15",
    section: "business",
    place: "Global markets",
    byline: desk,
    summary:
      "Bitcoin dropped under US$45,000 on 15 December and is heading for its worst final quarter on record, while a security firm counts US$9.6 billion lost to crypto hacks and theft this year.",
    videoUrl: "https://www.youtube.com/watch?v=MHlU37Wz51M",
    videoCredit: "Bloomberg Crypto, Bloomberg Television on YouTube, 15 December 2026",
    paragraphs: [
      "Bitcoin fell below US$45,000 on 15 December. CoinMarketCap put it at about US$44,870, down 4 percent in 24 hours, after it dipped as low as about US$43,650 overnight.",
      "CoinDesk reported that Bitcoin is on track for its worst fourth quarter ever, down about 46 percent since 1 October and 48 percent since the start of the year. A strong US dollar and higher interest rates weighed on markets. New York Federal Reserve president John Williams said further rate rises will be needed next year to bring inflation down.",
      "Investors also pulled money from US spot Bitcoin funds: US$531.3 million left them over three trading sessions, according to SoSoValue data cited by CoinMarketCap.",
      "Security is the other worry. The security firm CertiK counts US$9.6 billion lost to crypto theft and hacks in 2026, up 149 percent from 2025. Most of the rise comes from the US$6.4 billion hack of the Binance exchange in late October.",
      "Wallet maker Ledger traced a flaw to the way its software generated random numbers. It released a fix on 11 December but says users still need to move funds out of previously used Taproot addresses.",
      "In the video, Bloomberg’s crypto programme discusses the sell-off and crypto security with industry guests.",
    ],
    sources: [
      { name: "CoinDesk", url: "https://www.coindesk.com/markets/2026/12/15/live-news-bitcoin-slides-below-usd45-000-as-dollar-eyes-eighth-weekly-gain", date: "2026-12-15" },
      { name: "CoinMarketCap Academy", url: "https://coinmarketcap.com/academy/article/crypto-news-today-dec-15-2026", date: "2026-12-15" },
      { name: "Bloomberg Television (video)", url: "https://www.youtube.com/watch?v=MHlU37Wz51M", date: "2026-12-15" },
    ],
  },
  {
    status: "candidate",
    slug: "school-health-rooms-muchinga",
    title: "School health rooms let Muchinga learners get treated without leaving school",
    date: "2026-12-12",
    section: "community",
    place: "Nakonde and Chinsali",
    byline: desk,
    summary:
      "Leaders in Nakonde and Chinsali praised the health rooms that the Government and Healthy Learners are putting in schools, and urged ward committees to fund more.",
    paragraphs: [
      "Health rooms in schools are letting learners in Muchinga Province get basic care without leaving school, local leaders said at stakeholder meetings in Nakonde and Chinsali districts.",
      "Tabitha Ngulube, who runs the Nakonde school health room, thanked the Government and its partner Healthy Learners. She said minor illnesses are now treated at school, while serious cases are referred to a health facility.",
      "Muchinga Province Minister Jairo Simbeye said the rooms have cut the distances learners travel for care. He urged Ward Development Committees to consider building more with Constituency Development Fund money. Chinsali Mayor Martin Chitondo said the rooms help detect disease outbreaks early.",
      "Healthy Learners says the rooms are built by local builders chosen by the community, with the council supervising the work.",
    ],
    sources: [{ name: "Lusaka Times", url: "https://www.lusakatimes.com/2026/12/12/government-praised-for-health-learners-programme/", date: "2026-12-12" }],
  },
  {
    status: "published",
    slug: "unicef-900000-water-sanitation-zambia",
    title: "UNICEF approves about US$900,000 for Zambia’s water and sanitation",
    date: "2026-12-11",
    section: "community",
    place: "Abu Dhabi",
    byline: desk,
    summary:
      "The money follows talks at the UN Water Conference on water and sanitation in schools, health facilities and cholera-hit settlements.",
    paragraphs: [
      "UNICEF has approved about US$900,000 to support Zambia’s water and sanitation sector, the Ministry of Information and Media said.",
      "The approval followed a meeting on the sidelines of the 2026 UN Water Conference in Abu Dhabi between Water Development and Sanitation Minister Elisha Matambo and UNICEF Deputy Executive Director Ted Chaiban.",
      "They discussed safe water and sanitation in schools, health facilities and communities, including informal settlements affected by cholera. UNICEF said it will prioritise Zambia in its proposed WASH Global Acceleration Programme, and both sides agreed to draw up an operational plan.",
      "The ministry did not say when the money will be released or which projects it will fund.",
    ],
    sources: [{ name: "Lusaka Times", url: "https://www.lusakatimes.com/2026/12/11/unicef-approves-approximately-us900000-to-support-zambias-water-and-sanitation-sector/", date: "2026-12-11" }],
  },
  {
    status: "candidate",
    slug: "rainwater-harvesting-guidelines-launched",
    title: "Government launches national guidelines for harvesting rainwater",
    date: "2026-12-16",
    section: "community",
    place: "Lusaka",
    byline: desk,
    summary:
      "New guidelines and training manuals aim to help communities store rainwater and look after small dams ahead of a possible El Niño season.",
    paragraphs: [
      "Water Development and Sanitation Minister Elisha Matambo has launched National Rainwater Harvesting Guidelines, with three training manuals for national, district and community levels.",
      "The guidelines set common technical standards and say who is responsible for building, running and maintaining rainwater harvesting systems. They are meant to help communities choose systems that suit local rainfall and water needs.",
      "Mr Matambo recalled the severe drought of 2024. Axel Ulmer, GIZ Country Director for Zambia and Zimbabwe, linked the work to preparations for possible El Niño effects in the 2026–2027 rainy season.",
      "Germany is funding the work, including repairs to small dams, new boreholes and solar-powered water systems in Pemba, Monze, Mazabuka and Mumbwa districts.",
    ],
    sources: [{ name: "Lusaka Times", url: "https://www.lusakatimes.com/2026/12/16/matambo-launches-rainwater-harvesting-guidelines/", date: "2026-12-16" }],
  },
  {
    status: "candidate",
    slug: "mansa-diocese-extends-pastoral-theme",
    title: "Mansa Catholic Diocese carries its 2026 theme into 2027",
    date: "2026-11-30",
    section: "church",
    place: "Mansa",
    byline: desk,
    summary:
      "Bishop Patrick Chisanga says the theme “Go and repair my Church” needs more than one year to bear fruit.",
    paragraphs: [
      "The Bishop of the Catholic Diocese of Mansa, Patrick Chilekwa Chisanga, has extended the diocese’s 2026 pastoral theme into 2027, ACI Africa reported.",
      "The theme, “Go and Repair my Church which as you can see is Falling Apart”, has three aims: faith formation, building and repairing church property, and responsible stewardship. The bishop said feedback showed it was too much to achieve in one year.",
      "He asked parishes, institutions and departments to align their programmes with the theme and with the diocese’s Strategic Plan 2025–2030, and said the theme’s prayer should be said at the end of every Mass.",
    ],
    sources: [{ name: "ACI Africa", url: "https://www.aciafrica.org/index.php/news/25665/mansa-catholic-diocese-in-zambia-extends-2026-pastoral-theme-into-2027-for-more-outcomes", date: "2026-11-30" }],
  },
];

const unsplash = (id: string, slug: string, alt: string, credit: string): NewsPhoto => ({
  src: `https://images.unsplash.com/${id}`,
  alt,
  credit,
  creditUrl: `https://unsplash.com/photos/${slug}`,
});

/**
 * Illustrative photos for desk stories, by story slug. All are free under the
 * Unsplash Licence. None shows the event itself; the caption says so.
 */
export const deskPhotos: Record<string, NewsPhoto> = {
  "karislab-technologies-ocam-gold-caspa": unsplash("photo-1739298061707-cefee19941b7", "a-group-of-people-sitting-around-a-white-table-AekHsx1SxXQ", "A team meeting around a conference table", "Ninthgrid"),
  "unza-ai-innovation-centre": unsplash("photo-1694175271713-a6e2cc378980", "a-man-with-a-laptop-in-his-hand-DeqswsZEO3Y", "A student working on a laptop", "Seth Ebenezer Tetteh"),
  "g20-doral-declaration-debt-ai": unsplash("photo-1535483102974-fa1e64d0ca86", "photo-of-assorted-color-nation-flags-on-wall-during-daytime-jCBzW_Q_UGI", "National flags on a wall", "Jason Leung"),
  "zambia-signs-9-billion-investment-agreements": unsplash("photo-1643580018337-5af73fe3c21a", "a-large-building-with-a-crane-on-top-of-it-IZHcwmcp6Zw", "Cranes over a large building under construction in Lusaka", "Bernard Chama"),
  "zambia-validates-ai-readiness-assessment": unsplash("photo-1697577418970-95d99b5a55cf", "a-computer-chip-with-the-letter-a-on-top-of-it-eGGFZ5X2LnA", "A computer chip marked AI on a circuit board", "Igor Omilaev"),
  "zambia-investment-attractiveness-dashboard": unsplash("photo-1551288049-bebda4e38f71", "graphs-of-performance-analytics-on-a-laptop-screen-JKUTrJ4vK00", "Charts on a laptop screen", "Luke Chesser"),
  "infratel-hackathon-local-innovators": unsplash("photo-1684181417136-3b03e7352ab3", "a-close-up-of-a-person-typing-on-a-laptop-u6hEezrhMOM", "A hand typing on a laptop keyboard", "William Mathews Walele"),
  "agreenect-ai-satellites-farmers": unsplash("photo-1741874299706-2b8e16839aaa", "a-farmer-tends-to-his-crops-in-a-green-field-1AoGjqdyDLU", "A farmer tending crops in a green field", "Richard Nyoni"),
  "tabernacle-of-david-leaves-paogz": unsplash("photo-1525104171570-308e54169ae1", "lined-brown-pew-benches-ZwaqicZOAgc", "Rows of church pews", "Andrew Seaman"),
  "november-releases-k11-5-billion-maize-farmers": unsplash("photo-1567547921486-f280c2f53b5d", "corn-field-JYU14tnbfOA", "A maize field", "Jesse Gardner"),
  "government-will-buy-maize-in-2027": unsplash("photo-1634467524884-897d0af5e104", "a-close-up-of-corn-on-the-cob-HE_MjmWh9eQ", "Maize cobs", "Wouter Supardi Salari"),
  "chipata-bishop-advent-message": unsplash("photo-1577025728734-7ec67bdb97d0", "shallow-focus-photo-of-four-red-lighted-candles-c72eCrOstC4", "Four lit Advent candles", "Max Beck"),
  "ccz-urges-churches-to-farm": unsplash("photo-1509099381441-ea3c0cf98b94", "woman-planting-during-daytime-QYcSeY7vuZM", "A woman planting crops in a field", "Annie Spratt"),
  "afdb-us-dfc-joint-financing-framework": unsplash("photo-1521791136064-7986c2920216", "two-people-shaking-hands-n95VMLxqM2I", "Two people shaking hands", "Cytonn Photography"),
  "windhoek-declaration-ai-future-of-work": unsplash("photo-1740057419431-b0a488f7503c", "a-city-street-filled-with-lots-of-traffic-next-to-tall-buildings-9dM9XfNuRfk", "A street in central Windhoek", "Peinge Nakale"),
  "ethiopia-africa-ai-creator": unsplash("photo-1775743241025-5d354dcefcd6", "city-skyline-with-lush-green-trees-and-blue-sky-WBBkY_fpLiI", "The Addis Ababa skyline", "Abenezer Muluken"),
  "zambia-national-ai-data-centre-plan": unsplash("photo-1584169417032-d34e8d805e8b", "server-room-aisle-with-metal-equipment-racks-lVZjvw-u9V8", "Racks of servers in a data centre", "İsmail Enes Ayhan"),
  "russia-ukraine-prisoner-exchange-belarus": unsplash("photo-1565711561500-49678a10a63f", "blue-and-yellow-striped-country-flag-qbc3Zmxw0G8", "The flag of Ukraine", "Max Kukurudziak"),
  "qatari-lng-carrier-hit-strait-of-hormuz": unsplash("photo-1784914179849-8f96de95b2fd", "large-lng-tanks-on-a-cargo-ship-Ou2pf_Nvba4", "LNG tanks on the deck of a ship", "Julia Taubitz"),
  "congo-ebola-outbreak-passes-13000-cases": unsplash("photo-1505751172876-fa1923c5c528", "black-and-gray-stethoscope-yo01Z-9HQAw", "A stethoscope", "Hush Naidoo Jade Photography"),
  "school-health-rooms-muchinga": unsplash("photo-1632215861513-130b66fe97f4", "a-woman-standing-in-front-of-a-group-of-children-VC6MGt9ZoBA", "Learners in a classroom", "Emmanuel Ikwuegbu"),
  "unicef-900000-water-sanitation-zambia": unsplash("photo-1760873059715-7c7cfbe2a2c6", "children-stand-by-a-water-pump-in-a-village-e0N0tpl26EU", "Children by a village water pump", "Andrew Itaga"),
  "rainwater-harvesting-guidelines-launched": unsplash("photo-1606050309588-741702cceb9b", "gray-concrete-dam-under-blue-sky-during-daytime-o8iXJVAahUc", "A small concrete dam", "Tejj"),
  "mansa-diocese-extends-pastoral-theme": unsplash("photo-1519491050282-cf00c82424b4", "cathedral-interior-sgdyBq6kheQ", "Inside a cathedral", "Debby Hudson"),
};

/** Plain paragraphs as Portable Text, so desk stories render like CMS stories. */
function paragraphsToRichText(slug: string, paragraphs: string[]): RichText {
  return paragraphs.map((text, i) => ({
    _type: "block",
    _key: `${slug}-${i}`,
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: `${slug}-${i}-s`, text, marks: [] }],
  }));
}

function deskStories(): NewsStory[] {
  return newsDesk
    .filter((s) => s.status === "published" || showNewsCandidates)
    .map(({ status, paragraphs, ...s }) => ({
      ...s,
      _id: `desk-${s.slug}`,
      photo: s.photo ?? deskPhotos[s.slug],
      body: paragraphsToRichText(s.slug, paragraphs),
      candidate: status === "candidate",
    }));
}

const storyFields = `_id, title, "slug": slug.current, date, section, place, byline, summary, image, videoUrl, videoCredit, sources, kind, correction`;

function byNewest(a: NewsStory, b: NewsStory) {
  return b.date.localeCompare(a.date);
}

export async function getNewsStories(opts: { section?: NewsSection; limit?: number } = {}): Promise<NewsStory[]> {
  const { section, limit = 60 } = opts;
  const cms = await sanityFetch<NewsStory[]>(
    `*[_type == "newsStory" && defined(slug.current) ${section ? "&& section == $section" : ""}] | order(date desc)[0...$limit]{${storyFields}}`,
    { section: section ?? null, limit },
    [],
  );
  const slugs = new Set(cms.map((s) => s.slug));
  const local = deskStories().filter((s) => !slugs.has(s.slug) && (!section || s.section === section));
  return [...cms, ...local].sort(byNewest).slice(0, limit);
}

export async function getNewsStory(slug: string): Promise<NewsStory | null> {
  const cms = await sanityFetch<NewsStory | null>(
    `*[_type == "newsStory" && slug.current == $slug][0]{${storyFields}, body}`,
    { slug },
    null,
  );
  return cms ?? deskStories().find((s) => s.slug === slug) ?? null;
}
