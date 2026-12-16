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

export type NewsSection = "zambia" | "africa" | "world" | "church" | "community";

export const newsSections: { value: NewsSection; label: string }[] = [
  { value: "zambia", label: "Zambia" },
  { value: "africa", label: "Africa" },
  { value: "world", label: "World" },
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
    status: "candidate",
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
