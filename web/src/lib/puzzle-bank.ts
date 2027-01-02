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
 * describes. The date picks by position, so never insert or remove one in the middle. To add more,
 * append them here and add a line to ROTATIONS, which keeps past dates as they were.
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
  {
    id: "two-word-states",
    prompt: "The ten US states with two-word names",
    answers: list("New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Rhode Island", "South Carolina", "South Dakota", "West Virginia"),
  },
  {
    id: "star-wars",
    prompt: "The first ten live-action Star Wars films shown in cinemas, in release order",
    note: "The animated film The Clone Wars from 2008 is not counted.",
    answers: list("A New Hope|Star Wars|Star Wars A New Hope|Episode IV", "The Empire Strikes Back|Empire|Episode V", "Return of the Jedi|Jedi|Episode VI", "The Phantom Menace|Episode I", "Attack of the Clones|Episode II", "Revenge of the Sith|Episode III", "The Force Awakens|Episode VII", "Rogue One", "The Last Jedi|Episode VIII", "Solo|Solo A Star Wars Story"),
  },
  {
    id: "mohs",
    prompt: "The ten minerals of the Mohs hardness scale, from softest to hardest",
    answers: list("Talc", "Gypsum", "Calcite", "Fluorite", "Apatite", "Orthoclase feldspar|Orthoclase|Feldspar", "Quartz", "Topaz", "Corundum|Sapphire|Ruby", "Diamond"),
  },
  {
    id: "world-cup-hosts",
    prompt: "The hosts of the ten men's football World Cups from 1986 to 2022",
    note: "Two countries shared the 2002 tournament. Naming either one counts.",
    answers: list("Mexico", "Italy", "United States|USA|US|America", "France", "South Korea and Japan|Japan and South Korea|Korea and Japan|Japan|South Korea|Korea", "Germany", "South Africa", "Brazil", "Russia", "Qatar"),
  },
  {
    id: "pokemon",
    prompt: "The first ten Pokémon in the Pokédex",
    answers: list("Bulbasaur", "Ivysaur", "Venusaur", "Charmander", "Charmeleon", "Charizard", "Squirtle", "Wartortle", "Blastoise", "Caterpie"),
  },
  {
    id: "uk-prime-ministers",
    prompt: "The ten people who became UK prime minister from 1964 to 2019",
    answers: list("Harold Wilson|Wilson", "Edward Heath|Ted Heath|Heath", "James Callaghan|Jim Callaghan|Callaghan", "Margaret Thatcher|Thatcher", "John Major|Major", "Tony Blair|Blair", "Gordon Brown|Brown", "David Cameron|Cameron", "Theresa May|May", "Boris Johnson|Johnson"),
  },
  {
    id: "poker-hands",
    prompt: "The ten poker hands, from best to worst",
    answers: list("Royal flush", "Straight flush", "Four of a kind|Quads", "Full house", "Flush", "Straight", "Three of a kind|Trips", "Two pair|Two pairs", "One pair|Pair|A pair", "High card"),
  },
  {
    id: "ghibli",
    prompt: "The first ten Studio Ghibli feature films, in release order",
    note: "Nausicaä of the Valley of the Wind came out before the studio was founded.",
    answers: list("Castle in the Sky|Laputa|Laputa Castle in the Sky", "Grave of the Fireflies", "My Neighbor Totoro|My Neighbour Totoro|Totoro", "Kiki's Delivery Service|Kiki", "Only Yesterday", "Porco Rosso", "Pom Poko", "Whisper of the Heart", "Princess Mononoke|Mononoke", "My Neighbors the Yamadas|My Neighbours the Yamadas|The Yamadas"),
  },
  {
    id: "i-70",
    prompt: "The ten US states crossed by Interstate 70",
    note: "It runs from Cove Fort to Baltimore.",
    answers: list("Utah", "Colorado", "Kansas", "Missouri", "Illinois", "Indiana", "Ohio", "West Virginia", "Pennsylvania", "Maryland"),
  },
  {
    id: "best-picture-1990s",
    prompt: "The ten Best Picture Oscar winners among films from 1990 to 1999",
    answers: list("Dances with Wolves", "The Silence of the Lambs", "Unforgiven", "Schindler's List", "Forrest Gump", "Braveheart", "The English Patient", "Titanic", "Shakespeare in Love", "American Beauty"),
  },
  {
    id: "plagues",
    prompt: "The ten plagues of Egypt in the Book of Exodus",
    answers: list("Water turned to blood|Blood|Nile turned to blood|Water to blood", "Frogs", "Lice|Gnats", "Flies|Wild animals", "Death of livestock|Livestock|Cattle|Pestilence", "Boils", "Hail", "Locusts", "Darkness", "Death of the firstborn|Firstborn|Death of firstborn|Killing of the firstborn"),
  },
  {
    id: "coldplay",
    prompt: "Coldplay's first ten studio albums, in release order",
    answers: list("Parachutes", "A Rush of Blood to the Head", "X&Y|X and Y", "Viva la Vida|Viva la Vida or Death and All His Friends", "Mylo Xyloto", "Ghost Stories", "A Head Full of Dreams", "Everyday Life", "Music of the Spheres", "Moon Music"),
  },
  {
    id: "capitals",
    prompt: "The capitals of the ten largest countries in the world by area",
    answers: list("Moscow", "Ottawa", "Beijing|Peking", "Washington, D.C.|Washington", "Brasília", "Canberra", "New Delhi|Delhi", "Buenos Aires", "Astana|Nur-Sultan", "Algiers"),
  },
  {
    id: "baseball-positions",
    prompt: "The ten positions in a baseball line-up today: nine fielders and one more",
    answers: list("Pitcher", "Catcher", "First base|First baseman|1B", "Second base|Second baseman|2B", "Third base|Third baseman|3B", "Shortstop", "Left field|Left fielder", "Center field|Centre field|Center fielder", "Right field|Right fielder", "Designated hitter|DH"),
  },
  {
    id: "tarantino",
    prompt: "Quentin Tarantino's first ten feature films, in release order",
    note: "Tarantino counts the two parts of Kill Bill as one film.",
    answers: list("Reservoir Dogs", "Pulp Fiction", "Jackie Brown", "Kill Bill: Volume 1|Kill Bill 1|Kill Bill Vol 1|Kill Bill", "Kill Bill: Volume 2|Kill Bill 2|Kill Bill Vol 2", "Death Proof", "Inglourious Basterds|Inglorious Bastards", "Django Unchained|Django", "The Hateful Eight|Hateful 8", "Once Upon a Time in Hollywood"),
  },
  {
    id: "elements-second",
    prompt: "Elements 11 to 20 of the periodic table",
    answers: list("Sodium", "Magnesium", "Aluminum|Aluminium", "Silicon", "Phosphorus", "Sulfur|Sulphur", "Chlorine", "Argon", "Potassium", "Calcium"),
  },
  {
    id: "summer-hosts-early",
    prompt: "The host cities of the ten Summer Olympics from 1936 to 1980",
    note: "No Games were held in 1940 or 1944.",
    answers: list("Berlin", "London", "Helsinki", "Melbourne", "Rome", "Tokyo", "Mexico City", "Munich", "Montreal", "Moscow"),
  },
  {
    id: "vice-presidents",
    prompt: "The ten US vice presidents who followed Gerald Ford, in order",
    answers: list("Nelson Rockefeller|Rockefeller", "Walter Mondale|Mondale", "George H. W. Bush|Bush|George Bush|George HW Bush", "Dan Quayle|Quayle", "Al Gore|Gore", "Dick Cheney|Cheney", "Joe Biden|Biden", "Mike Pence|Pence", "Kamala Harris|Harris", "JD Vance|Vance"),
  },
  {
    id: "si-prefixes",
    prompt: "The ten metric prefixes for a thousand and above, from smallest to largest",
    note: "The last two were added in 2022.",
    answers: list("Kilo", "Mega", "Giga", "Tera", "Peta", "Exa", "Zetta", "Yotta", "Ronna", "Quetta"),
  },
  {
    id: "doctors",
    prompt: "The actors who played the first ten Doctors in Doctor Who, in order",
    note: "John Hurt's War Doctor is not one of the numbered Doctors.",
    answers: list("William Hartnell|Hartnell", "Patrick Troughton|Troughton", "Jon Pertwee|Pertwee", "Tom Baker", "Peter Davison|Davison", "Colin Baker", "Sylvester McCoy|McCoy", "Paul McGann|McGann", "Christopher Eccleston|Eccleston", "David Tennant|Tennant"),
  },
  {
    id: "clouds",
    prompt: "The ten basic types of cloud",
    note: "High clouds start with cirro, and middle ones usually with alto.",
    answers: list("Cirrus", "Cirrocumulus", "Cirrostratus", "Altocumulus", "Altostratus", "Nimbostratus", "Stratocumulus", "Stratus", "Cumulus", "Cumulonimbus"),
  },
  {
    id: "pink-floyd",
    prompt: "Pink Floyd's first ten studio albums, in release order",
    answers: list("The Piper at the Gates of Dawn|Piper at the Gates of Dawn", "A Saucerful of Secrets", "More", "Ummagumma", "Atom Heart Mother", "Meddle", "Obscured by Clouds", "The Dark Side of the Moon", "Wish You Were Here", "Animals"),
  },
  {
    id: "asean",
    prompt: "The first ten member countries of ASEAN, in alphabetical order",
    note: "Timor-Leste became the eleventh in 2025.",
    answers: list("Brunei", "Cambodia", "Indonesia", "Laos", "Malaysia", "Myanmar|Burma", "Philippines", "Singapore", "Thailand", "Vietnam|Viet Nam"),
  },
  {
    id: "presidents-lincoln",
    prompt: "The ten US presidents who followed James Buchanan, in order",
    note: "Grover Cleveland served twice, before and after Benjamin Harrison.",
    answers: list("Abraham Lincoln|Lincoln", "Andrew Johnson|Johnson", "Ulysses S. Grant|Ulysses Grant|Grant", "Rutherford B. Hayes|Rutherford Hayes|Hayes", "James A. Garfield|James Garfield|Garfield", "Chester A. Arthur|Chester Arthur|Arthur", "Grover Cleveland|Cleveland", "Benjamin Harrison|Harrison", "William McKinley|McKinley", "Theodore Roosevelt|Teddy Roosevelt|Roosevelt"),
  },
  {
    id: "best-picture-2000s",
    prompt: "The ten Best Picture Oscar winners among films from 2000 to 2009",
    answers: list("Gladiator", "A Beautiful Mind", "Chicago", "The Lord of the Rings: The Return of the King|The Return of the King|Lord of the Rings", "Million Dollar Baby", "Crash", "The Departed", "No Country for Old Men", "Slumdog Millionaire", "The Hurt Locker"),
  },
  {
    id: "spanish-numbers",
    prompt: "The Spanish words for the numbers one to ten",
    answers: list("Uno", "Dos", "Tres", "Cuatro", "Cinco", "Seis", "Siete", "Ocho", "Nueve", "Diez"),
  },
  {
    id: "bond-next",
    prompt: "James Bond films 11 to 20 in the Eon Productions series, in release order",
    note: "Roger Moore, Timothy Dalton and Pierce Brosnan share these ten.",
    answers: list("Moonraker", "For Your Eyes Only", "Octopussy", "A View to a Kill", "The Living Daylights", "Licence to Kill|License to Kill", "GoldenEye", "Tomorrow Never Dies", "The World Is Not Enough", "Die Another Day"),
  },
  {
    id: "popes",
    prompt: "The ten popes from 1878 to 2013",
    note: "John Paul I was pope for 33 days.",
    answers: list("Leo XIII", "Pius X", "Benedict XV", "Pius XI", "Pius XII", "John XXIII", "Paul VI", "John Paul I", "John Paul II", "Benedict XVI"),
  },
  {
    id: "android",
    prompt: "The first ten Android versions named after sweet things, in alphabetical order",
    answers: list("Cupcake", "Donut|Doughnut", "Eclair", "Froyo|Frozen yogurt", "Gingerbread", "Honeycomb", "Ice Cream Sandwich", "Jelly Bean", "KitKat", "Lollipop"),
  },
  {
    id: "greek-letters-last",
    prompt: "The last ten letters of the Greek alphabet",
    answers: list("Omicron", "Pi", "Rho", "Sigma", "Tau", "Upsilon", "Phi", "Chi", "Psi", "Omega"),
  },
  {
    id: "u2",
    prompt: "U2's first ten studio albums, in release order",
    answers: list("Boy", "October", "War", "The Unforgettable Fire", "The Joshua Tree", "Rattle and Hum", "Achtung Baby", "Zooropa", "Pop", "All That You Can't Leave Behind"),
  },
  {
    id: "shakespeare-histories",
    prompt: "The ten history plays by Shakespeare",
    answers: list("King John", "Richard II", "Henry IV, Part 1|1 Henry IV", "Henry IV, Part 2|2 Henry IV", "Henry V", "Henry VI, Part 1|1 Henry VI", "Henry VI, Part 2|2 Henry VI", "Henry VI, Part 3|3 Henry VI", "Richard III", "Henry VIII"),
  },
  {
    id: "big-ten",
    prompt: "The ten members of the Big Ten Conference in the 1960s",
    answers: list("Illinois", "Indiana", "Iowa", "Michigan", "Michigan State", "Minnesota", "Northwestern", "Ohio State", "Purdue", "Wisconsin"),
  },
  {
    id: "star-trek",
    prompt: "The first ten Star Trek films, in release order",
    answers: list("Star Trek: The Motion Picture|The Motion Picture", "The Wrath of Khan|Wrath of Khan|Star Trek II", "The Search for Spock|Search for Spock|Star Trek III", "The Voyage Home|Voyage Home|Star Trek IV", "The Final Frontier|Final Frontier|Star Trek V", "The Undiscovered Country|Undiscovered Country|Star Trek VI", "Generations|Star Trek Generations", "First Contact|Star Trek First Contact", "Insurrection|Star Trek Insurrection", "Nemesis|Star Trek Nemesis"),
  },
  {
    id: "new-testament",
    prompt: "The first ten books of the New Testament",
    answers: list("Matthew", "Mark", "Luke", "John", "Acts|Acts of the Apostles", "Romans", "1 Corinthians|First Corinthians", "2 Corinthians|Second Corinthians", "Galatians", "Ephesians"),
  },
  {
    id: "primes",
    prompt: "The first ten prime numbers",
    note: "The number 1 does not count as prime.",
    answers: list("2|Two", "3|Three", "5|Five", "7|Seven", "11|Eleven", "13|Thirteen", "17|Seventeen", "19|Nineteen", "23|Twenty three", "29|Twenty nine"),
  },
];

/**
 * From each date, the lists then in the bank are shown in turn, starting with the newest.
 * Keep old lines: they decide what the archive shows.
 */
export const ROTATIONS = [
  { from: "2026-12-28", size: 40, start: 15 },
  { from: "2027-01-11", size: 76, start: 40 },
];
