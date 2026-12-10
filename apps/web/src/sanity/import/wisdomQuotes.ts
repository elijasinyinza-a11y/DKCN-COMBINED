/**
 * Wisdom quotes for the daily keys, from "Wisdom for Living a Victorious Life"
 * by Apostle Elijah Sinyinza. Text as supplied by the author (10 Dec 2026), with the
 * "(1)" marker after each quote removed and typos fixed with his approval. Used by the Studio "Daily keys"
 * tool, which adds quotes that aren't in the Studio yet and never overwrites edits
 * made there. Add new quotes at the end as the author sends them.
 */
export type LibraryQuote = {
  number: number;
  quote: string;
  /** One string per paragraph. */
  interpretation: string[];
  scripture?: string;
  /** False keeps the quote out of the schedule (e.g. interpretation not finished). */
  ready?: boolean;
};

/** Bookstore listing the quotes come from (created by the Import books tool). */
export const wisdomBookSlug = "wisdom-for-living-a-victorious-life";

export const wisdomQuotes: LibraryQuote[] = [
  {
    "number": 1,
    "quote": "Every world is created by words and the birthing place is the mind.",
    "interpretation": [
      "Whatever we see in life is a product of words translated into tangible products. The magnificent buildings and skyscrapers in the beautiful cities of the world were words in the minds of the creators before they became reality.",
      "What do we learn from this?",
      "It is possible for you to create your own world by being intentional in choosing wisely the words you expose your mind to."
    ]
  },
  {
    "number": 2,
    "quote": "Trends are temporary. Principles are forever. Never live your life based on what's trending. Set the trend by living a principled life.",
    "interpretation": [
      "To live an effective life is not based on you following what is trending in society.",
      "Success in life is not about trends but about principles. If what is trending is contrary to the principles on which basis success is guaranteed in a specific area of life, then you better ignore the trends and consistently apply workable principles to achieve desired results."
    ]
  },
  {
    "number": 3,
    "quote": "Do not live for money. It’s not worth it. Live for purpose",
    "interpretation": [
      "Money, though it has the power to grant you access to any material possessions you may desire to have in life, is not worth the life of any man. In other words, no amount of money can be equated to the value of a life.",
      "Therefore, in all that you do, let not money be at the center stage. God created you not to make money but to fulfill a purpose. Money is not purpose. It is only a means to attain God’s purpose for your life."
    ]
  },
  {
    "number": 4,
    "quote": "What is spoken to you by men is likely to impact your life more than what is given to you.",
    "interpretation": [
      "What you receive from a man’s hand has the potential to change your outside conditions. What you hear through a man’s voice on the other hand has the potential to change your thoughts and ultimately transform your life forever. Remember; as a man thinks in his heart, so is he. What you hear is what conditions your heart and determines your thought patterns.",
      "Between the wisdom of the wise and the wealth of fools therefore, I choose to embrace wisdom."
    ]
  },
  {
    "number": 5,
    "quote": "You can't have a dream come true unless you have a dream.",
    "interpretation": [
      "In life, things don’t just happen. You must picture what you want to see and begin taking steps towards those goals.",
      "Don’t live in other people’s shadows of success. Believe in yourself and have your own aspirations.",
      "Believe me when I tell you that you are the next big thing the world is waiting to read about.",
      "Allow yourself to dream and look forward to your dream coming true."
    ]
  },
  {
    "number": 6,
    "quote": "If you cannot master your thoughts, you cannot master your life.",
    "interpretation": [
      "Everything you are today mirrors the pattern of your thoughts.",
      "Your job, your spouse, your car, the house you live in, the cleanliness of your environment, how organized your bedroom is, is all a representation of the pattern of your thoughts.",
      "To effectively manage your life therefore, you need to take full responsibility for what you allow your brain to think about."
    ]
  },
  {
    "number": 7,
    "quote": "Memory is for the past, sight is for the present and vision is for the future. You need all three to balance your walk and get to your destined end.",
    "interpretation": [
      "You should not neglect to know your past because it bears the record of what is happening in your life today. You are where you are, having the experiences you are having because of what happened in your past life.",
      "You should not neglect your today because it is the only opportunity you have to bring about positive change in your life.",
      "In like manner, you should not forget to plan and work towards a future you desire because the tomorrow you picture is the tomorrow you feature in."
    ]
  },
  {
    "number": 8,
    "quote": "Keep operating in your gift until who you are and what you do become inseparable.",
    "interpretation": [
      "Until who you are and what you do become inseparable, you have not lived your life to the fullest.",
      "Serve your gift to a point where when your name is mentioned people will automatically think about your work and when your work is mentioned, people will automatically think about your name. This is called the law of personal branding."
    ]
  },
  {
    "number": 9,
    "quote": "A life without discipline is a life without direction.",
    "interpretation": [
      "To get to a desired destination, you must have a direction, to go in your direction, you must maintain focus and to maintain focus, you must be disciplined.",
      "Your desired destination can be developing your career, building a business, getting married or fulfilling your life purpose.",
      "Whatever destination you need to get to, understand that discipline is the most valuable virtue you will need.",
      "Know this also that discipline is a product of habits and habits are a product of repeated action. Keep doing what you need to do for you to get to your desired destination."
    ]
  },
  {
    "number": 10,
    "quote": "Nothing can be formed outside until it is created from your inside. The inside is for creation, the outside is for formation.",
    "interpretation": [
      "There are two sides to every material thing on earth: Creation and formation. Creation is a product of imagination whilst formation is a product of skills. If you are going to succeed in life, learn to function effectively from both worlds. Be as imaginative as you can and ensure you develop the skills to actualize your imagination."
    ]
  },
  {
    "number": 11,
    "quote": "No person on planet earth has the capacity to become what they do not know. The golden key to manifestation is knowledge. This is a universal principle of life and human development and no one can change it.",
    "interpretation": [
      "This is a self-explanatory statement encouraging you to pursue knowledge as the key to your greatness.",
      "Ensure you develop reading habits which will propel you to the pinnacle of life’s possibilities in line with God’s purpose for your life."
    ]
  },
  {
    "number": 12,
    "quote": "Silence is not always a sign of weakness. Therein lies the key of wisdom",
    "interpretation": [
      "In life, you don’t speak because you must say something, but you speak because you have something to say.",
      "Every time you open your mouth to speak, two things happen:",
      "Firstly, you shape your world by those words you speak and secondly, you create an impression of who you are before the people you speak to.",
      "Understand that silence can sometimes be the loudest talk if you learn when and how to use it."
    ]
  },
  {
    "number": 13,
    "quote": "The only cost-free rehearsal platform you have in your life is your thoughts. The rest of it is reality and how you spend your time and resources on it matters.",
    "interpretation": [
      "Have the freedom for those wild imaginations of how you want your future to look like. It’s free. No one will charge you for that. Only ensure that when you have decided to actualize what you have been imagining, you take into account every small step to prove that the ideas are workable.",
      "Needless to say, don’t be afraid of failure. Better is one who makes a decision to do something and fails than one who refuses to make one because they are scared of failing."
    ]
  },
  {
    "number": 14,
    "quote": "When you read inspired material, it will catapult you to higher levels of insight.",
    "interpretation": [
      "When you decide to read what has been written by wise and knowledgeable men, you are literally standing on their shoulders and giving yourself an opportunity to see beyond what they saw and to excel beyond their highest levels of achievement.",
      "I personally call this the law of knowledge progression."
    ]
  },
  {
    "number": 15,
    "quote": "Until you understand that you are accountable not just for what you do but also for what you think, you are not ready for your place in life.",
    "interpretation": [
      "The discipline of success in life demands that you do not just account for your words and deeds but for your thoughts as well. Remember, as a man thinks in his heart so is he.",
      "What does this entail?",
      "Every thought moment of your life is a building block to the total sum of your achievements.",
      "Be careful with the thoughts you allow to occupy your mind at every instance if you are going to actualize the best of yourself in your lifetime; and when I say at every instance, I mean just that. There should be no room for idle thinking."
    ]
  },
  {
    "number": 16,
    "quote": "You cannot decide your destiny, you can only discover it.",
    "interpretation": [
      "God created every human being with a purpose. What you should become is not up to you. It is up to God. The only responsibility He has placed in your hands is for you to discover it and build knowledge and skills to actualize it."
    ]
  },
  {
    "number": 17,
    "quote": "The paradox of ignorance is that it is hard to get to the place where you begin acknowledging that the reason you are not moving forward is because you don’t know that you don’t know what you need to know for you to move forward.",
    "interpretation": [
      "The above is like a blind man who does not know he is blind and concludes that the darkness he sees is the reality everyone else sees. It takes a double miracle to come out of such levels of ignorance; and the first miracle is the ability to know who you are.",
      "Self-awareness brings you to a place where you realize that what you know is not enough to take you where you are supposed to be."
    ]
  },
  {
    "number": 18,
    "quote": "A vision is not in words but in conception. You cannot really formulate a vision. You can only conceive it.",
    "scripture": "Luke 10:18",
    "interpretation": [
      "Anytime you sit to write a vision for your personal life, company, church or family, remember that vision cannot be formulated but can only be conceived.",
      "A vision should be something you see with the eyes of your inner self rather than something you talk your way through. No wonder it is called vision. It’s not what you think but what you see.",
      "Regarding his vision to bring down the devil from his place, Jesus said “I saw Satan fall from heaven like lightning…” (Luke 10:18)",
      "Often times we read this scripture; we want to ask ourselves this question:",
      "“When did Jesus see the Devil fall from heaven like lightning?”",
      "Jesus saw satan fall from heaven when he conceived the vision of redemption through His death on the cross.",
      "To Jesus, a vision and reality are one and the same thing. What He has seen has become and what has become He has seen."
    ]
  },
  {
    "number": 19,
    "quote": "Life is like a farmer’s field. You become tomorrow what you sow today.",
    "interpretation": [
      "Every new day brings two things to your life: It brings opportunities to sow and opportunities to reap.",
      "The harvest you acquire today is a product of the seed you sowed yesterday and the seed you sow today will determine the harvest you will acquire tomorrow.",
      "Here lies wisdom: The ability to identify when to reap and when to sow is what separates the foolish from the wise.",
      "There are many people who are constantly seeking for a harvest even in places they did not sow."
    ]
  },
  {
    "number": 20,
    "quote": "Real readers don’t borrow books. They own books. What you treasure most you desire to own",
    "interpretation": [
      "One of the cultures we have tried to build in our contemporary African society, albeit with little success, is the culture of reading.",
      "A notable observation I have made with regards to this discipline is that those who have genuinely developed their reading culture will endeavor to own rather than to borrow the books they read.",
      "How many books do you own? How much are you willing to spend on books each time you have an opportunity to do so?",
      "That is the real test of your reading culture."
    ]
  },
  {
    "number": 21,
    "quote": "It is not enough just to think. The value of thinking is only realized through correct actions in the direction of your thoughts.",
    "interpretation": [
      "In as much as we are encouraged to develop our thinking through a positive reading culture, we need to understand that results are not a product of thoughts alone.",
      "The complete formula for achievement is derived from a combination of well-structured thoughts followed by the right action."
    ]
  },
  {
    "number": 22,
    "quote": "The paradox of knowledge is that the more I learn, the more I realize how much I don’t know.",
    "interpretation": [
      "It seems to me that every time I acquire new knowledge, it exposes a higher degree of my ignorance in that area.",
      "The more I learn, the more I realize how much more I need to learn to become the person I need to become."
    ]
  },
  {
    "number": 23,
    "quote": "Perception and reality are two different things but sometimes you can perceive the real thing.",
    "interpretation": [
      "To perceive is a product of your personal interpretation of circumstances as you view them through the window of your mental maps or paradigms.",
      "The accuracy of your mental maps therefore determines the accuracy of your perceptions.",
      "The gap between perception and reality is what brings about differences in opinion over matters and often leads to arguments.",
      "To those who have endeavored to develop themselves to the point of maturity, perception and reality are one and the same thing.",
      "It is from such a position that success and failure become predictable."
    ]
  },
  {
    "number": 24,
    "quote": "Longevity without legacy is vanity.",
    "interpretation": [
      "Life is not really about how long you live but how well you live. You were not born to die old but to die empty. Live everyday as if it was your last. Empty yourself of all that God has placed in your life.",
      "Are you a book writer? Write until you have no more to write about. Are you a singer? Sing until you have run out of your breath.",
      "Whatever you do, run your race and finish your course. Understand that you were born for greatness."
    ]
  },
  {
    "number": 25,
    "quote": "He who desires to impact a generation does not focus on the multitudes but aims to change a life at a time.",
    "interpretation": [
      "If you are at a place where no one seems to notice your work even when you know within your heart of hearts that you were born to influence multitudes in your generation, then you need to understand this fact that to impact a generation does not begin with multitudes. It starts with that one person you will have an opportunity to influence.",
      "The most effective carrier of your message is not you but the person whose life has been changed by the message you carry."
    ]
  },
  {
    "number": 26,
    "quote": "When your enemy cannot find fault in you, he chooses to use the very thing which sustains your integrity.",
    "interpretation": [
      "When the enemies of Daniel could not find fault on which basis they could pin him down, they decided to use his commitment to God as a basis for his downfall (Daniel 3)",
      "Herein lies a lesson for us to learn from:",
      "The fact that you live a straight life does not mean your enemies cannot find a way to get to you.",
      "When life serves you with such an unpleasant meal in the day of adversity, let your integrity speak for you before God and before men."
    ]
  },
  {
    "number": 27,
    "quote": "An independent life, much as it is sought after by all, simply exposes you to your weaknesses.",
    "interpretation": [
      "Many people seek to be independent in life. Children who have attained a certain age often feel burdened by their parents’ rules and seek to live by themselves, employees desire to leave their employment and work for themselves, pastors want to leave their spiritual fathers and establish their own churches and so on.",
      "In as much as it may sound like a good idea to become independent in a specific area of your life, there is wisdom worth considering:",
      "Your independence exposes you to your weaknesses more than it safeguards your life. Before you seek to become independent therefore, ensure you are fully prepared for the demands of independence."
    ]
  },
  {
    "number": 28,
    "quote": "The effectiveness of speech is not in the quantity of words but in the quality of words.",
    "interpretation": [
      "True wisdom lies not in how much you speak but how well you speak.",
      "A man who does not control his urge to speak will bring shame to himself and is likely to cause strife amongst his contemporaries.",
      "Understand that we do not often learn by how much we speak but by how much we listen.",
      "In the company of greatness therefore, I would rather listen more than I speak.",
      "In the bountifulness of his speech, a man uncovers his foolishness; but a quiet spirit is a fountain of wisdom."
    ]
  },
  {
    "number": 29,
    "quote": "Experience is a product of the past which benefits the present. Wisdom is a product of the present which benefits the future. Understanding is a timeless entity which undergirds both.",
    "scripture": "Proverbs 4:7",
    "interpretation": [
      "We are living in a time when experience is considered as one of the most valuable assets in the life of an individual.",
      "When one is looking for a job for example, their years of experience will place them at an advantaged position in comparison to those who have little or no experience in that field.",
      "This however is what we need to learn:",
      "Amongst these three virtues of life; experience, wisdom and understanding, understanding stands out as the most valuable resource.",
      "Experience originates from your past work and can only be applied in your present work. Wisdom is acquired in your present life to benefit your future but understanding can visit your past, use it to carry you through your present and help you to prepare for a future yet to be lived.",
      "What is our conclusion then?",
      "I quote the words of Solomon the great wise king:",
      "Wisdom is the principal thing; therefore, get wisdom: and with all thy getting get understanding (Proverbs 4:7)",
      "Let understanding cause you to stand out in every area of your life."
    ]
  },
  {
    "number": 30,
    "quote": "Attention is a price you have to pay. What you pay attention to is what will attend to your life.",
    "interpretation": [
      "We often say; “Pay attention to what I am saying.” Or “Pay attention to what the lecturer or teacher is teaching you in class.”",
      "I have a question for you:",
      "Have you ever wondered why attention has to be paid?",
      "Here is wisdom:",
      "Attention has to be paid because it is one of the currencies of human existence. There are four currencies in the existence of man: Life, Time, Attention and Money.",
      "The currency of eternity is life, the currency of life is time, the currency of time is attention and the currency of attention is money.",
      "What does this mean?",
      "What you spend your life on determines what you acquire in eternity.",
      "What you spend your time on determines what you become in life.",
      "What you spend your attention on determines what you gain in time.",
      "What you spend your money on determines what you will pay attention to in your life.",
      "This is the wisdom of currency.",
      "Many of us have been taught to seek for financial value as the most valued currency of existence; but here is the truth: Life, time and attention are the most valuable currencies of your existence.",
      "It matters most therefore how you spend them."
    ]
  },
  {
    "number": 31,
    "quote": "He who silences the past kills the future",
    "ready": false,
    "interpretation": [
      "The law of opposites or the law of retraction",
      "God often creates a past that gives birth to your future."
    ]
  },
  {
    "number": 32,
    "quote": "The greatest weakness in a man’s life is not the weakness but failure to acknowledge his own weakness",
    "interpretation": [
      "A weakness you cannot acknowledge you cannot deal with and a weakness you cannot deal with prevents you from exhibiting strength in that area of weakness.",
      "What destroys nations, communities, businesses, churches and families is not the strong elements of man’s character disposition but the weak side.",
      "It takes unusual boldness and selflessness to be cognizant of the fact that we are weak in certain areas and need to be perfected in strength in those areas of weakness."
    ]
  }
];
