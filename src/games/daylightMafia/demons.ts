export interface DemonLore {
  name: string;
  origin: string;
  horrorTitle: string;
  horrorEn: string;
  horrorTa: string;
  imageIndex: number;
}

const RAW_DEMONS: Array<[string, string, string, string, string]> = [
  ['Raktabija', 'Hindu Mythology', 'Blood-Clone Terror', 'Every drop of spilled blood spawns another shadow in the dark.', 'சிந்துற ஒவ்வொரு துளி ரத்தமும் இன்னொரு அரக்கனை உருவாக்கும்!'],
  ['Vetala', 'Indian Folklore', 'Graveyard Haunter', 'Possesses silent hosts and whispers riddles before striking.', 'இருட்டுல மௌனமா புகுந்து உயிரை எடுக்கும் பிசாசு!'],
  ['Pishacha', 'South Asian Lore', 'Flesh-Eater of Dusk', 'Hunts the edges of the village where no lantern reaches.', 'விளக்கு இல்லாத ஓரங்கள்ல பதுங்கி வேட்டையாடும்!'],
  ['Mahishasura', 'Hindu Mythology', 'Horned Shape-Shifter', 'Changes faces at will — even your closest friend may be the beast.', 'நொடிக்கு நொடி உருவம் மாத்தும் — பக்கத்துல இருக்கிறவனே அரக்கனா இருக்கலாம்!'],
  ['Bhasmasura', 'Hindu Mythology', 'Ash-Touch Curse', 'One touch turns any unsuspecting villager into cold ash.', 'ஒரு தொடுதல் போதும் — யாரையும் சாம்பலாக்கிடும்!'],
  ['Tataka', 'Ramayana Lore', 'Forest Storm Fiend', 'Brings howling winds and crushes alibis in the night.', 'காட்டுப் புயலா வந்து ஊரையே நடுங்க வைக்கும்!'],
  ['Kalanemi', 'Hindu Mythology', 'Master of Illusion', 'Disguises itself as a sage while plotting your doom.', 'நல்லவன் மாதிரி நடிச்சு மொத்த ஊரையும் ஏமாத்தும்!'],
  ['Narakasura', 'Hindu Mythology', 'Midnight Tyrant', 'Steals the village peace under the cover of darkness.', 'நள்ளிரவுல ஊரோட நிம்மதியே காணாம போயிடும்!'],
  ['Kumbhakarna', 'Ramayana Lore', 'Awakened Colossus', 'Once awake, it devours everything in its path.', 'தூக்கத்துல இருந்து எழுந்துட்டா ஊரே தாங்காது!'],
  ['Surpanakha', 'Ramayana Lore', 'Phantom Temptress', 'Lures victims with sweet words before showing its claws.', 'இனிப்பா பேசி நம்ப வச்சு கடைசியில கழுத்த நெரிக்கும்!'],
  ['Lilith', 'Mesopotamian Lore', 'Queen of Night Storms', 'Rides the midnight wind and steals the breath of the careless.', 'நள்ளிரவு காத்துல வந்து தூங்கறவங்க மூச்ச நிறுத்தும்!'],
  ['Asmodeus', 'Ancient Demonology', 'Lord of Wrath & Deceit', 'Turns friends against each other with poisoned suspicions.', 'நண்பர்களுக்குள்ளயே சந்தேகத்தை விதைச்சு சண்டை மூட்டும்!'],
  ['Pazuzu', 'Babylonian Lore', 'Famine Wind Demon', 'Brings suffocating dread and dry, howling gales.', 'மூச்சு திணற வைக்கிற சூறாவளியோட ஊருக்குள்ள நுழைஞ்சிருக்கு!'],
  ['Lamashtu', 'Mesopotamian Lore', 'Shadow Stalker', 'Creeps through locked doors when the moon is hidden.', 'கதவு பூட்டியிருந்தாலும் நிழலா உள்ள நுழைஞ்சிடும்!'],
  ['Ifrit', 'Arabian Folklore', 'Smokeless Fire Demon', 'Born of underworld flames, leaving only scorched whispers.', 'புகையில்லாத நெருப்பா வந்து எரிச்சிட்டு போயிடும்!'],
  ['Leviathan', 'Ancient Lore', 'Abyssal Serpent', 'Coils beneath the village well, waiting to drag one down.', 'ஆழத்துல பதுங்கி ஒருத்தர உள்ள இழுக்க காத்திருக்கு!'],
  ['Behemoth', 'Ancient Lore', 'Earth-Shaking Beast', 'Every footstep trembles through the floorboards at midnight.', 'நள்ளிரவுல பூமியே அதிரும் அளவுக்கு நடமாடும்!'],
  ['Lamia', 'Greek Mythology', 'Sleepless Hunter', 'Never blinks, watching every blink of the villagers.', 'கண் இமைக்காம ஊரையே கண்காணிச்சு வேட்டையாடும்!'],
  ['Cerberus', 'Greek Mythology', 'Three-Headed Hound', 'Guards the exits so no villager escapes before dawn.', 'விடியற வரைக்கும் யாரும் தப்பிக்க முடியாதபடி வாசல காக்கும்!'],
  ['Medusa', 'Greek Mythology', 'Stone-Gaze Curse', 'One wrong glance in the dark freezes your blood to stone.', 'தப்பா ஒரு பார்வை பாத்தா அங்கேயே கல்லா சமைஞ்சுடுவீங்க!'],
  ['Oni', 'Japanese Folklore', 'Iron-Club Ogre', 'Laughs thunderously while hunting through the alleys.', 'இடி மாதிரி சிரிச்சுட்டே தெருத்தெருவா வேட்டையாடும்!'],
  ['Kitsune', 'Japanese Folklore', 'Nine-Tailed Trickster', 'Weaves nine layers of lies so nobody trusts the truth.', 'ஒன்பது பொய் சொல்லி உண்மையே தெரியாம பண்ணும்!'],
  ['Gashadokuro', 'Japanese Folklore', 'Starving Giant Skeleton', 'Rattles in the silence behind you — look back and vanish.', 'பின்னாடி எலும்பு சத்தம் கேட்டா திரும்பிப் பார்க்காதீங்க!'],
  ['Tengu', 'Japanese Folklore', 'Mountain Winged Fiend', 'Swoops from the rooftops to snatch lone wanderers.', 'கூரை மேல இருந்து பறந்து வந்து தனியா போறவங்கள தூக்கும்!'],
  ['Jiangshi', 'Chinese Folklore', 'Hopping Life-Drainer', 'Hops silently in the fog, draining the warmth of the living.', 'பனியில சத்தமில்லாம வந்து உயிர் சக்திய உறிஞ்சும்!'],
  ['Wendigo', 'Algonquian Lore', 'Frostbite Cannibal', 'Brings freezing hunger that turns neighbors into prey.', 'உறைய வைக்கிற குளிரோட பசியோட சுத்திட்டு இருக்கு!'],
  ['Skinwalker', 'Navajo Folklore', 'Voice-Stealing Witch', 'Mimics your friend’s voice outside the door at night.', 'உங்க நண்பன் குரல்லயே கதவ தட்டி கூப்பிடும்!'],
  ['Banshee', 'Irish Folklore', 'Wailing Omen', 'Her piercing shriek marks who will not see sunrise.', 'அவளோட அழுகுரல் கேட்டா அந்த வீட்டுல விடியல் இருக்காது!'],
  ['Krampus', 'Alpine Folklore', 'Horned Punisher', 'Drags the guilty and the gullible alike into his sack.', 'தப்பு பண்ணவங்களையும் ஏமாந்தவங்களையும் மூட்டையில கட்டும்!'],
  ['Grendel', 'Norse / Anglo Lore', 'Marshland Marauder', 'Tears into the hall when the fires burn low.', 'நெருப்பு அணைஞ்சதும் வாசல உடைச்சுட்டு உள்ள வரும்!'],
  ['Nuckelavee', 'Scottish Folklore', 'Skinless Sea Horror', 'Breathes blight and darkness across the entire village.', 'கடல்ல இருந்து வந்து ஊர் முழுக்க இருட்ட பரப்பும்!'],
  ['Dullahan', 'Irish Folklore', 'Headless Rider', 'Calls out one name at midnight — and that soul falls.', 'நள்ளிரவுல ஒரு பேர் சொல்லி கூப்பிடும் — அந்த ஆள் காலி!'],
  ['Kelpie', 'Celtic Folklore', 'Drowning Phantom', 'Lures the curious near the dark water before striking.', 'ஆசைய காட்டி இருட்டுக்குள்ள இழுத்துட்டு போயிடும்!'],
  ['Leshy', 'Slavic Folklore', 'Forest Mimic', 'Leads travelers in circles until dawn never comes.', 'வழி மாத்தி அலைய விட்டு விடியலையே பார்க்க விடாது!'],
  ['Chort', 'Slavic Folklore', 'Hoofed Mischief Demon', 'Whispers bad advice in every ear during the debate.', 'விவாதத்துல எல்லார் காதுலயும் தப்பான யோசனைய ஓதும்!'],
  ['Viy', 'Slavic Folklore', 'Iron-Eyelid Horror', 'If its heavy eyelids lift, its gaze pierces every disguise.', 'அதோட இமை திறந்துட்டா யாராலயும் தப்பிக்க முடியாது!'],
  ['Strigoi', 'Romanian Folklore', 'Restless Night-Walker', 'Walks among the living by day, feasts by night.', 'பகல்ல மனுஷனா சுத்தும், ராத்திரி வேட்டையாடும்!'],
  ['Belial', 'Ancient Demonology', 'Master of Falsehood', 'Makes the most innocent villager look like the killer.', 'நல்லவனையே கொலைகாரன் மாதிரி காட்டிடும்!'],
  ['Beelzebub', 'Ancient Demonology', 'Lord of the Swarm', 'Fills the room with buzzing paranoia and dread.', 'ஊர் முழுக்க ஒரு விதமான பயத்தையும் குழப்பத்தையும் பரப்பும்!'],
  ['Abaddon', 'Ancient Lore', 'Angel of the Abyss', 'Brings total ruin to any unguarded house.', 'காவல் இல்லாத வீட்ட மொத்தமா அழிச்சிடும்!'],
  ['Azazel', 'Ancient Lore', 'Scapegoat of the Desert', 'Frames the innocent while slipping away unseen.', 'பழி எல்லாத்தையும் இன்னொருத்தன் மேல போட்டுட்டு தப்பிக்கும்!'],
  ['Astaroth', 'Goetic Lore', 'Duke of Secrets', 'Knows every secret clue except the one you guard.', 'எல்லா ரகசியத்தையும் மோப்பம் பிடிச்சிட்டு அலையும்!'],
  ['Paimon', 'Goetic Lore', 'Crowned Shadow King', 'Commands obedience with a chilling trumpet call.', 'பயங்கரமான ஓசையோட ஊருக்குள்ள ராஜாவா நுழையும்!'],
  ['Bael', 'Goetic Lore', 'Three-Headed Phantom', 'Speaks in three voices — toad, cat, and man.', 'மூணு குரல்ல பேசி எல்லாரையும் குழப்பி அடிக்கும்!'],
  ['Agares', 'Goetic Lore', 'Earth-Quake Baron', 'Shakes the confidence of the strongest alibi.', 'எவ்ளோ பெரிய சத்தியத்தையும் உடைச்சு எறியும்!'],
  ['Vassago', 'Goetic Lore', 'Seer of Hidden Things', 'Hunts down the Doctor’s trail in the dark.', 'இருட்டுல டாக்டரோட தடயத்த தேடி அலையும்!'],
  ['Samigina', 'Goetic Lore', 'Voice of the Drowned', 'Whispers from the shadows in a hoarse, hollow tone.', 'கரகரப்பான குரல்ல இருட்டுல இருந்து மிரட்டும்!'],
  ['Marbas', 'Goetic Lore', 'Plague & Cure Demon', 'Brings sickness to mock the village Doctor.', 'நோய பரப்பி டாக்டருக்கே சவால் விடும்!'],
  ['Valefor', 'Goetic Lore', 'Tempting Thief-Fiend', 'Steals trust between allies before vanishing.', 'நண்பர்களுக்குள்ள இருக்கிற நம்பிக்கைய திருடிட்டு ஓடும்!'],
  ['Amon', 'Goetic Lore', 'Fire-Spitting Wolf', 'Prowls with a serpent’s tail and a wolf’s fangs.', 'ஓநாய் பல்லோட நெருப்பு கக்கிட்டு வேட்டையாடும்!'],
  ['Barbatos', 'Goetic Lore', 'Beast-Tongue Stalker', 'Listens to every whisper outside the village.', 'ஊருக்கு வெளிய இருந்து எல்லார் பேச்சையும் ஒட்டு கேக்கும்!'],
  ['Buer', 'Goetic Lore', 'Five-Legged Wheel', 'Rolls silently through the fog in the dead of night.', 'மூடுபனியில சத்தமே இல்லாம உருண்டு வரும்!'],
  ['Gusion', 'Goetic Lore', 'Riddle Weaver', 'Twists every clue into a confusing knot.', 'எல்லா க்ளூவையும் குழப்பி விட்டு வேடிக்கை பார்க்கும்!'],
  ['Sitri', 'Goetic Lore', 'Leopard-Headed Fiend', 'Strips away every mask when least expected.', 'எதிர்பார்க்காத நேரத்துல முகமூடிய கிழிக்கும்!'],
  ['Beleth', 'Goetic Lore', 'Pale-Horse Warlord', 'Rides in with deafening thunder at midnight.', 'நள்ளிரவுல இடி முழக்கத்தோட குதிரையில வரும்!'],
  ['Leraje', 'Goetic Lore', 'Poison-Arrow Archer', 'Leaves invisible wounds that fester until sunrise.', 'விடியற வரைக்கும் தெரியாத விஷ அம்ப எய்யும்!'],
  ['Eligos', 'Goetic Lore', 'Phantom Knight', 'Foresees who the town plans to vote out.', 'ஊர் யார வெளிய அனுப்பப் போகுதுன்னு முன்னாடியே கணிக்கும்!'],
  ['Zepar', 'Goetic Lore', 'Crimson-Armored Fiend', 'Locks doors from the outside before striking.', 'வெளிய இருந்து கதவ பூட்டிட்டு உள்ள வேட்டையாடும்!'],
  ['Botis', 'Goetic Lore', 'Viper-Sword Demon', 'Strikes fast and vanishes before a scream.', 'கண் இமைக்கிற நேரத்துல தாக்கிட்டு மறைஞ்சிடும்!'],
  ['Bathin', 'Goetic Lore', 'Pale-Steed Traveler', 'Teleports from house to house in a single breath.', 'ஒரு நொடியில ஒரு வீட்டுல இருந்து இன்னொரு வீட்டுக்கு பாயும்!'],
  ['Sallos', 'Goetic Lore', 'Crocodile-Steed Duke', 'Smiles warmly while plotting betrayal.', 'சிரிச்சுட்டே முதுகுல குத்தும் அரக்கன்!'],
  ['Purson', 'Goetic Lore', 'Lion-Faced King', 'Uncovers hidden treasures and hidden fears alike.', 'எல்லாரோட பயத்தையும் வெளியே கொண்டு வரும்!'],
  ['Marax', 'Goetic Lore', 'Bull-Headed Scholar', 'Studies the village’s habits before choosing prey.', 'எல்லாரையும் கவனிச்சிட்டு சரியான ஆள தூக்கும்!'],
  ['Ipos', 'Goetic Lore', 'Lion-Goose Chimera', 'Fills the boldest villager with sudden dread.', 'தைரியமானவங்களையும் நடுங்க வைக்கும்!'],
  ['Aim', 'Goetic Lore', 'Three-Headed Arsonist', 'Carries a torch into the quietest corner of town.', 'தீப்பந்தத்தோட ஊரோட அமைதியான மூலையில நுழையும்!'],
  ['Naberius', 'Goetic Lore', 'Black-Crane Shadow', 'Croaks from the dead tree above the victim’s roof.', 'வீட்டு கூரை மேல உட்கார்ந்து சகுனம் சொல்லும்!'],
  ['Glasya-Labolas', 'Goetic Lore', 'Winged Dog of Blood', 'Incites chaos so the wrong person gets blamed.', 'கலவரத்த உண்டாக்கி அப்பாவிய மாட்டி விடும்!'],
  ['Bune', 'Goetic Lore', 'Three-Headed Dragon', 'Moves the dead under moonlight without a sound.', 'நிலா வெளிச்சத்துல சத்தமில்லாம வேலைய முடிக்கும்!'],
  ['Ronove', 'Goetic Lore', 'Silver-Tongued Fiend', 'Charms the whole room with flawless excuses.', 'அசத்தலான பொய் சொல்லி எல்லாரையும் நம்ப வைக்கும்!'],
  ['Berith', 'Goetic Lore', 'Red-Soldier Demon', 'Answers questions with half-truths and traps.', 'பாதி உண்மை பாதி பொய் சொல்லி சிக்க வைக்கும்!'],
  ['Forneus', 'Goetic Lore', 'Sea-Monster Marquis', 'Rises from the mist with cold, echoing laughter.', 'பனியில இருந்து குளிரான சிரிப்போட வரும்!'],
  ['Foras', 'Goetic Lore', 'Invisible Stalker', 'Walks right beside you without casting a shadow.', 'நிழலே இல்லாம உங்க பக்கத்துலயே நடக்கும்!'],
  ['Marchosias', 'Goetic Lore', 'Winged She-Wolf', 'Pounces relentlessly once it picks a scent.', 'வாசனைய பிடிச்சா விடாம துரத்தி அடிக்கும்!'],
  ['Stolas', 'Goetic Lore', 'Crowned Night-Owl', 'Watches from the rafters with glowing amber eyes.', 'மரக்கிளையில இருந்து மஞ்சள் கண்ணோட பார்க்கும்!'],
  ['Phenex', 'Goetic Lore', 'Ashen Songbird', 'Sings a haunting lullaby that puts guards to sleep.', 'பாட்டு பாடி காவல்காரங்கள தூங்க வச்சிடும்!'],
  ['Halphas', 'Goetic Lore', 'Dark-Dove Builder', 'Builds traps in every shadow of the town.', 'ஊரோட எல்லா நிழல்லயும் வலை விரிக்கும்!'],
  ['Malphas', 'Goetic Lore', 'Black-Crow Architect', 'Shatters the village’s plans from within.', 'உள்ள இருந்தே ஊரோட திட்டத்த உடைக்கும்!'],
  ['Raum', 'Goetic Lore', 'Thieving Crow', 'Steals the strongest alibi right out of your mouth.', 'வாயில இருந்து வார்த்தைய திருடி குழப்பிடும்!'],
  ['Focalor', 'Goetic Lore', 'Sea-Gale Destroyer', 'Summons midnight storms to drown out screams.', 'அலறல் சத்தம் கேக்காதபடி புயல வரவழைக்கும்!'],
  ['Vepar', 'Goetic Lore', 'Mermaid of Tempest', 'Turns calm waters dark and treacherous.', 'அமைதியான ஊர ஒரு நொடியில கொந்தளிக்க வைக்கும்!'],
  ['Sabnock', 'Goetic Lore', 'Lion-Headed Warden', 'Locks the village in fear until sunrise.', 'விடியற வரைக்கும் ஊர பயத்துல பூட்டி வைக்கும்!'],
  ['Shax', 'Goetic Lore', 'Deafening Stork', 'Robs witnesses of sight and memory at night.', 'பார்த்தவங்க கண்ணையும் நினைவையும் மறக்கடிக்கும்!'],
  ['Vine', 'Goetic Lore', 'Storm-Tower Lion', 'Tears down stone walls when no one is watching.', 'யாரும் பார்க்காதப்போ கோட்டையையே உடைக்கும்!'],
  ['Bifrons', 'Goetic Lore', 'Grave-Candle Spirit', 'Lights eerie blue flames over the silent houses.', 'அமைதியான வீடுகளுக்கு மேல நீல நெருப்ப எரிய விடும்!'],
  ['Vual', 'Goetic Lore', 'Dromedary Phantom', 'Speaks in strange riddles that split the group.', 'விசித்திரமான புதிர் போட்டு கூட்டத்த பிரிக்கும்!'],
  ['Haagenti', 'Goetic Lore', 'Winged Bull Alchemist', 'Turns truth into suspicion in a single breath.', 'உண்மைய ஒரு நொடியில சந்தேகமா மாத்தும்!'],
  ['Crocell', 'Goetic Lore', 'Warm-Water Demon', 'Fills the dark alleys with blinding steam.', 'தெருவெல்லாம் பனிப்புகைய பரப்பி மறைஞ்சிடும்!'],
  ['Furcas', 'Goetic Lore', 'Pale-Bearded Knight', 'Carries a sharp spear through the midnight mist.', 'பனியில கூர்மையான ஈட்டியோட உலா வரும்!'],
  ['Balam', 'Goetic Lore', 'Three-Headed Oracle', 'Knows yesterday’s secrets and tomorrow’s victim.', 'நேத்து நடந்ததும் நாளைக்கு நடக்கப் போறதும் இதுக்கு தெரியும்!'],
  ['Alloces', 'Goetic Lore', 'Fiery-Eyed Duke', 'One look into its burning eyes freezes your voice.', 'அதோட நெருப்பு கண்ண பாத்தா பேச்சே வராது!'],
  ['Camio', 'Goetic Lore', 'Thrush-Form Whisperer', 'Understands the silent glances across the room.', 'உங்க பார்வைய வச்சே மனசுல உள்ளத படிச்சிடும்!'],
  ['Murmur', 'Goetic Lore', 'Vulture-Rider Count', 'Sounds a ghostly horn before claiming a soul.', 'ஆவி கொம்ப ஊதிட்டு வேட்டையாட கிளம்பும்!'],
  ['Orobas', 'Goetic Lore', 'Phantom Stallion', 'Gallops through the night, untraceable by dawn.', 'குதிரையில வந்து விடியறதுக்குள்ள தடம் இல்லாம போயிடும்!'],
  ['Gremory', 'Goetic Lore', 'Desert Duchess', 'Masks deadly intent behind a calm, royal smile.', 'அமைதியான சிரிப்புக்கு பின்னாடி ஆபத்த மறைச்சு வைக்கும்!'],
  ['Ose', 'Goetic Lore', 'Leopard of Madness', 'Makes the Detective doubt their own eyes.', 'டிடெக்டிவ் கண்ணையே நம்ப விடாம குழப்பிடும்!'],
  ['Amy', 'Goetic Lore', 'Flaming Chimera', 'Burns away clues under a veil of golden sparks.', 'தீப்பொறியோட வந்து தடயங்கள அழிச்சிடும்!'],
  ['Orias', 'Goetic Lore', 'Star-Gazing Lion', 'Reads the night sky to pick the weakest link.', 'நட்சத்திரத்த பாத்து பலவீனமான ஆள தேர்ந்தெடுக்கும்!'],
  ['Vapula', 'Goetic Lore', 'Winged Lioness', 'Strikes with surgical precision in complete silence.', 'சத்தமே இல்லாம துல்லியமா தாக்கும்!'],
  ['Zagan', 'Goetic Lore', 'Bull-Winged Trickster', 'Turns wine to blood and friends to suspects.', 'நண்பர்களையே எதிரியா மாத்தி வேடிக்கை பார்க்கும்!'],
  ['Valac', 'Goetic Lore', 'Two-Headed Dragon Rider', 'Small in appearance, deadliest in the dark.', 'பார்க்க சின்னதா இருந்தாலும் இருட்டுல பயங்கர ஆபத்தானது!'],
];

const EXACT_PORTRAIT_INDEX: Record<string, number> = {
  Azazel: 0, Beelzebub: 2, Asmodeus: 6, Leviathan: 7, Astaroth: 10, Abaddon: 11,
  Lilith: 12, Amon: 15, Naberius: 16, Buer: 17, Gusion: 18, Vapula: 19,
  Zagan: 20, Raum: 21, Haagenti: 22, Beleth: 24, Paimon: 25, Marbas: 26,
  Ipos: 27, Aim: 28, Ronove: 29, Eligos: 30, Zepar: 31, Halphas: 32,
  Bathin: 33, Phenex: 34, Orobas: 36, Amy: 37, Stolas: 39, Valefor: 40,
  Forneus: 41, Vepar: 42, Bifrons: 43, Berith: 44, Furcas: 45, Marchosias: 46,
  Sitri: 50, Vassago: 52, Crocell: 53, Bune: 54, Alloces: 56, Marax: 58,
  Shax: 64, Gremory: 65, Orias: 66, Focalor: 68, Murmur: 69, Sabnock: 72,
  Vual: 74, Malphas: 76, Cerberus: 94,
};

const usedIdx = new Set(Object.values(EXACT_PORTRAIT_INDEX));
const remainingIdx = Array.from({ length: 100 }, (_, i) => i).filter((i) => !usedIdx.has(i));
let remCursor = 0;

export const DEMON_DATASET: DemonLore[] = RAW_DEMONS.map(
  ([name, origin, horrorTitle, horrorEn, horrorTa]) => ({
    name,
    origin,
    horrorTitle,
    horrorEn,
    horrorTa,
    imageIndex: EXACT_PORTRAIT_INDEX[name] ?? remainingIdx[remCursor++ % remainingIdx.length],
  })
);

import { secureRandom } from '../rajaRani/engine';

export function pickNextDemon(
  usedDemonNames: string[],
  rng: () => number = secureRandom
): DemonLore {
  const available = DEMON_DATASET.filter((d) => !usedDemonNames.includes(d.name));
  const pool = available.length > 0 ? available : DEMON_DATASET;
  const idx = Math.floor(rng() * pool.length);
  return pool[idx] ?? DEMON_DATASET[0];
}
