export const tabs = {
  values: "Training",
  trainers: "Trainers",
  album: "Album",
  calendar: "Calendar",
  places: "Places",
  books: "Books",
  history: "History",
};
export type Category = keyof typeof tabs;
export type Entry = {
  id: string;
  section: Category | "intro" | "heading";
  label: string;
  title: string;
  body: string;
  media: string;
  day: string | null;
  annual: boolean;
  position: number;
  removed: boolean;
  version?: string;
};
export function entry(
  id: string,
  section: Entry["section"],
  title = "",
  label = "",
  body = "",
  media = "",
  position = 0,
): Entry {
  return {
    id,
    section,
    title,
    label,
    body,
    media,
    position,
    removed: false,
    day: null,
    annual: false,
  };
}

export const initial: Entry[] = [
  entry(
    "welcome",
    "intro",
    "Explore Uganda",
    "For God and My Country",
    "Welcome to the Patriotism School Hub. Discover the places and people behind Uganda’s story, share your school’s work and plan your next day of service.",
    "/uganda/90.jpg",
  ),
  entry(
    "heading-values",
    "heading",
    "Values of patriotism training",
    "In practice",
    "Six ways to put service, discipline and unity into practice at school.",
  ),
  entry(
    "heading-trainers",
    "heading",
    "Patriotism trainers of Uganda",
    "People",
    "National Secretariat for Patriotism Corps (NSPC)",
  ),
  entry(
    "heading-album",
    "heading",
    "Uganda in pictures and film",
    "Shared album",
    "Photographs and videos from across Uganda and our school communities.",
  ),
  entry(
    "heading-calendar",
    "heading",
    "Patriotism calendar",
    "Plan together",
    "National dates, observances and school events. Check lunar dates against local announcements.",
  ),
  entry(
    "heading-places",
    "heading",
    "Places to discover",
    "Across Uganda",
    "Find a place to study or visit. Save your favourites on this device.",
  ),
  entry(
    "heading-books",
    "heading",
    "Books by Ugandan authors",
    "Reading room",
    "Explore Uganda through fiction, poetry and personal stories.",
  ),
  entry(
    "heading-history",
    "heading",
    "Uganda through time",
    "Our history",
    "A timeline of turning points in Uganda’s history.",
  ),
];

const collections: Partial<Record<Category, string[][]>> = {
  values: [
    [
      "Physical training",
      "Strength and endurance",
      "Warm up together, practise safe exercises and set a team goal that includes classmates of different abilities.",
    ],
    [
      "Ideological mindset training",
      "Discipline and leadership",
      "Discuss what responsible leadership looks like. Take turns chairing a meeting and listening to different views.",
    ],
    [
      "Togetherness",
      "One Uganda",
      "Bring different classes together for a school project. Give every team member a responsibility and a voice.",
    ],
    [
      "Learning about our country",
      "History, geography and culture",
      "Trace the Nile on a map, interview a local elder or learn the story behind a national symbol.",
    ],
    [
      "Brotherhood and sisterhood",
      "Care and shared purpose",
      "Pair up with a new student, share study materials and challenge discrimination when you encounter it.",
    ],
    [
      "Living in peace and serving God",
      "Peace, faith and service",
      "Practise peaceful ways to resolve disagreements. Respect one another’s beliefs and serve your community together.",
    ],
  ],
  trainers: [
    [
      "Lt Gen Sam Kavuma",
      "Patriotism lecturer",
      "Land forces and peace support operations",
    ],
    [
      "Maj Gen Henry Matsiko",
      "Joint Staff Political Commissar",
      "Uganda Peoples’ Defence Forces",
    ],
    [
      "Brig Gen Charity Bainababo",
      "Patriotism trainer",
      "Women’s affairs, UPDF",
    ],
    [
      "Brig Gen Justus Rukundo",
      "Commandant",
      "Oliver Reginald Tambo Leadership School, Kaweweta",
    ],
    [
      "Mrs Pamela Watuwa",
      "Communication and public relations",
      "National Secretariat for Patriotism Corps",
    ],
  ],
  places: [
    [
      "Murchison Falls",
      "Northwestern Uganda",
      "The Victoria Nile surges through a narrow gorge on its way to Lake Albert.",
      "62",
    ],
    [
      "Lake Mburo National Park",
      "Western Uganda",
      "Look for zebra, impala and waterbirds among the park’s lakes and acacia woodland.",
      "60",
    ],
    [
      "Fort Patiko",
      "Northern Uganda",
      "Stone walls near Gulu mark a site connected to the region’s nineteenth-century slave trade.",
      "0",
    ],
    [
      "Rwenzori Mountains",
      "Western Uganda",
      "High valleys, giant lobelias and glacial peaks line Uganda’s border with the Democratic Republic of the Congo.",
      "63",
    ],
    [
      "Source of the Nile",
      "Jinja",
      "At Jinja, the Victoria Nile leaves Lake Victoria. The Source of the Nile Bridge spans the river downstream.",
      "3",
    ],
    [
      "Igongo Cultural Centre",
      "Mbarara",
      "Explore the history, food and traditions of southwestern Uganda at the Eriijukiro museum.",
    ],
    [
      "Lake Bunyonyi",
      "Southwestern Uganda",
      "Terraced hills surround the islands of this highland lake between Kabale and Kisoro.",
      "55",
    ],
  ],
  album: [
    [
      "Dancers in Kampala",
      "Culture",
      "A dance performance in Uganda’s capital.",
      "39",
    ],
    ["Lake Bunyonyi", "Kigezi", "Islands and farms along the lakeshore.", "55"],
    ["The Nile at Murchison Falls", "Nature", "A view across the falls.", "62"],
    ["Bunyonyi shoreline", "Kigezi", "A lakeside camp among the trees.", "58"],
    [
      "Kampala skyline",
      "Central Uganda",
      "The city seen across flowering trees.",
      "9",
    ],
    [
      "Source of the Nile Bridge",
      "Jinja",
      "Looking across the Victoria Nile.",
      "3",
    ],
    [
      "Independence Monument",
      "Kampala",
      "The monument commemorates Uganda’s independence in 1962.",
      "50",
    ],
  ],
  books: [
    [
      "Kintu",
      "Jennifer Nansubuga Makumbi",
      "A family story spanning generations, from the kingdom of Buganda to present-day Uganda.",
    ],
    [
      "Song of Lawino",
      "Okot p’Bitek",
      "An extended poem in which Lawino speaks about language, identity and cultural change.",
    ],
    [
      "The First Woman",
      "Jennifer Nansubuga Makumbi",
      "Kirabo grows up in rural Uganda, searching for her mother and a sense of belonging.",
    ],
    [
      "Abyssinian Chronicles",
      "Moses Isegawa",
      "A family’s experience of political and social upheaval in Uganda.",
    ],
  ],
  history: [
    [
      "British protectorate",
      "1894",
      "Britain declares a protectorate over Buganda, later extended to neighbouring territories.",
    ],
    [
      "Independence",
      "9 October 1962",
      "Uganda gains independence from Britain.",
      "50",
    ],
    [
      "The Amin years",
      "1971–1979",
      "Idi Amin takes power in a military coup. The period is marked by persecution, displacement and loss of life.",
    ],
    [
      "Change of government",
      "1986",
      "The National Resistance Army enters Kampala and Yoweri Museveni becomes president.",
    ],
    [
      "A new constitution",
      "8 October 1995",
      "Uganda adopts a constitution that sets out citizens’ rights and responsibilities and the structure of government.",
      "46",
    ],
  ],
};
for (const [section, items] of Object.entries(collections)) {
  items.forEach(([title, label, body, photo], i) =>
    initial.push(
      entry(
        section + "-" + i,
        section as Category,
        title,
        label,
        body,
        photo ? "/uganda/" + photo + ".jpg" : "",
        i + 1,
      ),
    ),
  );
}
const dates = [
  ["01-01", "New Year’s Day"],
  ["01-26", "NRM Liberation Day"],
  ["02-16", "Archbishop Janani Luwum Day"],
  ["03-08", "International Women’s Day"],
  ["03-20", "Eid al-Fitr", "Lunar date"],
  ["04-03", "Good Friday", "2026"],
  ["04-06", "Easter Monday", "2026"],
  ["05-01", "Labour Day"],
  ["05-27", "Eid al-Adha", "Lunar date"],
  ["06-03", "Uganda Martyrs’ Day"],
  ["06-09", "National Heroes’ Day"],
  ["10-09", "Independence Day"],
  ["12-25", "Christmas Day"],
  ["12-26", "Boxing Day"],
  ["02-06", "Tarehe Sita", "Observance"],
  ["06-16", "Day of the African Child", "Observance"],
  ["06-20", "World Refugee Day", "Observance"],
  ["08-12", "International Youth Day", "Observance"],
  ["12-01", "World AIDS Day", "Observance"],
  ["12-10", "Human Rights Day", "Observance"],
];
for (const [date, title, type] of dates) {
  initial.push({
    ...entry(
      "date-" + date,
      "calendar",
      title,
      type === "Observance"
        ? type
        : type === "Lunar date"
          ? "Subject to moon sighting"
          : "Public holiday",
    ),
    day: "2026-" + date,
    annual: !type || type === "Observance",
  });
}
export function calendarDays(items: Entry[], year: number) {
  return items
    .flatMap((item) => {
      if (!item.day || (!item.annual && Number(item.day.slice(0, 4)) !== year))
        return [];
      const date = year + item.day.slice(4);
      const time = new Date(date + "T00:00:00Z");
      return !isNaN(time.getTime()) && time.toISOString().startsWith(date)
        ? [{ item, date }]
        : [];
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}
