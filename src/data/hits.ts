import type { Track } from "../types/game";
import { shuffleTracks } from "../utils/deck";
import { ALL_ERAS, isYearInEras, type Era, type Genre } from "./builtinPlaylists";

/**
 * Well-known songs with the year they first came out: year|artist|title|genres.
 * Hand-picked, so a mix is ready at once. Spotify is asked for each song shortly before it is played.
 */
const HITS = `
1963|The Beatles|I Want to Hold Your Hand|Pop,Rock
1963|The Beatles|She Loves You|Pop,Rock
1964|The Beatles|A Hard Day's Night|Pop,Rock
1965|The Beatles|Yesterday|Pop
1965|The Beatles|Help!|Pop,Rock
1966|The Beatles|Yellow Submarine|Pop
1968|The Beatles|Hey Jude|Pop,Rock
1969|The Beatles|Here Comes the Sun|Pop
1969|The Beatles|Come Together|Rock
1963|The Beach Boys|Surfin' U.S.A.|Pop
1966|The Beach Boys|Good Vibrations|Pop
1966|The Beach Boys|Wouldn't It Be Nice|Pop
1965|The Mamas & The Papas|California Dreamin'|Pop
1966|The Monkees|I'm a Believer|Pop
1967|The Monkees|Daydream Believer|Pop
1969|The Archies|Sugar, Sugar|Pop
1966|Frank Sinatra|Strangers in the Night|Pop,Jazz
1969|Frank Sinatra|My Way|Pop,Jazz
1964|Roy Orbison|Oh, Pretty Woman|Pop,Rock
1961|Ben E. King|Stand by Me|Pop,R&B
1961|The Tokens|The Lion Sleeps Tonight|Pop
1969|Neil Diamond|Sweet Caroline|Pop
1965|Sonny & Cher|I Got You Babe|Pop
1965|The Righteous Brothers|Unchained Melody|Pop
1967|Procol Harum|A Whiter Shade of Pale|Rock,Pop
1967|Frankie Valli|Can't Take My Eyes Off You|Pop
1968|Simon & Garfunkel|Mrs. Robinson|Pop
1961|Elvis Presley|Can't Help Falling in Love|Pop
1960|Elvis Presley|It's Now or Never|Pop
1969|Elvis Presley|Suspicious Minds|Pop,Rock
1967|The Turtles|Happy Together|Pop
1968|Dusty Springfield|Son of a Preacher Man|Pop,R&B
1965|The Rolling Stones|(I Can't Get No) Satisfaction|Rock
1966|The Rolling Stones|Paint It, Black|Rock
1968|The Rolling Stones|Sympathy for the Devil|Rock
1969|The Rolling Stones|Gimme Shelter|Rock
1967|The Doors|Light My Fire|Rock
1967|The Doors|Break On Through (To the Other Side)|Rock
1965|Bob Dylan|Like a Rolling Stone|Rock
1964|The Animals|The House of the Rising Sun|Rock
1964|The Kinks|You Really Got Me|Rock
1965|The Who|My Generation|Rock
1967|Jimi Hendrix|Purple Haze|Rock
1968|Jimi Hendrix|All Along the Watchtower|Rock
1969|Creedence Clearwater Revival|Fortunate Son|Rock
1969|Creedence Clearwater Revival|Bad Moon Rising|Rock
1969|Creedence Clearwater Revival|Proud Mary|Rock
1968|Steppenwolf|Born to Be Wild|Rock
1967|Jefferson Airplane|White Rabbit|Rock
1967|Cream|Sunshine of Your Love|Rock
1969|Led Zeppelin|Whole Lotta Love|Rock
1966|The Troggs|Wild Thing|Rock
1969|David Bowie|Space Oddity|Rock
1967|Van Morrison|Brown Eyed Girl|Rock,Pop
1967|Aretha Franklin|Respect|R&B
1968|Aretha Franklin|I Say a Little Prayer|R&B
1967|Marvin Gaye|Ain't No Mountain High Enough|R&B
1968|Marvin Gaye|I Heard It Through the Grapevine|R&B
1964|The Temptations|My Girl|R&B
1969|The Jackson 5|I Want You Back|R&B,Pop
1968|Otis Redding|(Sittin' On) The Dock of the Bay|R&B
1965|James Brown|I Got You (I Feel Good)|R&B
1964|The Supremes|Baby Love|R&B,Pop
1965|The Supremes|Stop! In the Name of Love|R&B,Pop
1966|The Supremes|You Can't Hurry Love|R&B,Pop
1966|Percy Sledge|When a Man Loves a Woman|R&B
1961|Ray Charles|Hit the Road Jack|R&B
1966|Four Tops|Reach Out I'll Be There|R&B
1967|Sam & Dave|Soul Man|R&B
1963|Johnny Cash|Ring of Fire|Country
1961|Patsy Cline|Crazy|Country
1961|Patsy Cline|I Fall to Pieces|Country
1968|Tammy Wynette|Stand by Your Man|Country
1965|Roger Miller|King of the Road|Country
1969|Johnny Cash|A Boy Named Sue|Country
1968|Glen Campbell|Wichita Lineman|Country
1967|Glen Campbell|Gentle on My Mind|Country
1968|Jeannie C. Riley|Harper Valley P.T.A.|Country
1969|Merle Haggard|Okie from Muskogee|Country
1961|Jimmy Dean|Big Bad John|Country
1964|Stan Getz|The Girl from Ipanema|Jazz
1965|Nina Simone|Feeling Good|Jazz
1965|Nina Simone|I Put a Spell on You|Jazz
1968|Nina Simone|Ain't Got No, I Got Life|Jazz
1964|Louis Armstrong|Hello, Dolly!|Jazz
1967|Louis Armstrong|What a Wonderful World|Jazz,Pop
1961|John Coltrane|My Favorite Things|Jazz
1964|Herbie Hancock|Cantaloupe Island|Jazz
1962|Herbie Hancock|Watermelon Man|Jazz
1964|Frank Sinatra|Fly Me to the Moon|Jazz,Pop
1964|Lee Morgan|The Sidewinder|Jazz
1975|Queen|Bohemian Rhapsody|Rock
1977|Queen|We Will Rock You|Rock
1977|Queen|We Are the Champions|Rock
1978|Queen|Don't Stop Me Now|Rock,Pop
1974|Queen|Killer Queen|Rock
1976|Queen|Somebody to Love|Rock
1971|Led Zeppelin|Stairway to Heaven|Rock
1970|Led Zeppelin|Immigrant Song|Rock,Metal
1976|Eagles|Hotel California|Rock
1979|Pink Floyd|Another Brick in the Wall, Pt. 2|Rock
1975|Pink Floyd|Wish You Were Here|Rock
1973|Pink Floyd|Money|Rock
1972|Deep Purple|Smoke on the Water|Rock,Metal
1972|Deep Purple|Highway Star|Rock,Metal
1973|Aerosmith|Dream On|Rock
1975|Aerosmith|Sweet Emotion|Rock
1976|Boston|More Than a Feeling|Rock
1976|Fleetwood Mac|Go Your Own Way|Rock
1977|Fleetwood Mac|Dreams|Rock,Pop
1977|Fleetwood Mac|The Chain|Rock
1970|Derek & The Dominos|Layla|Rock
1970|The Beatles|Let It Be|Pop,Rock
1971|The Rolling Stones|Brown Sugar|Rock
1973|The Rolling Stones|Angie|Rock
1971|Don McLean|American Pie|Rock,Pop
1974|Lynyrd Skynyrd|Sweet Home Alabama|Rock
1973|Lynyrd Skynyrd|Free Bird|Rock
1979|AC/DC|Highway to Hell|Rock,Metal
1977|AC/DC|Whole Lotta Rosie|Rock,Metal
1976|Kansas|Carry on Wayward Son|Rock
1975|Bruce Springsteen|Born to Run|Rock
1976|Blue Öyster Cult|(Don't Fear) The Reaper|Rock
1971|The Who|Baba O'Riley|Rock
1978|The Police|Roxanne|Rock
1979|The Police|Message in a Bottle|Rock
1976|Ramones|Blitzkrieg Bop|Rock
1979|The Clash|London Calling|Rock
1977|Ram Jam|Black Betty|Rock
1970|Free|All Right Now|Rock
1971|David Bowie|Life on Mars?|Rock
1972|David Bowie|Starman|Rock
1977|Heart|Barracuda|Rock
1978|Dire Straits|Sultans of Swing|Rock
1979|The Knack|My Sharona|Rock
1974|ABBA|Waterloo|Pop
1975|ABBA|Mamma Mia|Pop
1975|ABBA|SOS|Pop
1976|ABBA|Fernando|Pop
1976|ABBA|Dancing Queen|Pop,Disco
1979|ABBA|Gimme! Gimme! Gimme! (A Man After Midnight)|Pop,Disco
1970|Elton John|Your Song|Pop
1971|Elton John|Tiny Dancer|Pop,Rock
1972|Elton John|Rocket Man|Pop,Rock
1972|Elton John|Crocodile Rock|Pop
1971|John Lennon|Imagine|Pop
1970|Simon & Garfunkel|Bridge Over Troubled Water|Pop
1972|Carly Simon|You're So Vain|Pop
1977|Bee Gees|How Deep Is Your Love|Pop
1973|Billy Joel|Piano Man|Pop
1977|Billy Joel|Just the Way You Are|Pop
1970|Carpenters|(They Long to Be) Close to You|Pop
1975|10cc|I'm Not in Love|Pop
1978|Kate Bush|Wuthering Heights|Pop
1974|Bob Marley & The Wailers|No Woman, No Cry|Pop
1978|John Travolta|You're the One That I Want|Pop
1978|John Travolta|Summer Nights|Pop
1979|The Buggles|Video Killed the Radio Star|Pop,Electronic
1972|Stevie Wonder|Superstition|R&B
1976|Stevie Wonder|Sir Duke|R&B
1976|Stevie Wonder|Isn't She Lovely|R&B
1970|Stevie Wonder|Signed, Sealed, Delivered (I'm Yours)|R&B
1971|Al Green|Let's Stay Together|R&B
1971|Marvin Gaye|What's Going On|R&B
1973|Marvin Gaye|Let's Get It On|R&B
1971|Bill Withers|Ain't No Sunshine|R&B
1972|Bill Withers|Lean on Me|R&B
1977|Bill Withers|Lovely Day|R&B
1970|The Jackson 5|ABC|R&B,Pop
1970|The Jackson 5|I'll Be There|R&B,Pop
1973|Roberta Flack|Killing Me Softly with His Song|R&B
1970|Edwin Starr|War|R&B
1976|Wild Cherry|Play That Funky Music|R&B,Disco
1977|Commodores|Easy|R&B
1977|Bee Gees|Stayin' Alive|Disco
1977|Bee Gees|Night Fever|Disco
1976|Bee Gees|You Should Be Dancing|Disco
1978|Gloria Gaynor|I Will Survive|Disco
1978|CHIC|Le Freak|Disco
1979|CHIC|Good Times|Disco
1979|Sister Sledge|We Are Family|Disco
1978|Village People|Y.M.C.A.|Disco
1979|Village People|In the Navy|Disco
1977|Donna Summer|I Feel Love|Disco,Electronic
1979|Donna Summer|Hot Stuff|Disco
1979|Donna Summer|Bad Girls|Disco
1978|Earth, Wind & Fire|September|Disco,R&B
1979|Earth, Wind & Fire|Boogie Wonderland|Disco
1979|Michael Jackson|Don't Stop 'Til You Get Enough|Disco,Pop
1979|Michael Jackson|Rock with You|Disco,Pop
1976|The Trammps|Disco Inferno|Disco
1975|KC & The Sunshine Band|That's the Way (I Like It)|Disco
1975|KC & The Sunshine Band|Get Down Tonight|Disco
1976|Boney M.|Daddy Cool|Disco
1977|Boney M.|Ma Baker|Disco
1978|Boney M.|Rasputin|Disco
1978|Boney M.|Rivers of Babylon|Disco
1979|Anita Ward|Ring My Bell|Disco
1978|Cheryl Lynn|Got to Be Real|Disco
1974|Carl Douglas|Kung Fu Fighting|Disco
1978|Blondie|Heart of Glass|Disco,Rock
1971|John Denver|Take Me Home, Country Roads|Country
1974|John Denver|Annie's Song|Country
1973|Dolly Parton|Jolene|Country
1974|Dolly Parton|I Will Always Love You|Country
1977|Dolly Parton|Here You Come Again|Country
1978|Kenny Rogers|The Gambler|Country
1977|Kenny Rogers|Lucille|Country
1975|Glen Campbell|Rhinestone Cowboy|Country
1975|Willie Nelson|Blue Eyes Crying in the Rain|Country
1979|The Charlie Daniels Band|The Devil Went Down to Georgia|Country
1970|Loretta Lynn|Coal Miner's Daughter|Country
1975|C.W. McCall|Convoy|Country
1970|Black Sabbath|Paranoid|Metal
1970|Black Sabbath|Iron Man|Metal
1970|Black Sabbath|War Pigs|Metal
1971|Black Sabbath|Children of the Grave|Metal
1979|Motörhead|Overkill|Metal
1976|Rainbow|Stargazer|Metal
1975|KISS|Rock and Roll All Nite|Rock,Metal
1976|KISS|Detroit Rock City|Rock,Metal
1979|KISS|I Was Made for Lovin' You|Rock,Disco
1972|Alice Cooper|School's Out|Rock,Metal
1973|Herbie Hancock|Chameleon|Jazz
1976|George Benson|Breezin'|Jazz
1976|George Benson|This Masquerade|Jazz
1975|Grover Washington, Jr.|Mister Magic|Jazz
1977|Weather Report|Birdland|Jazz
1973|Chick Corea|Spain|Jazz
1977|Chuck Mangione|Feels So Good|Jazz
1979|The Crusaders|Street Life|Jazz
1979|Spyro Gyra|Morning Dance|Jazz
1976|Jaco Pastorius|Donna Lee|Jazz
1974|Kraftwerk|Autobahn|Electronic
1977|Kraftwerk|Trans-Europe Express|Electronic
1978|Kraftwerk|The Robots|Electronic
1978|Kraftwerk|The Model|Electronic
1976|Jean-Michel Jarre|Oxygène, Pt. 4|Electronic
1977|Cerrone|Supernature|Electronic,Disco
1979|Gary Numan|Cars|Electronic
1978|Giorgio Moroder|Chase|Electronic
1972|Hot Butter|Popcorn|Electronic
1977|Space|Magic Fly|Electronic
1979|The Cure|Boys Don't Cry|Indie,Rock
1982|Michael Jackson|Billie Jean|Pop
1982|Michael Jackson|Beat It|Pop
1982|Michael Jackson|Thriller|Pop
1987|Michael Jackson|Bad|Pop
1987|Michael Jackson|Smooth Criminal|Pop
1987|Michael Jackson|Man in the Mirror|Pop
1984|Madonna|Like a Virgin|Pop
1984|Madonna|Material Girl|Pop
1989|Madonna|Like a Prayer|Pop
1986|Madonna|La Isla Bonita|Pop
1986|Madonna|Papa Don't Preach|Pop
1985|Madonna|Into the Groove|Pop
1983|Cyndi Lauper|Girls Just Want to Have Fun|Pop
1983|Cyndi Lauper|Time After Time|Pop
1984|Wham!|Wake Me Up Before You Go-Go|Pop
1984|Wham!|Last Christmas|Pop
1984|George Michael|Careless Whisper|Pop
1987|George Michael|Faith|Pop
1987|Whitney Houston|I Wanna Dance with Somebody (Who Loves Me)|Pop
1985|Whitney Houston|How Will I Know|Pop,R&B
1985|Whitney Houston|Saving All My Love for You|R&B
1983|Bonnie Tyler|Total Eclipse of the Heart|Pop
1987|Rick Astley|Never Gonna Give You Up|Pop
1983|Culture Club|Karma Chameleon|Pop
1982|TOTO|Africa|Pop,Rock
1983|Lionel Richie|All Night Long (All Night)|Pop,R&B
1983|Lionel Richie|Hello|Pop,R&B
1984|Tina Turner|What's Love Got to Do with It|Pop,R&B
1989|Tina Turner|The Best|Pop,Rock
1984|Prince|Purple Rain|Pop,Rock
1984|Prince|When Doves Cry|Pop,R&B
1986|Prince|Kiss|Pop,R&B
1984|Kenny Loggins|Footloose|Pop,Rock
1986|Kenny Loggins|Danger Zone|Pop,Rock
1983|Irene Cara|Flashdance... What a Feeling|Pop
1983|Michael Sembello|Maniac|Pop
1987|Bill Medley|(I've Had) The Time of My Life|Pop
1985|Huey Lewis & The News|The Power of Love|Pop,Rock
1988|Bobby McFerrin|Don't Worry, Be Happy|Pop,Jazz
1984|Alphaville|Forever Young|Pop,Electronic
1984|Alphaville|Big in Japan|Pop,Electronic
1983|Nena|99 Luftballons|Pop
1985|Falco|Rock Me Amadeus|Pop
1984|Modern Talking|You're My Heart, You're My Soul|Pop
1985|Modern Talking|Cheri Cheri Lady|Pop
1986|Desireless|Voyage voyage|Pop
1984|Laura Branigan|Self Control|Pop
1982|Laura Branigan|Gloria|Pop
1984|Ray Parker Jr.|Ghostbusters|Pop
1989|Kaoma|Lambada|Pop
1988|Tracy Chapman|Fast Car|Pop
1980|AC/DC|Back in Black|Rock,Metal
1980|AC/DC|You Shook Me All Night Long|Rock
1982|Survivor|Eye of the Tiger|Rock
1981|Journey|Don't Stop Believin'|Rock
1986|Bon Jovi|Livin' on a Prayer|Rock
1986|Bon Jovi|You Give Love a Bad Name|Rock
1987|Guns N' Roses|Sweet Child O' Mine|Rock
1987|Guns N' Roses|Welcome to the Jungle|Rock,Metal
1987|Guns N' Roses|Paradise City|Rock
1987|U2|With or Without You|Rock
1987|U2|I Still Haven't Found What I'm Looking For|Rock
1983|U2|Sunday Bloody Sunday|Rock
1984|Bruce Springsteen|Born in the U.S.A.|Rock
1984|Bruce Springsteen|Dancing in the Dark|Rock
1986|Europe|The Final Countdown|Rock
1981|Queen|Under Pressure|Rock
1984|Queen|I Want to Break Free|Rock
1984|Queen|Radio Ga Ga|Rock
1980|Queen|Another One Bites the Dust|Rock,Disco
1983|The Police|Every Breath You Take|Rock,Pop
1985|Dire Straits|Money for Nothing|Rock
1985|Dire Straits|Walk of Life|Rock
1984|Bryan Adams|Summer of '69|Rock
1981|Joan Jett & The Blackhearts|I Love Rock 'N Roll|Rock
1981|The Rolling Stones|Start Me Up|Rock
1982|The Clash|Should I Stay or Should I Go|Rock
1982|The Clash|Rock the Casbah|Rock
1987|INXS|Need You Tonight|Rock
1985|Simple Minds|Don't You (Forget About Me)|Rock
1987|Def Leppard|Pour Some Sugar on Me|Rock,Metal
1984|Foreigner|I Want to Know What Love Is|Rock
1989|Tom Petty|Free Fallin'|Rock
1983|New Order|Blue Monday|Electronic
1981|Depeche Mode|Just Can't Get Enough|Electronic
1989|Depeche Mode|Personal Jesus|Electronic,Rock
1987|Depeche Mode|Never Let Me Down Again|Electronic
1983|Eurythmics|Sweet Dreams (Are Made of This)|Electronic,Pop
1981|Soft Cell|Tainted Love|Electronic,Pop
1981|The Human League|Don't You Want Me|Electronic,Pop
1987|Pet Shop Boys|It's a Sin|Electronic,Pop
1984|Harold Faltermeyer|Axel F|Electronic
1989|Technotronic|Pump Up the Jam|Electronic
1989|Black Box|Ride on Time|Electronic
1984|Bronski Beat|Smalltown Boy|Electronic
1983|Frankie Goes to Hollywood|Relax|Electronic,Pop
1980|Orchestral Manoeuvres in the Dark|Enola Gay|Electronic
1988|Erasure|A Little Respect|Electronic,Pop
1983|Herbie Hancock|Rockit|Electronic,Jazz
1982|Grandmaster Flash|The Message|Hip Hop
1986|Run-D.M.C.|Walk This Way|Hip Hop
1986|Run-D.M.C.|It's Tricky|Hip Hop
1986|Beastie Boys|(You Gotta) Fight for Your Right (To Party!)|Hip Hop
1986|Beastie Boys|No Sleep Till Brooklyn|Hip Hop
1987|Salt-N-Pepa|Push It|Hip Hop
1988|N.W.A.|Straight Outta Compton|Hip Hop
1989|Public Enemy|Fight the Power|Hip Hop
1987|LL COOL J|I Need Love|Hip Hop
1987|Eric B. & Rakim|Paid in Full|Hip Hop
1988|Tone-Loc|Wild Thing|Hip Hop
1989|Young MC|Bust a Move|Hip Hop
1989|De La Soul|Me Myself and I|Hip Hop
1982|Afrika Bambaataa|Planet Rock|Hip Hop,Electronic
1988|Slick Rick|Children's Story|Hip Hop
1982|Marvin Gaye|Sexual Healing|R&B
1981|Rick James|Super Freak|R&B
1981|Luther Vandross|Never Too Much|R&B
1983|Chaka Khan|Ain't Nobody|R&B
1984|Chaka Khan|I Feel for You|R&B
1984|Stevie Wonder|I Just Called to Say I Love You|R&B,Pop
1985|Stevie Wonder|Part-Time Lover|R&B
1989|Janet Jackson|Rhythm Nation|R&B
1986|Janet Jackson|Nasty|R&B
1988|Bobby Brown|My Prerogative|R&B
1986|Anita Baker|Sweet Love|R&B
1984|Sade|Smooth Operator|R&B,Jazz
1984|Sade|Your Love Is King|R&B,Jazz
1980|Kool & The Gang|Celebration|Disco
1981|Kool & The Gang|Get Down on It|Disco
1980|Lipps Inc.|Funkytown|Disco
1980|Diana Ross|Upside Down|Disco
1980|Diana Ross|I'm Coming Out|Disco
1980|ABBA|Lay All Your Love on Me|Disco,Pop
1980|ABBA|The Winner Takes It All|Pop
1981|Earth, Wind & Fire|Let's Groove|Disco
1982|The Weather Girls|It's Raining Men|Disco
1982|Patrice Rushen|Forget Me Nots|Disco,R&B
1980|George Benson|Give Me the Night|Disco,Jazz
1983|The Smiths|This Charming Man|Indie
1986|The Smiths|There Is a Light That Never Goes Out|Indie
1987|The Cure|Just Like Heaven|Indie
1989|The Cure|Lovesong|Indie
1985|The Cure|Close to Me|Indie
1980|Joy Division|Love Will Tear Us Apart|Indie
1988|Pixies|Where Is My Mind?|Indie
1989|Pixies|Here Comes Your Man|Indie
1986|New Order|Bizarre Love Triangle|Indie,Electronic
1987|R.E.M.|The One I Love|Indie,Rock
1987|R.E.M.|It's the End of the World as We Know It (And I Feel Fine)|Indie,Rock
1989|The Stone Roses|I Wanna Be Adored|Indie
1985|Kate Bush|Running Up That Hill (A Deal with God)|Indie,Pop
1980|Dolly Parton|9 to 5|Country,Pop
1980|Willie Nelson|On the Road Again|Country
1982|Willie Nelson|Always on My Mind|Country
1983|Kenny Rogers|Islands in the Stream|Country,Pop
1987|Randy Travis|Forever and Ever, Amen|Country
1980|George Jones|He Stopped Loving Her Today|Country
1981|The Oak Ridge Boys|Elvira|Country
1987|George Strait|All My Ex's Live in Texas|Country
1989|Garth Brooks|If Tomorrow Never Comes|Country
1988|Steve Earle|Copperhead Road|Country,Rock
1984|Lee Greenwood|God Bless the U.S.A.|Country
1986|Metallica|Master of Puppets|Metal
1988|Metallica|One|Metal
1984|Metallica|For Whom the Bell Tolls|Metal
1982|Iron Maiden|Run to the Hills|Metal
1982|Iron Maiden|The Number of the Beast|Metal
1983|Iron Maiden|The Trooper|Metal
1980|Judas Priest|Breaking the Law|Metal
1980|Motörhead|Ace of Spades|Metal
1980|Ozzy Osbourne|Crazy Train|Metal
1983|Dio|Holy Diver|Metal
1986|Slayer|Raining Blood|Metal
1986|Megadeth|Peace Sells|Metal
1984|Twisted Sister|We're Not Gonna Take It|Metal,Rock
1984|Scorpions|Rock You Like a Hurricane|Metal,Rock
1989|Mötley Crüe|Kickstart My Heart|Metal,Rock
1980|Grover Washington, Jr.|Just the Two of Us|Jazz,R&B
1980|Frank Sinatra|Theme from New York, New York|Jazz,Pop
1981|Al Jarreau|We're in This Love Together|Jazz
1983|Al Jarreau|Mornin'|Jazz
1986|Kenny G|Songbird|Jazz
1986|Miles Davis|Tutu|Jazz
1987|Pat Metheny Group|Last Train Home|Jazz
1998|Britney Spears|...Baby One More Time|Pop
1999|Backstreet Boys|I Want It That Way|Pop
1997|Backstreet Boys|Everybody (Backstreet's Back)|Pop
1996|Spice Girls|Wannabe|Pop
1997|Spice Girls|Spice Up Your Life|Pop
1997|Céline Dion|My Heart Will Go On|Pop
1992|Whitney Houston|I Will Always Love You|Pop,R&B
1990|Madonna|Vogue|Pop
1998|Madonna|Ray of Light|Pop,Electronic
1998|Madonna|Frozen|Pop,Electronic
1998|Cher|Believe|Pop
1997|Aqua|Barbie Girl|Pop
1997|Natalie Imbruglia|Torn|Pop
1999|Ricky Martin|Livin' la Vida Loca|Pop
1999|Christina Aguilera|Genie in a Bottle|Pop
1990|Sinéad O'Connor|Nothing Compares 2 U|Pop
1993|Ace of Base|The Sign|Pop
1992|Ace of Base|All That She Wants|Pop
1994|Seal|Kiss from a Rose|Pop,R&B
1991|Michael Jackson|Black or White|Pop
1997|Hanson|MMMBop|Pop
1995|Take That|Back for Good|Pop
1997|Robbie Williams|Angels|Pop
1997|Savage Garden|Truly Madly Deeply|Pop
1999|Lou Bega|Mambo No. 5 (A Little Bit of...)|Pop
1994|Mariah Carey|All I Want for Christmas Is You|Pop
1995|Alanis Morissette|Ironic|Pop,Rock
1995|Alanis Morissette|You Oughta Know|Rock,Pop
1994|Rednex|Cotton Eye Joe|Pop
1995|Fool's Garden|Lemon Tree|Pop
1996|Gala|Freed from Desire|Pop,Electronic
1996|The Cardigans|Lovefool|Pop,Indie
1991|Nirvana|Smells Like Teen Spirit|Rock
1991|Nirvana|Come as You Are|Rock
1993|Nirvana|Heart-Shaped Box|Rock
1994|Soundgarden|Black Hole Sun|Rock
1991|Red Hot Chili Peppers|Under the Bridge|Rock
1991|Red Hot Chili Peppers|Give It Away|Rock
1999|Red Hot Chili Peppers|Californication|Rock
1999|Red Hot Chili Peppers|Scar Tissue|Rock
1995|Oasis|Wonderwall|Rock,Indie
1995|Oasis|Don't Look Back in Anger|Rock,Indie
1992|Radiohead|Creep|Rock,Indie
1997|Radiohead|Karma Police|Indie,Rock
1997|Radiohead|No Surprises|Indie,Rock
1994|Green Day|Basket Case|Rock
1997|Green Day|Good Riddance (Time of Your Life)|Rock
1994|The Offspring|Self Esteem|Rock
1998|The Offspring|Pretty Fly (For a White Guy)|Rock
1999|blink-182|All the Small Things|Rock
1997|Foo Fighters|Everlong|Rock
1991|Guns N' Roses|November Rain|Rock
1994|Bon Jovi|Always|Rock
1991|U2|One|Rock
1991|R.E.M.|Losing My Religion|Rock,Indie
1992|R.E.M.|Everybody Hurts|Rock,Indie
1998|Goo Goo Dolls|Iris|Rock
1991|Pearl Jam|Alive|Rock
1998|Aerosmith|I Don't Want to Miss a Thing|Rock
1993|Lenny Kravitz|Are You Gonna Go My Way|Rock
1992|Rage Against the Machine|Killing in the Name|Rock,Metal
1997|Blur|Song 2|Rock,Indie
1994|Blur|Girls & Boys|Indie
1997|The Verve|Bitter Sweet Symphony|Rock,Indie
1995|Pulp|Common People|Indie
1990|Scorpions|Wind of Change|Rock
1990|AC/DC|Thunderstruck|Rock,Metal
1994|The Cranberries|Zombie|Rock,Indie
1993|The Cranberries|Linger|Indie,Pop
1992|4 Non Blondes|What's Up?|Rock
1993|Beck|Loser|Indie
1994|Weezer|Buddy Holly|Indie,Rock
1992|The Cure|Friday I'm in Love|Indie
1995|The Smashing Pumpkins|1979|Indie,Rock
1993|Haddaway|What Is Love|Electronic
1992|SNAP!|Rhythm Is a Dancer|Electronic
1998|Eiffel 65|Blue (Da Ba Dee)|Electronic
1996|The Prodigy|Firestarter|Electronic
1996|The Prodigy|Breathe|Electronic
1997|Daft Punk|Around the World|Electronic,Disco
1995|Daft Punk|Da Funk|Electronic
1997|The Chemical Brothers|Block Rockin' Beats|Electronic
1999|The Chemical Brothers|Hey Boy Hey Girl|Electronic
1998|Fatboy Slim|Praise You|Electronic
1998|Fatboy Slim|The Rockafeller Skank|Electronic
1995|Faithless|Insomnia|Electronic
1995|Robert Miles|Children|Electronic
1999|Darude|Sandstorm|Electronic
1993|2 Unlimited|No Limit|Electronic
1991|Crystal Waters|Gypsy Woman (She's Homeless)|Electronic
1993|Corona|The Rhythm of the Night|Electronic
1993|Culture Beat|Mr. Vain|Electronic
1998|Vengaboys|Boom, Boom, Boom, Boom!!|Electronic
1998|Massive Attack|Teardrop|Electronic
1990|Depeche Mode|Enjoy the Silence|Electronic
1994|Scatman John|Scatman (Ski-Ba-Bop-Ba-Dop-Bop)|Electronic
1998|Stardust|Music Sounds Better with You|Electronic,Disco
1996|Jamiroquai|Cosmic Girl|Disco,Pop
1999|Jamiroquai|Canned Heat|Disco,Pop
1990|MC Hammer|U Can't Touch This|Hip Hop
1990|Vanilla Ice|Ice Ice Baby|Hip Hop
1994|The Notorious B.I.G.|Juicy|Hip Hop
1997|The Notorious B.I.G.|Hypnotize|Hip Hop
1995|2Pac|California Love|Hip Hop
1998|2Pac|Changes|Hip Hop
1992|Dr. Dre|Nuthin' But a "G" Thang|Hip Hop
1999|Dr. Dre|Still D.R.E.|Hip Hop
1999|Dr. Dre|The Next Episode|Hip Hop
1993|Snoop Dogg|Gin and Juice|Hip Hop
1993|Wu-Tang Clan|C.R.E.A.M.|Hip Hop
1995|Coolio|Gangsta's Paradise|Hip Hop
1994|Warren G|Regulate|Hip Hop
1999|Eminem|My Name Is|Hip Hop
1998|JAY-Z|Hard Knock Life (Ghetto Anthem)|Hip Hop
1996|Fugees|Killing Me Softly With His Song|Hip Hop,R&B
1996|Fugees|Ready or Not|Hip Hop
1998|Ms. Lauryn Hill|Doo Wop (That Thing)|Hip Hop,R&B
1996|Blackstreet|No Diggity|R&B,Hip Hop
1997|Will Smith|Men in Black|Hip Hop
1998|Beastie Boys|Intergalactic|Hip Hop
1994|Beastie Boys|Sabotage|Hip Hop
1992|House of Pain|Jump Around|Hip Hop
1993|Cypress Hill|Insane in the Brain|Hip Hop
1992|Kris Kross|Jump|Hip Hop
1999|TLC|No Scrubs|R&B
1994|TLC|Waterfalls|R&B
1999|Destiny's Child|Say My Name|R&B
1999|Destiny's Child|Bills, Bills, Bills|R&B
1994|Boyz II Men|I'll Make Love to You|R&B
1992|Boyz II Men|End of the Road|R&B
1995|Mariah Carey|Fantasy|R&B,Pop
1995|Mariah Carey|Always Be My Baby|R&B,Pop
1996|Toni Braxton|Un-Break My Heart|R&B
1996|Mark Morrison|Return of the Mack|R&B
1998|Brandy|The Boy Is Mine|R&B
1995|Montell Jordan|This Is How We Do It|R&B
1993|Janet Jackson|That's the Way Love Goes|R&B
1990|Garth Brooks|Friends in Low Places|Country
1992|Billy Ray Cyrus|Achy Breaky Heart|Country
1997|Shania Twain|You're Still the One|Country,Pop
1997|Shania Twain|Man! I Feel Like a Woman!|Country,Pop
1997|Shania Twain|That Don't Impress Me Much|Country,Pop
1995|Shania Twain|Any Man of Mine|Country
1996|Deana Carter|Strawberry Wine|Country
1998|The Chicks|Wide Open Spaces|Country
1999|Faith Hill|Breathe|Country
1998|Faith Hill|This Kiss|Country
1999|Lonestar|Amazed|Country
1993|Toby Keith|Should've Been a Cowboy|Country
1992|Alan Jackson|Chattahoochee|Country
1991|Metallica|Enter Sandman|Metal,Rock
1991|Metallica|Nothing Else Matters|Metal,Rock
1991|Metallica|Sad But True|Metal
1992|Pantera|Walk|Metal
1990|Pantera|Cowboys from Hell|Metal
1990|Judas Priest|Painkiller|Metal
1992|Iron Maiden|Fear of the Dark|Metal
1992|Megadeth|Symphony of Destruction|Metal
1997|Rammstein|Du hast|Metal
1997|Rammstein|Engel|Metal
1998|Korn|Freak on a Leash|Metal
1999|Limp Bizkit|Break Stuff|Metal,Rock
1996|Marilyn Manson|The Beautiful People|Metal
1996|Sepultura|Roots Bloody Roots|Metal
1999|Slipknot|Wait and Bleed|Metal
1991|Natalie Cole|Unforgettable|Jazz
1999|Diana Krall|Let's Face the Music and Dance|Jazz
2000|Britney Spears|Oops!...I Did It Again|Pop
2003|Britney Spears|Toxic|Pop
2001|Kylie Minogue|Can't Get You Out of My Head|Pop,Disco
2001|Kylie Minogue|Love at First Sight|Pop,Disco
2001|Shakira|Whenever, Wherever|Pop
2006|Shakira|Hips Don't Lie|Pop
2007|Rihanna|Umbrella|Pop,R&B
2007|Rihanna|Don't Stop the Music|Pop,Disco
2008|Lady Gaga|Poker Face|Pop
2008|Lady Gaga|Just Dance|Pop
2009|Lady Gaga|Bad Romance|Pop
2008|Katy Perry|I Kissed a Girl|Pop
2008|Katy Perry|Hot N Cold|Pop
2008|Beyoncé|Single Ladies (Put a Ring on It)|Pop,R&B
2008|Beyoncé|Halo|Pop,R&B
2006|Beyoncé|Irreplaceable|R&B,Pop
2003|Beyoncé|Crazy in Love|R&B,Pop
2003|OutKast|Hey Ya!|Hip Hop,Pop
2006|Amy Winehouse|Rehab|Pop,R&B
2006|Amy Winehouse|Back to Black|Pop,R&B
2007|Mark Ronson|Valerie|Pop
2002|Justin Timberlake|Cry Me a River|Pop,R&B
2006|Justin Timberlake|SexyBack|Pop,R&B
2000|*NSYNC|Bye Bye Bye|Pop
2002|Avril Lavigne|Complicated|Pop,Rock
2002|Avril Lavigne|Sk8er Boi|Pop,Rock
2003|Black Eyed Peas|Where Is the Love?|Pop,Hip Hop
2009|Black Eyed Peas|I Gotta Feeling|Pop
2005|Daniel Powter|Bad Day|Pop
2008|Taylor Swift|Love Story|Pop,Country
2008|Taylor Swift|You Belong with Me|Pop,Country
2003|O-Zone|Dragostea Din Tei|Pop
2002|t.A.T.u.|All the Things She Said|Pop
2002|Las Ketchup|The Ketchup Song (Aserejé)|Pop
2008|Duffy|Mercy|Pop
2001|P!nk|Get the Party Started|Pop
2008|P!nk|So What|Pop
2002|Maroon 5|This Love|Pop,Rock
2009|Kesha|TiK ToK|Pop
2000|Linkin Park|In the End|Rock,Metal
2003|Linkin Park|Numb|Rock,Metal
2003|The Killers|Mr. Brightside|Rock,Indie
2004|The Killers|Somebody Told Me|Rock,Indie
2003|The White Stripes|Seven Nation Army|Rock,Indie
2000|Coldplay|Yellow|Rock
2002|Coldplay|Clocks|Rock
2002|Coldplay|The Scientist|Rock
2005|Coldplay|Fix You|Rock
2008|Coldplay|Viva La Vida|Rock,Pop
2004|Green Day|Boulevard of Broken Dreams|Rock
2004|Green Day|American Idiot|Rock
2002|Red Hot Chili Peppers|By the Way|Rock
2002|Red Hot Chili Peppers|Can't Stop|Rock
2006|Red Hot Chili Peppers|Dani California|Rock
2001|Nickelback|How You Remind Me|Rock
2003|Evanescence|Bring Me to Life|Rock,Metal
2000|Bon Jovi|It's My Life|Rock
2000|U2|Beautiful Day|Rock
2006|Muse|Supermassive Black Hole|Rock
2009|Muse|Uprising|Rock
2008|Kings of Leon|Sex on Fire|Rock
2008|Kings of Leon|Use Somebody|Rock
2000|Papa Roach|Last Resort|Rock,Metal
2000|3 Doors Down|Kryptonite|Rock
2006|My Chemical Romance|Welcome to the Black Parade|Rock
2005|Panic! At The Disco|I Write Sins Not Tragedies|Rock
2005|Fall Out Boy|Sugar, We're Goin Down|Rock
2007|Paramore|Misery Business|Rock
2002|Johnny Cash|Hurt|Country,Rock
2002|Queens of the Stone Age|No One Knows|Rock
2007|Foo Fighters|The Pretender|Rock
2005|Foo Fighters|Best of You|Rock
2006|Snow Patrol|Chasing Cars|Rock
2002|Eminem|Lose Yourself|Hip Hop
2002|Eminem|Without Me|Hip Hop
2000|Eminem|The Real Slim Shady|Hip Hop
2000|Eminem|Stan|Hip Hop
2003|50 Cent|In Da Club|Hip Hop
2005|50 Cent|Candy Shop|Hip Hop
2003|JAY-Z|99 Problems|Hip Hop
2009|JAY-Z|Empire State of Mind|Hip Hop
2005|Kanye West|Gold Digger|Hip Hop
2007|Kanye West|Stronger|Hip Hop
2008|Kanye West|Heartless|Hip Hop
2000|OutKast|Ms. Jackson|Hip Hop
2004|Snoop Dogg|Drop It Like It's Hot|Hip Hop
2002|Nelly|Hot in Herre|Hip Hop
2002|Nelly|Dilemma|Hip Hop,R&B
2001|Missy Elliott|Get Ur Freak On|Hip Hop
2002|Missy Elliott|Work It|Hip Hop
2007|Flo Rida|Low|Hip Hop
2007|M.I.A.|Paper Planes|Hip Hop,Indie
2001|Gorillaz|Clint Eastwood|Hip Hop,Indie
2005|Gorillaz|Feel Good Inc.|Hip Hop,Indie
2006|Gnarls Barkley|Crazy|R&B,Pop
2003|Sean Paul|Get Busy|Hip Hop
2004|USHER|Yeah!|R&B,Hip Hop
2004|USHER|Burn|R&B
2001|Alicia Keys|Fallin'|R&B
2003|Alicia Keys|If I Ain't Got You|R&B
2007|Alicia Keys|No One|R&B
2005|Mariah Carey|We Belong Together|R&B
2001|Mary J. Blige|Family Affair|R&B
2001|Destiny's Child|Survivor|R&B,Pop
2004|Mario|Let Me Love You|R&B
2000|Daft Punk|One More Time|Electronic,Disco
2001|Daft Punk|Harder, Better, Faster, Stronger|Electronic
2002|Benny Benassi|Satisfaction|Electronic
2004|Eric Prydz|Call on Me|Electronic
2008|Eric Prydz|Pjanoo|Electronic
2007|Justice|D.A.N.C.E.|Electronic
2005|Bob Sinclar|Love Generation|Electronic
2006|Bob Sinclar|World, Hold On|Electronic
2009|David Guetta|When Love Takes Over|Electronic,Pop
2009|David Guetta|Sexy Bitch|Electronic,Pop
2009|deadmau5|Strobe|Electronic
2005|Cascada|Everytime We Touch|Electronic
2000|Modjo|Lady (Hear Me Tonight)|Electronic,Disco
2000|Spiller|Groovejet (If This Ain't Love)|Electronic,Disco
2006|Fedde Le Grand|Put Your Hands Up for Detroit|Electronic
2005|Crazy Frog|Axel F|Electronic
2005|Madonna|Hung Up|Pop,Disco
2001|Sophie Ellis-Bextor|Murder on the Dancefloor|Pop,Disco
2000|Alcazar|Crying at the Discoteque|Disco,Pop
2006|Scissor Sisters|I Don't Feel Like Dancin'|Disco,Pop
2001|Jamiroquai|Little L|Disco,Pop
2001|The Strokes|Last Nite|Indie
2003|The Strokes|Reptilia|Indie
2004|Franz Ferdinand|Take Me Out|Indie,Rock
2005|Arctic Monkeys|I Bet You Look Good on the Dancefloor|Indie,Rock
2007|Arctic Monkeys|Fluorescent Adolescent|Indie,Rock
2003|Yeah Yeah Yeahs|Maps|Indie
2004|Modest Mouse|Float On|Indie
2007|MGMT|Kids|Indie,Electronic
2007|MGMT|Electric Feel|Indie
2004|Arcade Fire|Wake Up|Indie
2007|Kaiser Chiefs|Ruby|Indie
2006|The Kooks|Naive|Indie
2006|The Fratellis|Chelsea Dagger|Indie,Rock
2009|Phoenix|1901|Indie
2008|Florence + The Machine|Dog Days Are Over|Indie
2006|Peter Bjorn and John|Young Folks|Indie
2005|Carrie Underwood|Before He Cheats|Country
2009|Lady A|Need You Now|Country
2004|Tim McGraw|Live Like You Were Dying|Country
2006|The Chicks|Not Ready to Make Nice|Country
2000|Lee Ann Womack|I Hope You Dance|Country
2004|Rascal Flatts|Bless the Broken Road|Country
2006|Rascal Flatts|Life Is a Highway|Country
2003|Alan Jackson|It's Five O'Clock Somewhere|Country
2004|Gretchen Wilson|Redneck Woman|Country
2006|Taylor Swift|Our Song|Country
2001|System Of A Down|Chop Suey!|Metal
2001|System Of A Down|Toxicity|Metal
2005|System Of A Down|B.Y.O.B.|Metal
2001|Drowning Pool|Bodies|Metal
2000|Disturbed|Down with the Sickness|Metal
2004|Slipknot|Duality|Metal
2008|Slipknot|Psychosocial|Metal
2001|Rammstein|Sonne|Metal
2001|Rammstein|Ich will|Metal
2004|Rammstein|Amerika|Metal
2005|Avenged Sevenfold|Bat Country|Metal
2005|Bullet For My Valentine|Tears Don't Fall|Metal
2004|Nightwish|Nemo|Metal
2002|Norah Jones|Don't Know Why|Jazz,Pop
2002|Norah Jones|Come Away with Me|Jazz,Pop
2004|Norah Jones|Sunrise|Jazz,Pop
2003|Michael Bublé|Sway|Jazz,Pop
2005|Michael Bublé|Feeling Good|Jazz,Pop
2009|Michael Bublé|Haven't Met You Yet|Jazz,Pop
2001|Diana Krall|The Look of Love|Jazz
2003|Jamie Cullum|All at Sea|Jazz
2003|Jamie Cullum|Twentysomething|Jazz
2008|Caravan Palace|Jolie coquine|Jazz,Electronic
2010|Adele|Rolling in the Deep|Pop
2011|Adele|Someone Like You|Pop
2015|Adele|Hello|Pop
2012|Adele|Skyfall|Pop
2017|Ed Sheeran|Shape of You|Pop
2014|Ed Sheeran|Thinking Out Loud|Pop
2017|Ed Sheeran|Perfect|Pop
2014|Taylor Swift|Shake It Off|Pop
2014|Taylor Swift|Blank Space|Pop
2012|Taylor Swift|We Are Never Ever Getting Back Together|Pop
2010|Katy Perry|Firework|Pop
2010|Katy Perry|Teenage Dream|Pop
2013|Katy Perry|Roar|Pop
2011|Carly Rae Jepsen|Call Me Maybe|Pop
2013|Pharrell Williams|Happy|Pop,R&B
2010|Bruno Mars|Just the Way You Are|Pop
2010|Bruno Mars|Grenade|Pop
2012|Bruno Mars|Locked Out of Heaven|Pop
2012|Bruno Mars|Treasure|Pop,Disco
2016|Bruno Mars|24K Magic|Pop,R&B
2014|Mark Ronson|Uptown Funk|Pop,Disco
2014|Meghan Trainor|All About That Bass|Pop
2010|Justin Bieber|Baby|Pop
2015|Justin Bieber|Sorry|Pop
2015|Justin Bieber|Love Yourself|Pop
2017|Luis Fonsi|Despacito|Pop
2017|Camila Cabello|Havana|Pop
2018|Ariana Grande|thank u, next|Pop
2019|Ariana Grande|7 rings|Pop
2017|Dua Lipa|New Rules|Pop
2019|Dua Lipa|Don't Start Now|Pop,Disco
2019|Billie Eilish|bad guy|Pop
2018|Lady Gaga|Shallow|Pop
2018|Lewis Capaldi|Someone You Loved|Pop
2019|Tones And I|Dance Monkey|Pop
2019|The Weeknd|Blinding Lights|Pop,R&B
2014|Sia|Chandelier|Pop
2011|LMFAO|Party Rock Anthem|Pop,Electronic
2012|PSY|Gangnam Style|Pop
2013|Miley Cyrus|Wrecking Ball|Pop
2011|Maroon 5|Moves Like Jagger|Pop
2011|One Direction|What Makes You Beautiful|Pop
2012|Rihanna|Diamonds|Pop,R&B
2011|Rihanna|We Found Love|Pop,Electronic
2014|Sam Smith|Stay with Me|Pop,R&B
2013|Hozier|Take Me to Church|Rock,Indie
2013|John Legend|All of Me|Pop,R&B
2012|Passenger|Let Her Go|Pop
2016|Justin Timberlake|Can't Stop the Feeling!|Pop,Disco
2015|DNCE|Cake by the Ocean|Pop,Disco
2012|Imagine Dragons|Radioactive|Rock
2012|Imagine Dragons|Demons|Rock
2017|Imagine Dragons|Believer|Rock
2013|Arctic Monkeys|Do I Wanna Know?|Rock,Indie
2012|Arctic Monkeys|R U Mine?|Rock,Indie
2011|The Black Keys|Lonely Boy|Rock,Indie
2015|Twenty One Pilots|Stressed Out|Rock
2016|Twenty One Pilots|Heathens|Rock
2012|The Lumineers|Ho Hey|Indie,Rock
2011|Of Monsters and Men|Little Talks|Indie,Rock
2016|Rag'n'Bone Man|Human|Rock,Pop
2017|Portugal. The Man|Feel It Still|Rock,Indie
2011|Coldplay|Paradise|Rock,Pop
2014|Coldplay|A Sky Full of Stars|Rock,Pop
2013|Fall Out Boy|My Songs Know What You Did in the Dark (Light Em Up)|Rock
2018|Panic! At The Disco|High Hopes|Rock,Pop
2010|Foster The People|Pumped Up Kicks|Indie
2017|Kendrick Lamar|HUMBLE.|Hip Hop
2015|Kendrick Lamar|Alright|Hip Hop
2018|Drake|God's Plan|Hip Hop
2015|Drake|Hotline Bling|Hip Hop
2016|Drake|One Dance|Hip Hop
2018|Travis Scott|SICKO MODE|Hip Hop
2016|Travis Scott|goosebumps|Hip Hop
2012|Macklemore & Ryan Lewis|Thrift Shop|Hip Hop
2011|Macklemore & Ryan Lewis|Can't Hold Us|Hip Hop
2010|Eminem|Love the Way You Lie|Hip Hop
2013|Eminem|The Monster|Hip Hop
2012|Nicki Minaj|Starships|Hip Hop,Pop
2015|Wiz Khalifa|See You Again|Hip Hop
2010|Wiz Khalifa|Black and Yellow|Hip Hop
2017|Post Malone|rockstar|Hip Hop
2018|Post Malone|Sunflower|Hip Hop,Pop
2017|Cardi B|Bodak Yellow|Hip Hop
2018|Cardi B|I Like It|Hip Hop
2011|Beyoncé|Love On Top|R&B
2013|Beyoncé|Drunk in Love|R&B
2012|Frank Ocean|Thinkin Bout You|R&B
2015|The Weeknd|Can't Feel My Face|R&B,Pop
2015|The Weeknd|The Hills|R&B
2016|The Weeknd|Starboy|R&B,Pop
2012|Miguel|Adorn|R&B
2016|Childish Gambino|Redbone|R&B
2016|Bruno Mars|That's What I Like|R&B,Pop
2016|Rihanna|Work|R&B,Pop
2012|Rihanna|Stay|R&B,Pop
2011|Avicii|Levels|Electronic
2013|Avicii|Wake Me Up|Electronic,Pop
2013|Avicii|Hey Brother|Electronic
2011|David Guetta|Titanium|Electronic,Pop
2012|Swedish House Mafia|Don't You Worry Child|Electronic
2012|Zedd|Clarity|Electronic
2013|Martin Garrix|Animals|Electronic
2015|Major Lazer|Lean On|Electronic
2016|The Chainsmokers|Closer|Electronic,Pop
2016|The Chainsmokers|Don't Let Me Down|Electronic
2015|Alan Walker|Faded|Electronic
2014|Calvin Harris|Summer|Electronic
2011|Calvin Harris|Feel So Close|Electronic
2013|Daft Punk|Get Lucky|Electronic,Disco
2013|Daft Punk|Lose Yourself to Dance|Electronic,Disco
2012|Disclosure|Latch|Electronic
2014|Clean Bandit|Rather Be|Electronic,Pop
2010|Yolanda Be Cool|We No Speak Americano|Electronic
2010|Duck Sauce|Barbra Streisand|Electronic,Disco
2011|M83|Midnight City|Electronic,Indie
2014|WALK THE MOON|Shut Up and Dance|Indie,Pop
2012|The Neighbourhood|Sweater Weather|Indie
2015|Tame Impala|The Less I Know the Better|Indie
2011|Gotye|Somebody That I Used to Know|Indie,Pop
2011|Lana Del Rey|Video Games|Indie,Pop
2012|Lana Del Rey|Summertime Sadness|Indie,Pop
2013|Vance Joy|Riptide|Indie
2012|alt-J|Breezeblocks|Indie
2011|Florence + The Machine|Shake It Out|Indie
2015|Chris Stapleton|Tennessee Whiskey|Country
2012|Florida Georgia Line|Cruise|Country
2017|Bebe Rexha|Meant to Be|Country,Pop
2017|Sam Hunt|Body Like a Back Road|Country
2013|Darius Rucker|Wagon Wheel|Country
2018|Dan + Shay|Tequila|Country
2015|Thomas Rhett|Die a Happy Man|Country
2010|The Band Perry|If I Die Young|Country
2014|Little Big Town|Girl Crush|Country
2011|Eric Church|Springsteen|Country
2016|Tim McGraw|Humble and Kind|Country
2013|Kacey Musgraves|Follow Your Arrow|Country
2019|Rammstein|Deutschland|Metal
2016|Ghost|Square Hammer|Metal
2015|Ghost|Cirice|Metal
2016|Metallica|Hardwired|Metal
2016|Metallica|Moth Into Flame|Metal
2013|Avenged Sevenfold|Hail to the King|Metal
2015|Bring Me The Horizon|Throne|Metal
2013|Bring Me The Horizon|Can You Feel My Heart|Metal
2015|Disturbed|The Sound of Silence|Metal
2014|Slipknot|The Devil in I|Metal
2019|Slipknot|Unsainted|Metal
2014|BABYMETAL|Gimme Chocolate!!|Metal
2013|Gregory Porter|Liquid Spirit|Jazz
2013|Gregory Porter|Hey Laura|Jazz
2013|Michael Bublé|It's a Beautiful Day|Jazz,Pop
2014|Tony Bennett|Anything Goes|Jazz
2015|Caravan Palace|Lone Digger|Jazz,Electronic
2014|Snarky Puppy|Lingus|Jazz
2017|Kamasi Washington|Truth|Jazz
1966|Kovács Kati|Nem leszek a játékszered|Hungarian
1966|Zalatnay Sarolta|Hol jár az eszem?|Hungarian
1967|Zalatnay Sarolta|Nem várok holnapig|Hungarian
1967|Zalatnay Sarolta|Kis butám|Hungarian
1969|Zalatnay Sarolta|Tölcsért csinálok a kezemből|Hungarian
1967|Szécsi Pál|Csak egy tánc volt|Hungarian
1968|Omega|Trombitás Frédi|Hungarian
1968|Omega|Ha én szél lehetnék|Hungarian
1969|Omega|Gyöngyhajú lány|Hungarian
1969|Omega|Petróleumlámpa|Hungarian
1969|Omega|Tízezer lépés|Hungarian
1969|Omega|Naplemente|Hungarian
1970|Zalatnay Sarolta|Nem vagyok én apáca|Hungarian
1971|Zalatnay Sarolta|Fák, virágok, fény|Hungarian
1970|Kovács Kati|Most kéne abbahagyni|Hungarian
1972|Kovács Kati|Add már, uram, az esőt!|Hungarian
1974|Kovács Kati|Rock and roller|Hungarian
1974|Kovács Kati|Nálad lenni újra jó lenne|Hungarian
1970|Szécsi Pál|Egy szál harangvirág|Hungarian
1972|Locomotiv GT|Ringasd el magad|Hungarian
1973|Locomotiv GT|Miénk itt a tér|Hungarian
1973|Locomotiv GT|Gyere, gyere ki a hegyoldalba|Hungarian
1975|Locomotiv GT|Neked írom a dalt|Hungarian
1978|Locomotiv GT|Mindenki|Hungarian
1976|Piramis|Szállj fel magasra!|Hungarian
1976|Piramis|A becsület|Hungarian
1978|Omega|Léna|Hungarian
1979|Neoton Família|Santa Maria|Hungarian
1980|Neoton Família|Don Quijote|Hungarian
1983|Neoton Família|Holnap hajnalig|Hungarian
1981|Hungária|Csókkirály|Hungarian
1981|Hungária|Limbó hintó|Hungarian
1981|Karthago|Apáink útján|Hungarian
1983|Dolly Roll|Vakáció-ó-ó|Hungarian
1985|R-GO|Szeretlek is meg nem is|Hungarian
1985|Bikini|Ezt nem tudom másképp mondani|Hungarian
1987|Bikini|Adj helyet magad mellett|Hungarian
1987|Bikini|Mondd el|Hungarian
1988|Bikini|Ha volna még időm|Hungarian
1989|Bikini|Közeli helyeken|Hungarian
1994|Republic|A 67-es út|Hungarian
1995|Republic|Szállj el kismadár|Hungarian
2000|Tankcsapda|Mennyország Tourist|Hungarian
2003|Tankcsapda|Örökké tart|Hungarian
2003|Tankcsapda|Szextárgy|Hungarian
2006|Tankcsapda|Mindenki vár valamit|Hungarian
2008|Tankcsapda|Mire vagy kíváncsi?|Hungarian
2009|Tankcsapda|Köszönet, doktor|Hungarian
2005|Quimby|Most múlik pontosan|Hungarian
2005|Quimby|Autó egy szerpentinen|Hungarian
2007|Majka|Csak méreg|Hungarian
2009|Punnany Massif|Telik|Hungarian
2010|Rúzsa Magdi|Gábriel|Hungarian
2015|Rúzsa Magdi|Április|Hungarian
2012|Majka|Belehalok|Hungarian
2013|Majka|Nekem ez jár|Hungarian
2017|Majka|Mindenki táncol|Hungarian
2018|Majka|Füttyös|Hungarian
2012|ByeAlex|Kedvesem|Hungarian
2012|ByeAlex|Csókolom|Hungarian
2014|ByeAlex|Hé, Budapest!|Hungarian
2013|Punnany Massif|Szabadon|Hungarian
2014|Punnany Massif|Hétköznapi hősök|Hungarian
2015|Punnany Massif|Utolsó tánc|Hungarian
2015|Punnany Massif|Részletek|Hungarian
2014|Halott Pénz|Valami van a levegőben|Hungarian
2015|Halott Pénz|Emlékszem, Sopronban|Hungarian
2015|Halott Pénz|Elkezdeni elölről|Hungarian
2016|Halott Pénz|Majd|Hungarian
2016|Halott Pénz|Élnünk kellett volna|Hungarian
2017|Halott Pénz|Otthon|Hungarian
2017|Halott Pénz|Ahol a május földet ér|Hungarian
2019|Halott Pénz|Amikor feladnád|Hungarian
2014|Wellhello|Rakpart|Hungarian
2015|Wellhello|Sokszor volt már így|Hungarian
2018|Wellhello|Nem olyan lány|Hungarian
2019|Wellhello|Barátom|Hungarian
2014|Margaret Island|Nem voltál jó|Hungarian
2015|Margaret Island|Eső|Hungarian
2018|Margaret Island|Hóvirág|Hungarian
2016|Kowalsky meg a Vega|Varázsszavak|Hungarian
`;

export const MIX_SIZE = 50;

export type Hit = { track: Track; genres: Genre[] };

function simplify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/** The same song from a playlist and from the collection should count once. */
export function songKey(title: string, artist: string): string {
  return `${simplify(artist)}:${simplify(title.split(/ - |\(|\[/)[0] || title)}`;
}

export function makeHit(year: number, artist: string, title: string, genres: Genre[]): Hit {
  return {
    genres,
    track: {
      id: `hit-${songKey(title, artist)}`,
      title,
      artists: [artist],
      releaseDate: String(year),
      releaseYear: year,
      // Stands in until Spotify gives the real length; short enough for any clip start to exist.
      durationMs: 120_000,
      spotifyUri: "",
      spotifyUrl: "",
      previewUrl: null,
      isOriginalDateResolved: true
    }
  };
}

/** Used until the online list has loaded, and whenever it cannot be reached. */
export const BUILT_IN_HITS: Hit[] = HITS.trim()
  .split("\n")
  .map((line) => {
    const [year, artist, title, genres] = line.split("|");
    return makeHit(Number(year), artist, title, genres.split(",") as Genre[]);
  });

export function findHits(hits: Hit[], eras: Era[], genres: Genre[], exclude: Track[] = []): Hit[] {
  const taken = new Set(exclude.map((track) => songKey(track.title, track.artists[0] ?? "")));
  return hits.filter(
    ({ track, genres: own }) =>
      isYearInEras(track.releaseYear, eras) &&
      (genres.length === 0 || own.some((genre) => genres.includes(genre))) &&
      !taken.has(songKey(track.title, track.artists[0]))
  );
}

/** Deals from each decade in turn, so no decade crowds out the others while it still has songs. */
export function pickHits(hits: Hit[], count: number): Track[] {
  const piles = ALL_ERAS.map((era) =>
    shuffleTracks(hits.map((hit) => hit.track).filter((track) => isYearInEras(track.releaseYear, [era])))
  );
  const picked: Track[] = [];
  while (picked.length < count && piles.some((pile) => pile.length > 0)) {
    for (const pile of piles) {
      const track = pile.pop();
      if (track && picked.length < count) picked.push(track);
    }
  }
  return picked;
}
