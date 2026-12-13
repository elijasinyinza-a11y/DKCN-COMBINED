/**
 * Book catalogue (mostly moved from the old DKSE app, src/data/books.js), used by the
 * Studio Import tool. Covers are in public/import/covers. Text is the approved
 * copy from that app; edit in the Studio after importing, not here.
 */
export type CatalogueBook = {
  slug: string;
  title: string;
  subtitle?: string;
  series: string;
  /** DKSE volume number: only these books get a volume in the Read section. */
  volume?: number;
  /** Leave out until approved copy is supplied. */
  description?: string;
  pullQuote?: string;
  featured?: boolean;
  /** Path under public/import/covers; leave out until the cover file is supplied. */
  cover?: string;
  /**
   * Earlier cover files this one replaces. A book or volume whose cover was
   * imported from one of these files gets the new cover on the next import;
   * covers uploaded by hand in the Studio are never touched.
   */
  replacesCovers?: string[];
};

export const catalogueAuthor = "Apostle Elijah Sinyinza";

export const catalogue: CatalogueBook[] = [
  {
    "slug": "seed-to-the-sower",
    "title": "Seed to the Sower and Bread to the Eater",
    "subtitle": "Revealing God's pathway to divine increase",
    "series": "Divine Keys for Spiritual Exploits",
    "volume": 1,
    "description": "God gives seed to the sower — not to the beggar, not to the wisher, but to the one who has proven faithful. This first volume unveils the principles of sowing that open the door to a life of kingdom increase.",
    "pullQuote": "God does not give you what you ask for. He gives you what you can manage.",
    "cover": "/import/covers/seed-to-the-sower-2026-12.jpg",
    "replacesCovers": ["seed-to-the-sower.jpg"]
  },
  {
    "slug": "money-at-the-gate",
    "title": "Money at the Gate",
    "subtitle": "Positioning your life for the end-time wealth transfer",
    "series": "Divine Keys for Spiritual Exploits",
    "volume": 2,
    "description": "God is repositioning His people for the end-time wealth transfer. Your alignment, preparation and obedience are the keys that open the gate. This book unveils the prophetic blueprint for kingdom wealth in these last days.",
    "pullQuote": "There is money at the gate. Those whose ears are attentive to the prophetic voice will rush to the gate and collect the spoils for the kingdom.",
    "featured": true,
    "cover": "/import/covers/money-at-the-gate-2026-12.jpg",
    "replacesCovers": ["money-at-the-gate.jpg"]
  },
  {
    "slug": "digital-assets",
    "title": "Digital Assets and the Kingdom Wealth Transfer",
    "subtitle": "The changing times and the shifting of wealth",
    "series": "Divine Keys for Spiritual Exploits",
    "volume": 3,
    "description": "Just as wealth was transferred at the gate of Samaria, God is positioning His people at the modern gate — the digital marketplace — for the end-time wealth transfer. A prophetic and practical guide for now.",
    "pullQuote": "The gate has shifted. What was once physical is now digital — and the righteous must take their position.",
    "cover": "/import/covers/digital-assets-2026-12.jpg",
    "replacesCovers": ["digital-assets.jpg"]
  },
  {
    "slug": "walk-the-narrow-path",
    "title": "Walk the Narrow Path",
    "subtitle": "Build the character God trusts with kingdom exploits",
    "series": "Divine Keys for Spiritual Exploits",
    "volume": 4,
    "description": "Before God entrusts you with exploits, He builds your character. This volume walks through the narrow paths of submission, purity, loneliness, isolation, rejection and integrity that prepare you for kingdom trust.",
    "pullQuote": "The narrow path is not your obstacle to manifestation. It is your gateway to it.",
    "cover": "/import/covers/walk-the-narrow-path-2026-12c.jpg",
    "replacesCovers": ["walk-the-narrow-path.jpg", "walk-the-narrow-path-2026-12.jpg", "walk-the-narrow-path-2026-12b.jpg"]
  },
  {
    "slug": "isolated-for-distinction",
    "title": "Isolated for Distinction",
    "subtitle": "When God isolates you for your preparation",
    "series": "Divine Keys for Spiritual Exploits",
    "volume": 5,
    "description": "Isolation is not rejection — it is preparation. This volume reveals how God uses seasons of isolation to distinguish you and ready you for the manifestation of His purpose in your life.",
    "pullQuote": "Isolation is God's formula for distinction.",
    "cover": "/import/covers/isolated-for-distinction-2026-12b.jpg",
    "replacesCovers": ["isolated-for-distinction.jpg", "isolated-for-distinction-2026-12.jpg"]
  },
  {
    "slug": "laws-of-money",
    "title": "Understanding the Laws of Money",
    "series": "Divine Keys for Spiritual Exploits",
    "volume": 6,
    "description": "Money is governed by laws, and understanding them is the difference between striving and increase. This volume unveils the tripartite nature of money and the kingdom principles that govern wealth creation.",
    "pullQuote": "Money responds to laws, not to labour alone.",
    "cover": "/import/covers/laws-of-money-2026-12.jpg",
    "replacesCovers": ["laws-of-money.jpg"]
  },
  {
    "slug": "first-fruits",
    "title": "The Principle of First Fruits",
    "subtitle": "A believer's gateway to divine increase",
    "series": "Divine Keys for Spiritual Exploits",
    "volume": 7,
    "description": "The first fruits principle is a believer's gateway to divine increase. This volume unveils the power of honouring God with the first and the benefits that follow those who walk in this kingdom principle.",
    "pullQuote": "When you honour God with the first, you sanctify the rest.",
    "cover": "/import/covers/first-fruits-2026-12b.jpg",
    "replacesCovers": ["first-fruits.jpg", "first-fruits-2026-12.jpg"]
  },
  {
    "slug": "wisdom-of-innovation",
    "title": "The Wisdom of Innovation",
    "subtitle": "How to use your God-given creative abilities for kingdom success",
    "series": "Divine Keys for Spiritual Exploits",
    "volume": 8,
    "description": "God has placed creative ability in every believer. This volume unveils how to steward your God-given innovation and creativity for kingdom success in the marketplace and beyond.",
    "cover": "/import/covers/wisdom-of-innovation-2026-12b.jpg",
    "replacesCovers": ["wisdom-of-innovation.jpg", "wisdom-of-innovation-2026-12.jpg"]
  },
  {
    "slug": "power-of-the-wilderness",
    "title": "The Power of the Wilderness",
    "subtitle": "Trouble for Every Double",
    "series": "Divine Keys for Spiritual Exploits",
    "volume": 9,
    "description": "The wilderness is not a place of abandonment — it is a place of preparation. This volume reveals the divine purpose, strength and transformation God works in the seasons of wilderness in your life.",
    "cover": "/import/covers/power-of-the-wilderness-2026-12.jpg",
    "replacesCovers": ["power-of-the-wilderness.jpg"]
  },
  {
    "slug": "wealth-mindset",
    "title": "Building a Wealth Mindset",
    "subtitle": "From where you are to where you were created to be",
    "series": "Wealth and Business",
    "description": "Wealth begins in the mind. This book takes you from where you are to where you were created to be, renewing your thinking and aligning your mindset with God's design for increase.",
    "cover": "/import/covers/wealth-mindset-2026-12.jpg",
    "replacesCovers": ["wealth-mindset.jpg"]
  },
  {
    "slug": "grow-up-go-up",
    "title": "Grow Up to Go Up",
    "subtitle": "16 growth principles to help you succeed in your career",
    "series": "General",
    "description": "Growth precedes elevation. This book shares 16 growth principles to help you grow in character, grow in capacity, and go to greater heights in your career and calling.",
    "cover": "/import/covers/grow-up-go-up.jpg"
  },
  {
    "slug": "life-beyond-job",
    "title": "Life Beyond the Job",
    "subtitle": "25 lessons I learnt from a job loss",
    "series": "Wealth and Business",
    "description": "A job loss can be the doorway to your true purpose. In this book, Apostle Elijah Sinyinza shares 25 lessons learnt from a job loss — on purpose, freedom, faith, financial independence and legacy.",
    "cover": "/import/covers/life-beyond-job.jpg"
  },
  {
    "slug": "kingdom-principles-wealth-creation",
    "title": "Kingdom Principles of Wealth Creation",
    "series": "Wealth and Business",
    "description": "What makes some people achieve great success in a short time while others struggle all their lives? This book explores the kingdom principles that govern wealth creation — discovering your purpose, the two worlds of man, value and currency, the principle of demand, people, leadership, time and faith — for individuals, organisations and nations.",
    "pullQuote": "He who discovers his purpose discovers his wealth.",
    "cover": "/import/covers/kingdom-principles-wealth-creation.jpg"
  },
  {
    "slug": "truth-untold",
    "title": "Truth Untold",
    "subtitle": "The mystery of the antichrist and the rising prophetic church",
    "series": "Kingdom Living",
    "description": "A prophetic exploration of the mystery of the antichrist and the rise of the prophetic church in the end times. This book unveils truth the church must understand for this hour.",
    "cover": "/import/covers/truth-untold-2026-12b.jpg",
    "replacesCovers": ["truth-untold.jpg", "truth-untold-2026-12.jpg"]
  },
  {
    "slug": "voice-in-silence",
    "title": "The Voice in Silence",
    "subtitle": "Embracing the Holy Spirit for end-time manifestation of divine purpose",
    "series": "Kingdom Living",
    "description": "God still speaks — and often His voice is heard in the silence. This book invites every believer to embrace the Holy Spirit, learn to recognise and respond to His voice, and walk in the end-time manifestation of the purpose God has for their life.",
    "cover": "/import/covers/voice-in-silence.jpg"
  },
  {
    "slug": "speaking-in-tongues",
    "title": "Understanding the Purpose and Power of Speaking in Tongues",
    "subtitle": "Using heavenly language for earthly influence",
    "series": "Kingdom Living",
    "description": "Speaking in tongues is a heavenly language given to believers by the Holy Spirit. This book explains its purpose and its power, and shows how to use this gift to build up your spirit and bring heaven’s influence to bear on earth.",
    "cover": "/import/covers/speaking-in-tongues.jpg"
  },
  {
    "slug": "secret-place",
    "title": "The Secret Place of God",
    "subtitle": "Discover the place of intimacy, revelation and power that transforms your life",
    "series": "Kingdom Living",
    "description": "There is a place of intimacy with God that becomes the source of every spiritual exploit. This book invites you to enter, abide, experience and manifest — discovering the place of intimacy, revelation and power that transforms your life.",
    "cover": "/import/covers/secret-place-2026-12.jpg",
    "replacesCovers": ["secret-place.jpg"]
  },
  {
    "slug": "ten-success-lessons",
    "title": "10 Success Lessons Zambian Youths Must Learn from the Chinese",
    "subtitle": "A growth-focused approach to living a successful life",
    "series": "General",
    "description": "A growth-focused approach to living a successful life. This book draws ten practical success lessons from the Chinese work ethic and mindset that Zambian youths — and any young person — can apply to build a successful future.",
    "cover": "/import/covers/ten-success-lessons.jpg"
  },
  {
    "slug": "cryptocurrency-ai-beast",
    "title": "Cryptocurrency, Artificial Intelligence and the Image of the Beast",
    "series": "Divine Keys for Spiritual Exploits",
    "volume": 10,
    "description": "The convergence of cryptocurrency and artificial intelligence is reshaping the financial and political world. This volume unveils the prophetic significance of these technologies and what they mean for the end-time church.",
    "cover": "/import/covers/cryptocurrency-ai-beast-2026-12.jpg",
    "replacesCovers": ["cryptocurrency-ai-beast.jpg"]
  },
  {
    "slug": "rise-of-craftsman",
    "title": "The Rise of the Craftsman",
    "series": "Divine Keys for Spiritual Exploits",
    "volume": 11,
    "description": "God is raising craftsmen — people of skill, excellence and divine purpose who will build for the kingdom. This volume explores the spirit of craftsmanship and what it means to be built and sent by God.",
    "cover": "/import/covers/rise-of-craftsman-2026-12.jpg",
    "replacesCovers": ["rise-of-craftsman.jpg"]
  },
  {
    "slug": "manifesting-spirit-wisdom",
    "title": "Manifesting the Spirit of Wisdom",
    "series": "Divine Keys for Spiritual Exploits",
    "volume": 12,
    "description": "The spirit of wisdom is one of the most powerful gifts available to the believer. This volume teaches how to cultivate, walk in, and manifest the spirit of wisdom for kingdom impact in every sphere of life.",
    "cover": "/import/covers/manifesting-spirit-wisdom-2026-12.jpg",
    "replacesCovers": ["manifesting-spirit-wisdom.jpg"]
  },
  {
    "slug": "business-beyond-the-strategic-plan",
    "title": "Business Beyond the Strategic Plan",
    "series": "Wealth and Business",
    "subtitle": "Understanding the 5 Pillars of Organizational Transformation",
    "cover": "/import/covers/business-beyond-the-strategic-plan.jpg",
    "description": "To every executive leader in the corporate world, there is business beyond the strategic plan — and discovering this “business” is what will place a mark of distinction on you and separate you from average performers. This book unpacks the five pillars of organisational transformation: leadership, decision making, organisational culture, organisational structure and people management. It is written for directors, managers and students of management and leadership.",
    "pullQuote": "To grow is spontaneous but to trigger growth is intentional."
  },
  {
    "slug": "termites-in-the-guestroom",
    "title": "Termites in the Guestroom",
    "series": "Wealth and Business",
    "subtitle": "Dealing with poor culture in the workplace",
    "cover": "/import/covers/termites-in-the-guestroom.jpg",
    "description": "Just as termites find a way around every obstacle laid in their path, poor culture in the workplace has a way of navigating through deterrent measures and finding expression in different forms. Drawing on a real-life encounter with termites in a newly built house, this book sets out the principles and proven practical methods to identify undesirable cultural traits, understand them, and bring about a positive cultural shift that builds a high-performance team.",
    "pullQuote": "Culture has a way of navigating through various deterrent measures and finding expression in different formats."
  },
  {
    "slug": "realising-the-african-economic-dream",
    "title": "Realising the African Economic Dream",
    "subtitle": "Dealing with the 7 most deadly prosperity killer diseases",
    "series": "Wealth and Business",
    "cover": "/import/covers/realising-the-african-economic-dream.jpg",
    "description": "Why is Africa poor despite having all these natural resources? This book takes up that vital question and exposes the seven prosperity killer diseases holding the continent back: knowledge deficiency, time syndrome, the cancer of corruption, economic dependency syndrome, inferiority complex, leadership deficiency and fear of failure. Written as a voice of insight, correction and encouragement, it is addressed to every African — to leaders in political office, public service and business, and to entrepreneurs whose role in wealth creation cannot be ignored.",
    "pullQuote": "Prosperity in all its sense is about developing people and equipping them for a better tomorrow."
  },
  {
    "slug": "restoring-family-order-for-kingdom-prosperity",
    "title": "Restoring Family Order for Kingdom Prosperity",
    "series": "Kingdom Living",
    "cover": "/import/covers/restoring-family-order-for-kingdom-prosperity.jpg",
    "description": "One of the things God is doing in these last days is to raise kingdom families as the birthing place for the fulfilment of the end-time prophetic mandate of the church. The first institution God appointed to rule the earth and subdue it was not a business entity, political party or democratic government. It was the family; and as humanity heads towards the end of the age, there is a call for restoration of the ancient family order — in this book Apostle Elijah Sinyinza unveils this mystery encoded throughout the scriptures as prophetic symbolisms and patterns.",
    "pullQuote": "The only institution God has appointed as a perpetual instrument of establishing kingdom purpose on earth is the family."
  },
  {
    "slug": "wisdom-for-living-a-victorious-life",
    "title": "Wisdom for Living a Victorious Life",
    "series": "Kingdom Living",
    "cover": "/import/covers/wisdom-for-living-a-victorious-life.jpg",
    "description": "Born from years of notebooks filled during reading, observation of nature, encounters with people and meditation on the Scriptures, this small book gathers 100 quotes of life-transforming wisdom. Grouped into four broad categories, each quote is followed by an interpretation that unpacks the wisdom behind it — so you can begin at the start or go straight to the category you need. A resource for everyone determined to dig out every treasure of insight for personal growth, and to become a better and more productive person.",
    "pullQuote": "A mind you do not first challenge you cannot change."
  },
  {
    "slug": "managing-from-the-front",
    "title": "Managing from the Front",
    "subtitle": "Why business leaders need to pay attention to the front office",
    "series": "Wealth and Business",
    "cover": "/import/covers/managing-from-the-front-2026-12.jpg",
    "replacesCovers": ["managing-from-the-front.jpg"],
    "description": "If managers are going to succeed and produce extraordinary results as business leaders, they need to learn how to manage business from the front. Born out of real-life lessons documented in the workplace, this book is written to help organisational leaders battling to transform failed organisations into successful ones — to see things as they are, understand the business from the customer's perspective, and make sound business decisions on that basis.",
    "pullQuote": "Businesses which are likely to thrive in our age and time are those which are more customer-driven as opposed to those which are product or service-driven."
  }
];
