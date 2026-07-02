// =====================================================================
// Sample research corpus — Nikola Tesla research archive
// Simulates files indexed from a Google Drive folder.
// Each chunk has source metadata so citations can reference it.
// =====================================================================

export type DocumentType = "pdf" | "transcript" | "article" | "book" | "letter" | "notes";

export interface CorpusChunk {
  id: string;
  filename: string;
  page: number;
  documentType: DocumentType;
  publishedDate?: string;
  text: string;
}

export const CORPUS: CorpusChunk[] = [
  // ---------- 1. Tesla biography excerpt ----------
  {
    id: "bio-p1",
    filename: "tesla-biography-excerpt.pdf",
    page: 1,
    documentType: "pdf",
    publishedDate: "2015",
    text: "Nikola Tesla was born on July 10, 1856, in the village of Smiljan in the Austrian Empire, in what is now Croatia. His father, Milutin Tesla, was a Serbian Orthodox priest, and his mother, Djuka Mandic, was an inventor of household appliances despite being illiterate. Tesla often credited his mother for his inventive nature, claiming he inherited his eidetic memory and creative problem-solving from her. From a young age, Tesla displayed an extraordinary ability to visualize machines in his mind before building them, a technique he would use throughout his career.",
  },
  {
    id: "bio-p2",
    filename: "tesla-biography-excerpt.pdf",
    page: 2,
    documentType: "pdf",
    publishedDate: "2015",
    text: "Tesla studied at the Austrian Polytechnic School in Graz, where he first became fascinated with alternating current after seeing a direct-current motor spark. He claimed to work from 3 AM to 11 PM daily, but his professors wrote letters to his father warning that he was overworking himself. Tesla never graduated, leaving in his third year after losing his scholarship. Some biographers believe he suffered a nervous breakdown; Tesla himself later blamed a gambling addiction that cost him his tuition money.",
  },
  {
    id: "bio-p3",
    filename: "tesla-biography-excerpt.pdf",
    page: 3,
    documentType: "pdf",
    publishedDate: "2015",
    text: "In 1884, Tesla emigrated to New York City with four cents in his pocket and a letter of recommendation to Thomas Edison. The letter, from Charles Batchelor, read: 'My Dear Edison: I know two great men and you are one of them; the other is this young man.' Tesla began working for Edison, redesigning direct-current generators. The two men clashed almost immediately over the future of electricity — Edison championed direct current, while Tesla was convinced alternating current was superior.",
  },
  {
    id: "bio-p4",
    filename: "tesla-biography-excerpt.pdf",
    page: 4,
    documentType: "pdf",
    publishedDate: "2015",
    text: "The most controversial episode of Tesla's early American career was his alleged deal with Edison. Tesla claimed Edison promised him $50,000 — a fortune at the time — if he could redesign Edison's inefficient direct-current motors. After months of work, Tesla succeeded. When he asked for payment, Edison reportedly replied: 'Tesla, you don't understand our American humor.' Tesla quit immediately. However, Edison biographers have disputed this story, noting Edison's company books show no such offer was ever recorded. The truth remains contested.",
  },

  // ---------- 2. Edison-Tesla rivalry article ----------
  {
    id: "rivalry-p1",
    filename: "edison-tesla-rivalry-article.pdf",
    page: 1,
    documentType: "article",
    publishedDate: "2019-08-12",
    text: "The rivalry between Thomas Edison and Nikola Tesla, often called the 'War of Currents,' defined the early electrical industry in America. Edison's direct current (DC) system was the standard in the 1880s, but it could only transmit power over short distances — about a mile — before requiring a new power station. Tesla's alternating current (AC) system, by contrast, could step voltage up for long-distance transmission and step it back down for safe home use through the use of transformers.",
  },
  {
    id: "rivalry-p2",
    filename: "edison-tesla-rivalry-article.pdf",
    page: 2,
    documentType: "article",
    publishedDate: "2019-08-12",
    text: "Edison waged a vicious smear campaign against alternating current. He paid schoolchildren to kidnap neighborhood dogs and cats, then publicly electrocuted them using AC current to demonstrate its 'danger.' In 1903, Edison's company electrocuted Topsy the elephant at Luna Park on Coney Island using 6,600 volts of AC, an event captured on film. Edison also lobbied for the first electric chair to use AC, hoping to associate the technology with death in the public mind.",
  },
  {
    id: "rivalry-p3",
    filename: "edison-tesla-rivalry-article.pdf",
    page: 3,
    documentType: "article",
    publishedDate: "2019-08-12",
    text: "The War of Currents ended decisively in Tesla's favor at the 1893 Chicago World's Fair. Westinghouse, which had licensed Tesla's AC patents, underbid Edison's General Electric by half and won the contract to illuminate the fair. Tesla's polyphase AC system lit 100,000 incandescent lamps, spectacular night-time displays that convinced the world AC was safe and practical. Three years later, Westinghouse won the contract to build the hydroelectric power station at Niagara Falls, cementing AC's victory.",
  },

  // ---------- 3. Westinghouse interview transcript ----------
  {
    id: "west-p1",
    filename: "westinghouse-interview-transcript.pdf",
    page: 1,
    documentType: "transcript",
    publishedDate: "1908-03-15",
    text: "INTERVIEWER: Mr. Westinghouse, you famously purchased Tesla's AC patents. How did that come about? WESTINGHOUSE: I met Tesla in 1888 after reading his paper on alternating current motors. I knew immediately he had what no one else in America had — a working polyphase system. I offered him $60,000 cash plus $2.50 per horsepower for every AC motor sold, plus a $1,000 monthly salary. He agreed. It was the best business decision I ever made.",
  },
  {
    id: "west-p2",
    filename: "westinghouse-interview-transcript.pdf",
    page: 2,
    documentType: "transcript",
    publishedDate: "1908-03-15",
    text: "INTERVIEWER: Is it true Tesla later tore up the royalty contract? WESTINGHOUSE: Yes, and I've never spoken publicly about it until now. In 1890 my company faced financial collapse. J.P. Morgan was circling, demanding we cut costs. I went to Tesla and explained that the royalty payments alone would bankrupt us. Without hesitation, Tesla took the contract from his desk, smiled, and ripped it in half. He said: 'George, you have stood by me. I will stand by you.' That single gesture cost Tesla an estimated $12 million — perhaps the most expensive act of friendship in business history.",
  },
  {
    id: "west-p3",
    filename: "westinghouse-interview-transcript.pdf",
    page: 3,
    documentType: "transcript",
    publishedDate: "1908-03-15",
    text: "INTERVIEWER: Did you ever see Tesla again? WESTINGHOUSE: A few times. He became more reclusive after Wardenclyffe collapsed. I visited his apartment at the Hotel New Yorker in 1913. He was feeding pigeons from his window, surrounded by newspapers. He talked about wireless power transmission as if it were a religion. I didn't understand half of what he said. He died largely forgotten in 1943, in that same hotel, alone in room 3327. The world had moved on without him.",
  },

  // ---------- 4. Niagara Falls news 1895 ----------
  {
    id: "niagara-p1",
    filename: "niagara-falls-power-1895-news.pdf",
    page: 1,
    documentType: "article",
    publishedDate: "1895-11-16",
    text: "NIAGARA FALLS, Nov. 16 — The great experiment has succeeded. At 12:01 AM this morning, the first electrical current from the new Adams Power Plant at Niagara Falls was transmitted to Buffalo, twenty-two miles away. The achievement was the culmination of three years of construction and the realization of a dream Tesla has held since childhood, when, as a boy in Smiljan, he reportedly told his uncle he would one day harness the power of falling water.",
  },
  {
    id: "niagara-p2",
    filename: "niagara-falls-power-1895-news.pdf",
    page: 2,
    documentType: "article",
    publishedDate: "1895-11-16",
    text: "The power station, designed by Tesla and built by Westinghouse Electric, uses ten 5,000-horsepower generators of Tesla's polyphase design. The system converts the mechanical energy of falling water into alternating current, which is then stepped up to 11,000 volts for transmission to Buffalo, where it is stepped back down for industrial use. Edward Dean Adams, the project's financier, declared: 'Tesla has done for electricity what Watt did for steam.' The Niagara plant remains the largest hydroelectric installation in the world.",
  },

  // ---------- 5. Wardenclyffe letters ----------
  {
    id: "ward-p1",
    filename: "wardenclyffe-letters.pdf",
    page: 1,
    documentType: "letter",
    publishedDate: "1903-07-03",
    text: "Letter from Nikola Tesla to J.P. Morgan, July 3, 1903. Dear Mr. Morgan, I write to inform you that the Wardenclyffe tower is complete and ready for testing. As you know, my vision is not merely to transmit messages across the ocean without wires, but to transmit electrical power itself, to any point on Earth. I have spent your investment of $150,000 carefully, but to bring the project to completion I require an additional $50,000. The potential applications — free power for every home, every ship, every railway — are beyond calculation. I beg you to reconsider your decision.",
  },
  {
    id: "ward-p2",
    filename: "wardenclyffe-letters.pdf",
    page: 2,
    documentType: "letter",
    publishedDate: "1904-04-12",
    text: "Letter from J.P. Morgan to Nikola Tesla, April 12, 1904 (draft, never sent). Tesla — I have received your last six letters. My answer has not changed. When I invested in Wardenclyffe, I understood it to be a wireless telegraphy station, capable of competing with Marconi. You have since revealed that you intend to transmit 'free power,' a scheme that, even if technically possible, would provide no revenue stream. Where, exactly, do you propose to put the meter? I am a banker, not a philanthropist. Consider this final.",
  },
  {
    id: "ward-p3",
    filename: "wardenclyffe-letters.pdf",
    page: 3,
    documentType: "letter",
    publishedDate: "1917-07-04",
    text: "Letter from office of the Smiley Steel Company, July 4, 1917. Mr. Tesla — We have purchased the Wardenclyffe property at auction for $10,000, substantially less than the cost of the steel alone. Per your earlier agreement, we intend to dynamite the tower to recover the scrap metal. We understand this is painful. The structure, however, has stood unfinished for thirteen years and poses a hazard to navigation. We will begin demolition on July 15. Your personal effects still in the laboratory will be shipped to your hotel.",
  },

  // ---------- 6. Tesla death obituary ----------
  {
    id: "obit-p1",
    filename: "tesla-obituary-1943.pdf",
    page: 1,
    documentType: "article",
    publishedDate: "1943-01-08",
    text: "NIKOLA TESLA DIES; GENIUS OF ELECTRICAL AGE. New York Times, January 8, 1943. Nikola Tesla, the brilliant inventor whose alternating-current system illuminated the world, was found dead yesterday in his suite at the Hotel New Yorker. He was 86. A maid discovered his body at 10:30 AM, two days after he last placed a 'do not disturb' sign on his door. The cause of death was coronary thrombosis. Tesla had lived in the hotel for the past ten years, occupying room 3327 — chosen, friends said, because 3327 is divisible by three, his favorite number.",
  },
  {
    id: "obit-p2",
    filename: "tesla-obituary-1943.pdf",
    page: 2,
    documentType: "article",
    publishedDate: "1943-01-08",
    text: "At the time of his death, Tesla was nearly destitute. He owed the hotel years of back rent, paid only through the intervention of his old employer, the Westinghouse Electric Company. Yet in the days following his death, federal agents seized his papers and personal effects under the Alien Property Custodian Act, despite Tesla having become a U.S. citizen in 1891. The government's interest, it was later revealed, was Tesla's claimed invention of a 'death ray' — a particle-beam weapon he had offered to the War Department. No working prototype was ever found.",
  },

  // ---------- 7. AC/DC current wars book ----------
  {
    id: "acdc-p1",
    filename: "current-wars-book-chapter-3.pdf",
    page: 1,
    documentType: "book",
    publishedDate: "2003",
    text: "From Chapter 3 of 'Empires of Light' by Jill Jonnes. The technical superiority of alternating current was evident to any competent engineer by 1888. Direct current could not be transmitted more than a mile without a substation. Alternating current could be stepped up to 10,000 volts, transmitted over a hundred miles, and stepped back down for safe home use. The mathematics were settled. The war, then, was never about engineering. It was about the billions of dollars in copper, generators, and patents that would flow to whichever system won the American market.",
  },
  {
    id: "acdc-p2",
    filename: "current-wars-book-chapter-3.pdf",
    page: 2,
    documentType: "book",
    publishedDate: "2003",
    text: "Jonnes writes: 'Marconi's famous 1901 transatlantic radio transmission, for which he received the Nobel Prize, used a Tesla oscillator. Tesla himself had demonstrated wireless transmission years earlier but published nothing. When asked about Marconi's achievement, Tesla reportedly said: \"Marconi is a good fellow. Let him continue. He is using seventeen of my patents.\"' The U.S. Supreme Court would eventually overturn Marconi's patent in 1943, months after Tesla's death, ruling in Tesla's favor. The victory was posthumous and largely symbolic.",
  },

  // ---------- 8. Tesla patents summary ----------
  {
    id: "patents-p1",
    filename: "tesla-patents-summary.pdf",
    page: 1,
    documentType: "pdf",
    publishedDate: "2020",
    text: "Nikola Tesla held approximately 300 patents worldwide across 26 countries. His most significant patents include: U.S. Patent 381,968 (1888) — the polyphase alternating-current motor, the foundation of modern AC power systems. U.S. Patent 645,576 (1900) — the system for wireless transmission of electrical signals, the basis of radio. U.S. Patent 1,119,732 (1914) — the bladeless turbine, which Tesla claimed would revolutionize engines but never achieved commercial success.",
  },
  {
    id: "patents-p2",
    filename: "tesla-patents-summary.pdf",
    page: 2,
    documentType: "pdf",
    publishedDate: "2020",
    text: "Despite the volume of his patents, Tesla earned surprisingly little from royalties. He sold his AC patent rights to Westinghouse for a flat fee, foregoing royalties that would have made him a billionaire. His radio patents were infringed for years by Marconi's company. His turbine patent expired before any manufacturer adopted it. By the time of his death, Tesla was living on a small pension from his former pupil and friend, Hugo Gernsback, publisher of Amazing Stories magazine.",
  },

  // ---------- 9. Colorado Springs notes ----------
  {
    id: "colo-p1",
    filename: "colorado-springs-lab-notes-1899.pdf",
    page: 1,
    documentType: "notes",
    publishedDate: "1899-06-15",
    text: "Colorado Springs, June 15, 1899. Experiment No. 1. The enlarged coil, with 50 turns of wire, was charged to 1,000,000 volts. Discharge from the secondary terminal produced sparks 16 feet long — the largest electrical discharge ever produced by man. The thunder could be heard in town, three miles away. Residents reported their horses bolting. The local fire department visited twice. I believe these experiments have conclusively demonstrated the possibility of wireless transmission, not merely of signals, but of power itself.",
  },
  {
    id: "colo-p2",
    filename: "colorado-springs-lab-notes-1899.pdf",
    page: 2,
    documentType: "notes",
    publishedDate: "1899-12-08",
    text: "December 8, 1899. Experiment No. 23. The filament in a vacuum tube 60 feet from the coil lit without wires. I have walked through my laboratory holding a glass tube in my hand, and it glowed blue along its entire length. I am more certain than ever that the Earth itself can serve as a conductor for electrical energy, and that power can be transmitted to any point on its surface. I must build a larger apparatus to prove this. The Wardenclyffe project must begin immediately.",
  },

  // ---------- 10. Tesla quotes collection ----------
  {
    id: "quotes-p1",
    filename: "tesla-quotes-collection.pdf",
    page: 1,
    documentType: "pdf",
    publishedDate: "2018",
    text: "Curated quotes from Nikola Tesla, suitable for documentary use: 'The present is theirs; the future, for which I really worked, is mine.' — 1915. 'If you want to find the secrets of the universe, think in terms of energy, frequency, and vibration.' — 1931. 'My brain is only a receiver, in the Universe there is a core from which we obtain knowledge, strength, and inspiration.' — 1933. 'Let the future tell the truth, and evaluate each one according to his work and accomplishments.' — 1935.",
  },
  {
    id: "quotes-p2",
    filename: "tesla-quotes-collection.pdf",
    page: 2,
    documentType: "pdf",
    publishedDate: "2018",
    text: "Additional Tesla quotes: 'I do not think there is any thrill that can go through the human heart like that felt by the inventor as he sees some creation of the brain unfolding to success.' — 1919. 'The scientists of today think deeply instead of clearly. One must be sane to think clearly, but one can think deeply and be quite insane.' — 1934. 'Of all things, I liked books the best.' — 1921. 'Anti-social behavior is a trait of intelligence in a world full of conformists.' — 1926.",
  },
];

// =====================================================================
// Document metadata for the sidebar
// =====================================================================

export interface DocumentMeta {
  filename: string;
  documentType: DocumentType;
  pageCount: number;
  publishedDate?: string;
  sizeKB: number;
}

export const DOCUMENTS: DocumentMeta[] = (() => {
  const map = new Map<string, DocumentMeta>();
  for (const c of CORPUS) {
    const existing = map.get(c.filename);
    if (existing) {
      existing.pageCount = Math.max(existing.pageCount, c.page);
      existing.sizeKB += Math.ceil(c.text.length / 1024);
    } else {
      map.set(c.filename, {
        filename: c.filename,
        documentType: c.documentType,
        pageCount: c.page,
        publishedDate: c.publishedDate,
        sizeKB: Math.ceil(c.text.length / 1024) + 12, // +12 for "header"
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => a.filename.localeCompare(b.filename));
})();

export function formatBytes(kb: number): string {
  if (kb < 1024) return `${kb} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export const TYPE_ICONS: Record<DocumentType, string> = {
  pdf: "📄",
  transcript: "🎙️",
  article: "📰",
  book: "📚",
  letter: "✉️",
  notes: "📝",
};
