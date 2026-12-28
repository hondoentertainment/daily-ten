import type { Answer } from "./match";

export type Puzzle = {
  id: string;
  prompt: string;
  /** Shown after the game: a source of doubt or a small extra fact. */
  note?: string;
  answers: Answer[];
};

/** "Name|other form|other form" */
function list(...rows: string[]): Answer[] {
  return rows.map((row) => {
    const [name, ...accept] = row.split("|");
    return accept.length ? { name: name!, accept } : { name: name! };
  });
}

/**
 * Lists that do not go out of date. Every list has exactly ten answers, in the order the prompt
 * describes. Append new puzzles at the end: the date picks by position, so inserting or removing
 * one changes which puzzle past and future dates show.
 */
export const PUZZLES: Puzzle[] = [
  {
    id: "us-states-area",
    prompt: "The ten largest US states by area",
    answers: list("Alaska", "Texas", "California", "Montana", "New Mexico", "Arizona", "Nevada", "Colorado", "Oregon", "Wyoming"),
  },
  {
    id: "pixar-first",
    prompt: "The first ten Pixar feature films, in release order",
    note: "Toy Story opened in 1995 and Up in 2009.",
    answers: list("Toy Story|Toy Story 1", "A Bug's Life", "Toy Story 2", "Monsters, Inc.|Monsters Incorporated", "Finding Nemo|Nemo", "The Incredibles", "Cars", "Ratatouille", "WALL-E|Walle", "Up"),
  },
  {
    id: "countries-area",
    prompt: "The ten largest countries by area",
    note: "China and the United States swap places depending on how coastal water and disputed land are counted.",
    answers: list("Russia", "Canada", "China", "United States|USA|US|America|United States of America", "Brazil", "Australia", "India", "Argentina", "Kazakhstan", "Algeria"),
  },
  {
    id: "elements-first",
    prompt: "The first ten elements of the periodic table",
    answers: list("Hydrogen", "Helium", "Lithium", "Beryllium", "Boron", "Carbon", "Nitrogen", "Oxygen", "Fluorine|Flourine", "Neon"),
  },
  {
    id: "presidents-first",
    prompt: "The first ten US presidents",
    answers: list("George Washington|Washington", "John Adams|Adams", "Thomas Jefferson|Jefferson", "James Madison|Madison", "James Monroe|Monroe", "John Quincy Adams|Quincy Adams|JQA", "Andrew Jackson|Jackson", "Martin Van Buren|Van Buren", "William Henry Harrison|William Harrison|Harrison", "John Tyler|Tyler"),
  },
  {
    id: "bond-first",
    prompt: "The first ten James Bond films made by Eon Productions, in release order",
    note: "Sean Connery starred in six of these, George Lazenby in one and Roger Moore in three.",
    answers: list("Dr. No|Doctor No", "From Russia with Love", "Goldfinger", "Thunderball", "You Only Live Twice", "On Her Majesty's Secret Service|OHMSS", "Diamonds Are Forever", "Live and Let Die", "The Man with the Golden Gun|Golden Gun", "The Spy Who Loved Me"),
  },
  {
    id: "mountains",
    prompt: "The ten highest mountains in the world",
    note: "All ten are more than 8,000 metres high, in the Himalayas and the Karakoram.",
    answers: list("Mount Everest|Everest|Mt Everest", "K2", "Kangchenjunga|Kanchenjunga", "Lhotse", "Makalu", "Cho Oyu", "Dhaulagiri", "Manaslu", "Nanga Parbat", "Annapurna"),
  },
  {
    id: "summer-hosts",
    prompt: "The host cities of the ten Summer Olympics from 1984 to 2020",
    note: "The 2020 Games were held in 2021.",
    answers: list("Los Angeles|LA", "Seoul", "Barcelona", "Atlanta", "Sydney", "Athens", "Beijing", "London", "Rio de Janeiro|Rio", "Tokyo"),
  },
  {
    id: "solar-system-size",
    prompt: "The ten largest objects in the solar system by diameter",
    note: "Two moons, Ganymede and Titan, are wider than the planet Mercury.",
    answers: list("The Sun", "Jupiter", "Saturn", "Uranus", "Neptune", "Earth", "Venus", "Mars", "Ganymede", "Titan"),
  },
  {
    id: "beatles-uk",
    prompt: "The first ten Beatles studio albums released in the UK, in order",
    note: "Magical Mystery Tour came out in Britain as a double EP, so it is not on this list.",
    answers: list("Please Please Me", "With the Beatles", "A Hard Day's Night", "Beatles for Sale", "Help!", "Rubber Soul", "Revolver", "Sgt. Pepper's Lonely Hearts Club Band|Sgt Pepper|Sgt Peppers|Sergeant Pepper|Sergeant Peppers", "The Beatles|White Album", "Yellow Submarine"),
  },
  {
    id: "decathlon",
    prompt: "The ten events of the men's decathlon, in the order they are held",
    answers: list("100 metres|100m|100 meters|100", "Long jump", "Shot put", "High jump", "400 metres|400m|400 meters|400", "110 metres hurdles|110m hurdles|110 meters hurdles|110 hurdles|Hurdles", "Discus throw|Discus", "Pole vault", "Javelin throw|Javelin", "1500 metres|1500m|1500 meters|1500"),
  },
  {
    id: "best-picture-2010s",
    prompt: "The ten Best Picture Oscar winners among films from 2010 to 2019",
    note: "Listed by film year. Parasite was the first winner not in English.",
    answers: list("The King's Speech", "The Artist", "Argo", "12 Years a Slave|Twelve Years a Slave", "Birdman", "Spotlight", "Moonlight", "The Shape of Water", "Green Book", "Parasite"),
  },
  {
    id: "scrabble",
    prompt: "The ten letters worth four points or more in English Scrabble",
    note: "Q and Z score 10, J and X score 8, K scores 5, and the other five score 4.",
    answers: list("Q", "Z", "J", "X", "K", "F", "H", "V", "W", "Y"),
  },
  {
    id: "canada-provinces",
    prompt: "The ten provinces of Canada, from largest to smallest",
    answers: list("Quebec", "Ontario", "British Columbia|BC", "Alberta", "Saskatchewan", "Manitoba", "Newfoundland and Labrador|Newfoundland", "New Brunswick", "Nova Scotia", "Prince Edward Island|PEI"),
  },
  {
    id: "mcu-first",
    prompt: "The first ten Marvel Cinematic Universe films, in release order",
    answers: list("Iron Man|Iron Man 1", "The Incredible Hulk|Hulk", "Iron Man 2", "Thor", "Captain America: The First Avenger|Captain America|The First Avenger", "The Avengers|Avengers Assemble", "Iron Man 3", "Thor: The Dark World|The Dark World", "Captain America: The Winter Soldier|The Winter Soldier", "Guardians of the Galaxy"),
  },
  {
    id: "brazil-neighbours",
    prompt: "The ten countries that share a land border with Brazil",
    note: "France is on the list because French Guiana is part of France. Chile and Ecuador do not touch Brazil.",
    answers: list("Argentina", "Bolivia", "Colombia", "France|French Guiana", "Guyana", "Paraguay", "Peru", "Suriname", "Uruguay", "Venezuela"),
  },
  {
    id: "ratified-first",
    prompt: "The first ten states to ratify the US Constitution, in order",
    answers: list("Delaware", "Pennsylvania", "New Jersey", "Georgia", "Connecticut", "Massachusetts", "Maryland", "South Carolina", "New Hampshire", "Virginia"),
  },
  {
    id: "disney-renaissance",
    prompt: "The ten Walt Disney Animation Studios films from 1989 to 1999",
    answers: list("The Little Mermaid", "The Rescuers Down Under|Rescuers", "Beauty and the Beast", "Aladdin", "The Lion King", "Pocahontas", "The Hunchback of Notre Dame|Hunchback", "Hercules", "Mulan", "Tarzan"),
  },
  {
    id: "home-runs",
    prompt: "The ten Major League players with the most career home runs",
    note: "From Barry Bonds with 762 to Frank Robinson with 586.",
    answers: list("Barry Bonds|Bonds", "Hank Aaron|Aaron|Henry Aaron", "Babe Ruth|Ruth", "Albert Pujols|Pujols", "Alex Rodriguez|A-Rod|Arod|Rodriguez", "Willie Mays|Mays", "Ken Griffey Jr.|Ken Griffey|Griffey", "Jim Thome|Thome", "Sammy Sosa|Sosa", "Frank Robinson|Robinson"),
  },
  {
    id: "greek-letters",
    prompt: "The first ten letters of the Greek alphabet",
    answers: list("Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta", "Eta", "Theta", "Iota", "Kappa"),
  },
  {
    id: "danube",
    prompt: "The ten countries the River Danube flows through or along",
    note: "They run from Germany, where the river rises, to its delta on the Black Sea.",
    answers: list("Germany", "Austria", "Slovakia", "Hungary", "Croatia", "Serbia", "Romania", "Bulgaria", "Moldova", "Ukraine"),
  },
  {
    id: "taylor-swift",
    prompt: "Taylor Swift's first ten studio albums, in release order",
    note: "This leaves out the re-recorded Taylor's Versions.",
    answers: list("Taylor Swift|Debut|Self titled", "Fearless", "Speak Now", "Red", "1989", "Reputation", "Lover", "Folklore", "Evermore", "Midnights"),
  },
  {
    id: "islands",
    prompt: "The ten largest islands in the world",
    note: "Australia is counted as a continent, so it is not on the list.",
    answers: list("Greenland", "New Guinea|Papua New Guinea", "Borneo", "Madagascar", "Baffin Island|Baffin", "Sumatra", "Honshu", "Victoria Island|Victoria", "Great Britain|Britain", "Ellesmere Island|Ellesmere"),
  },
  {
    id: "moonwalkers",
    prompt: "The first ten people to walk on the Moon",
    note: "Two per mission, on Apollo 11, 12, 14, 15 and 16. Gene Cernan and Harrison Schmitt followed on Apollo 17.",
    answers: list("Neil Armstrong|Armstrong", "Buzz Aldrin|Aldrin", "Pete Conrad|Conrad|Charles Conrad", "Alan Bean|Bean", "Alan Shepard|Shepard", "Edgar Mitchell|Mitchell|Ed Mitchell", "David Scott|Scott|Dave Scott", "James Irwin|Irwin|Jim Irwin", "John Young|Young", "Charles Duke|Duke|Charlie Duke"),
  },
  {
    id: "mississippi",
    prompt: "The ten US states the Mississippi River flows through or along",
    note: "Listed from its source in Minnesota to the Gulf.",
    answers: list("Minnesota", "Wisconsin", "Iowa", "Illinois", "Missouri", "Kentucky", "Tennessee", "Arkansas", "Mississippi", "Louisiana"),
  },
  {
    id: "monarchs",
    prompt: "The ten British monarchs from George III to Charles III",
    answers: list("George III", "George IV", "William IV", "Victoria|Queen Victoria", "Edward VII", "George V", "Edward VIII", "George VI", "Elizabeth II|Queen Elizabeth|Elizabeth", "Charles III|King Charles|Charles"),
  },
  {
    id: "nolan",
    prompt: "Christopher Nolan's first ten feature films, in release order",
    answers: list("Following", "Memento", "Insomnia", "Batman Begins", "The Prestige", "The Dark Knight", "Inception", "The Dark Knight Rises", "Interstellar", "Dunkirk"),
  },
  {
    id: "lakes",
    prompt: "The ten largest lakes in the world by surface area",
    note: "The salty Caspian Sea is usually counted as the largest lake.",
    answers: list("Caspian Sea|Caspian", "Lake Superior|Superior", "Lake Victoria|Victoria", "Lake Huron|Huron", "Lake Michigan|Michigan", "Lake Tanganyika|Tanganyika", "Lake Baikal|Baikal", "Great Bear Lake|Great Bear", "Lake Malawi|Malawi|Lake Nyasa", "Great Slave Lake|Great Slave"),
  },
  {
    id: "bible-books",
    prompt: "The first ten books of the Bible, in Protestant and Catholic order",
    answers: list("Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges", "Ruth", "1 Samuel|First Samuel|I Samuel|Samuel", "2 Samuel|Second Samuel|II Samuel"),
  },
  {
    id: "phonetic",
    prompt: "The code words for the letters A to J in the NATO phonetic alphabet",
    answers: list("Alfa|Alpha", "Bravo", "Charlie", "Delta", "Echo", "Foxtrot", "Golf", "Hotel", "India", "Juliett|Juliet"),
  },
  {
    id: "south-america",
    prompt: "The ten largest countries in South America by area",
    answers: list("Brazil", "Argentina", "Peru", "Colombia", "Bolivia", "Venezuela", "Chile", "Paraguay", "Ecuador", "Guyana"),
  },
  {
    id: "wes-anderson",
    prompt: "Wes Anderson's first ten feature films, in release order",
    answers: list("Bottle Rocket", "Rushmore", "The Royal Tenenbaums", "The Life Aquatic with Steve Zissou|The Life Aquatic|Life Aquatic", "The Darjeeling Limited", "Fantastic Mr. Fox|Fantastic Mister Fox", "Moonrise Kingdom", "The Grand Budapest Hotel", "Isle of Dogs", "The French Dispatch"),
  },
  {
    id: "latin-symbols",
    prompt: "The ten elements whose chemical symbols come from Latin names, such as Fe",
    note: "Tungsten's W comes from the German wolfram, so it does not count.",
    answers: list("Sodium", "Potassium", "Iron", "Copper", "Silver", "Tin", "Antimony", "Gold", "Mercury", "Lead"),
  },
  {
    id: "presidents-modern",
    prompt: "The ten US presidents who followed Harry Truman, in order",
    answers: list("Dwight D. Eisenhower|Dwight Eisenhower|Eisenhower|Ike", "John F. Kennedy|John Kennedy|Kennedy|JFK", "Lyndon B. Johnson|Lyndon Johnson|Johnson|LBJ", "Richard Nixon|Nixon", "Gerald Ford|Ford", "Jimmy Carter|Carter", "Ronald Reagan|Reagan", "George H. W. Bush|George Bush Sr|Bush Sr|Bush Senior|HW Bush|George Bush|Bush", "Bill Clinton|Clinton", "George W. Bush|Bush Jr|Bush Junior|W Bush|George Bush Jr"),
  },
  {
    id: "africa-area",
    prompt: "The ten largest countries in Africa by area",
    note: "Sudan was the largest until South Sudan became independent in 2011.",
    answers: list("Algeria", "Democratic Republic of the Congo|DR Congo|DRC|Congo|Democratic Republic of Congo", "Sudan", "Libya", "Chad", "Niger", "Angola", "Mali", "South Africa", "Ethiopia"),
  },
  {
    id: "twelve-days",
    prompt: "The first ten gifts in The Twelve Days of Christmas",
    note: "The last two are eleven pipers piping and twelve drummers drumming.",
    answers: list("Partridge in a pear tree|Partridge", "Turtle doves|Two turtle doves|Doves", "French hens|Three french hens|Hens", "Calling birds|Four calling birds|Colly birds", "Gold rings|Golden rings|Five gold rings|Five golden rings|Rings", "Geese a-laying|Six geese a-laying|Geese", "Swans a-swimming|Seven swans a-swimming|Swans", "Maids a-milking|Eight maids a-milking|Maids|Milkmaids", "Ladies dancing|Nine ladies dancing|Ladies", "Lords a-leaping|Ten lords a-leaping|Lords"),
  },
  {
    id: "winter-hosts",
    prompt: "The hosts of the ten Winter Olympics from 1992 to 2026",
    note: "Beijing is the only city to have hosted both Summer and Winter Games.",
    answers: list("Albertville", "Lillehammer", "Nagano", "Salt Lake City", "Turin|Torino", "Vancouver", "Sochi", "Pyeongchang", "Beijing", "Milan and Cortina d'Ampezzo|Milan Cortina|Milano Cortina|Milan|Milano|Cortina"),
  },
  {
    id: "roman-emperors",
    prompt: "The first ten Roman emperors, in order",
    note: "Galba, Otho and Vitellius all ruled within the single year AD 69.",
    answers: list("Augustus|Octavian", "Tiberius", "Caligula|Gaius", "Claudius", "Nero", "Galba", "Otho", "Vitellius", "Vespasian", "Titus"),
  },
  {
    id: "zodiac",
    prompt: "The first ten signs of the zodiac, starting with Aries",
    answers: list("Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn"),
  },
  {
    id: "shakespeare-tragedies",
    prompt: "Ten tragedies by Shakespeare",
    note: "Troilus and Cressida and Cymbeline are sometimes counted too, but not here.",
    answers: list("Titus Andronicus|Titus", "Romeo and Juliet", "Julius Caesar", "Hamlet", "Othello", "King Lear|Lear", "Macbeth", "Antony and Cleopatra|Anthony and Cleopatra", "Coriolanus", "Timon of Athens|Timon"),
  },
];
