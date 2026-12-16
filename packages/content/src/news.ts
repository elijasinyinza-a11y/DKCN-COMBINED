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
];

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
      body: paragraphsToRichText(s.slug, paragraphs),
      candidate: status === "candidate",
    }));
}

const storyFields = `_id, title, "slug": slug.current, date, section, place, byline, summary, image, sources, kind, correction`;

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
