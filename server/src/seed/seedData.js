import { FolkForm } from '../models/FolkForm.js';
import { PerformancePlan } from '../models/PerformancePlan.js';
import { StageGuide } from '../models/StageGuide.js';
import { FolkVideo } from '../models/FolkVideo.js';
import { GalleryImage } from '../models/GalleryImage.js';
import { QuizQuestion } from '../models/QuizQuestion.js';
import { indianFolkLibrarySeed } from './indianFolkSeed.js';

export const folkFormsSeed = [
  {
    title: 'Garba',
    slug: 'garba',
    region: 'South Asia',
    originPlace: 'Gujarat, India',
    category: 'Folk Dance',
    difficulty: 'Beginner',
    summary:
      'Circular community folk dance performed around a central lamp or shrine, built on graceful claps, turns, and progressive tempo cycles.',
    originHistory:
      'Rooted in rural Gujarat, Garba takes its name from the Sanskrit "Garbha Deep" — an earthen perforated pot holding a lit lamp symbolizing life and devotion. Historically danced in village courtyards during Navratri, it evolved into structured choreographic circles for cultural stages.',
    culturalSignificance:
      'Celebrates cyclical time, community cohesion, and seasonal renewal, welcoming learners of all ages into concentric moving rings.',
    instruments: ['Dhol', 'Dholak', 'Tabla', 'Harmonium', 'Shehnai', 'Manjira'],
    costumesAndProps: [
      'Chaniya Choli with mirror-work embroidery',
      'Kediyu & Dhoti with embroidered waist sash',
      'Garbo (earthen pot with brass lamp / LED diya)',
      'Dandiya sticks for paired transition segments',
    ],
    rhythmAndTempo:
      'Starts in slow 6-beat or 8-beat Keherwa grooves (90 BPM) and accelerates cleanly into energetic double-time claps (140+ BPM).',
    stageFormation:
      'Concentric circles rotating counter-clockwise around a central illuminated Garbo prop; outer ring mirrors inner ring clap-turns.',
    rehearsalTips: [
      'Practice the 3-clap ("Tran Taali") weight shift slowly before adding full spins.',
      'Mark spacing intervals with floor tape so concentric rings stay symmetrical.',
      'Assign one lead percussionist or audio cue to signal the acceleration shift.',
    ],
    estimatedPrepWeeks: 3,
    idealGroupSize: '8-24 performers',
    accentColor: '#C84B31',
    featured: true,
  },
  {
    title: 'Kalbelia',
    slug: 'kalbelia',
    region: 'South Asia',
    originPlace: 'Rajasthan, India',
    category: 'Folk Dance',
    difficulty: 'Intermediate',
    summary:
      'Fluid, serpentine desert folk dance celebrated for rapid swirling skirts, agile floor bends, and improvisational interplay with live reed music.',
    originHistory:
      'Created by the Kalbelia community of the Thar Desert, traditionally snake charmers and oral storytellers. Recognized by UNESCO as Intangible Cultural Heritage, its movements mirror sinuous desert trails and lively camp gatherings.',
    culturalSignificance:
      'Embodies desert resilience and spontaneous musical dialogue between dancers and folk instrumentalists.',
    instruments: ['Pungi (Been)', 'Dufli', 'Khajri', 'Morchang', 'Dholak', 'Khanjari'],
    costumesAndProps: [
      'Black flared Ghagra with silver gota-patti & mirror borders',
      'Embroidered Angrakhi blouse and Odhani veil',
      'Silver ghungroo anklets & tribal bangles',
    ],
    rhythmAndTempo:
      'Syncopated 4/4 and 7/8 folk cycles driven by Pungi melodies and brisk Dufli rim shots.',
    stageFormation:
      'Semi-circular seated musician arc upstage; 2 to 6 dancers enter on diagonal lines and converge center stage for rapid skirt-spin sequences.',
    rehearsalTips: [
      'Condition core and ankle stability before attempting low backbends or floor picks.',
      'Rehearse in full flared skirts early so performers judge spin clearance accurately.',
      'Cue the tempo break with eye contact between lead dancer and Dholak player.',
    ],
    estimatedPrepWeeks: 5,
    idealGroupSize: '2-8 performers',
    accentColor: '#A63A50',
    featured: true,
  },
  {
    title: 'Yakshagana',
    slug: 'yakshagana',
    region: 'South Asia',
    originPlace: 'Coastal Karnataka, India',
    category: 'Folk Theatre',
    difficulty: 'Advanced',
    summary:
      'Grand nocturnal folk dance-drama fusing vigorous footwork, painted crowns, expressive dialogue, and thunderous percussion.',
    originHistory:
      'Emerging between the 11th and 16th centuries in coastal Karnataka, Yakshagana ("Song of the Celestial Spirits") combines classical epic storytelling with regional folk theatre traditions like Tala-Maddale.',
    culturalSignificance:
      'Preserves oral poetry, improvised moral debate, and vivid artisanal headgear craftsmanship across generations.',
    instruments: ['Chande', 'Maddale', 'Taala (Bronze Cymbals)', 'Harmonium (Shruti)'],
    costumesAndProps: [
      'Mundasu or Kirita ornate wooden crown',
      'Kachche draped lower garment with checkered waistcloth',
      'Facial makeup (Bannagarike) and wooden shoulder wings (Bhujakeerthi)',
    ],
    rhythmAndTempo:
      'Complex Talas (Eka, Rupaka, Adi, Matte) led by the Bhagavata singer and pierced by explosive Chande rolls.',
    stageFormation:
      'Elevated Bhagavata & percussionists upstage center; dramatic curtain-reveal (Tere) entrance at mid-stage followed by diagonal battle or dialogue arcs.',
    rehearsalTips: [
      'Practice knee-bent stance (Mandi) in short 10-minute intervals to build endurance.',
      'Secure headgear straps tightly during rehearsal before full-speed spinning leaps.',
      'Time the hand-held curtain entrance precisely to the opening Bhagavata invocation.',
    ],
    estimatedPrepWeeks: 8,
    idealGroupSize: '6-14 performers',
    accentColor: '#B87A1E',
    featured: true,
  },
  {
    title: 'Purulia Chhau',
    slug: 'purulia-chhau',
    region: 'South Asia',
    originPlace: 'West Bengal & Jharkhand, India',
    category: 'Ritual & Narrative',
    difficulty: 'Advanced',
    summary:
      'Athletic masked folk performance combining martial leaps, stylized animal gaits, and heroic storytelling.',
    originHistory:
      'Developed in the Purulia region out of seasonal harvest festivals and martial training camps (Paika), Purulia Chhau uses handcrafted papier-mache masks that demand whole-body expressiveness.',
    culturalSignificance:
      'Celebrates the Chaitra Parva spring harvest while showcasing Bengal’s iconic mask-making artisans.',
    instruments: ['Dhamsa (Kettle Drum)', 'Dhol', 'Shehnai', 'Jhanj'],
    costumesAndProps: [
      'Hand-painted Purulia papier-mache mask with peacock-feather crown',
      'Velvet embroidered tunic and striped dhoti',
      'Ceremonial wooden sword, bow, or trident prop',
    ],
    rhythmAndTempo:
      'Deep, resonant Dhamsa bass pulses paired with rapid Dhol cross-rhythms guiding jumps and freezes.',
    stageFormation:
      'Wide open stage floor with clear landing zones; solo or duel center vignettes flanked by ensemble chorus.',
    rehearsalTips: [
      'Always test peripheral vision and breathing ventilation in the mask prior to stage day.',
      'Use gymnastic mats during early rehearsals for aerial turns and knee drops.',
      'Exaggerate torso angles and shoulder tilts because facial expressions are masked.',
    ],
    estimatedPrepWeeks: 7,
    idealGroupSize: '5-12 performers',
    accentColor: '#2E6B5E',
    featured: false,
  },
  {
    title: 'Bhangra',
    slug: 'bhangra',
    region: 'South Asia',
    originPlace: 'Punjab, India & Pakistan',
    category: 'Folk Dance',
    difficulty: 'Beginner',
    summary:
      'High-energy harvest folk dance powered by bouncing shoulder lifts, crisp heel-toe footwork, and exuberant Dhol rhythms.',
    originHistory:
      'Born as a joyful agricultural dance celebrating the Vaisakhi wheat harvest across Punjab, Bhangra evolved from rural Boliyan song circles into vibrant synchronized stage choreography.',
    culturalSignificance:
      'Channels communal gratitude, athletic vitality, and celebratory storytelling through folk couplets.',
    instruments: ['Dhol', 'Tumbi', 'Algoze', 'Chimta', 'Dhad'],
    costumesAndProps: [
      'Bright embroidered Kurta, Vest (Jugni), and pleated Lungi/Chadra',
      'Fan-crested Turban (Pagri / Turla)',
      'Saap (wooden clapper) & Khunda (ornate shepherd staff)',
    ],
    rhythmAndTempo:
      'Driving 8-beat Chaal and Dhamal Dhol patterns (110–135 BPM) with sharp accent drops.',
    stageFormation:
      'Dynamic V-formations, staggered rows, and twin-partner circles showcasing synchronized Saap claps.',
    rehearsalTips: [
      'Keep knees soft and buoyant so shoulder bounces stay relaxed rather than rigid.',
      'Synchronize Saap opening/closing snaps to beat 1 and beat 5 on a metronome.',
      'Build stamina with 3-minute continuous footwork drills before polishing formations.',
    ],
    estimatedPrepWeeks: 4,
    idealGroupSize: '6-16 performers',
    accentColor: '#D97706',
    featured: true,
  },
  {
    title: 'Taiko Folk Ensemble',
    slug: 'taiko-folk-ensemble',
    region: 'East Asia',
    originPlace: 'Rural Prefectures, Japan',
    category: 'Percussion Ensemble',
    difficulty: 'Intermediate',
    summary:
      'Choreographed communal drumming blending martial stances, vocal kiai calls, and thunderous multi-drum polyrhythms.',
    originHistory:
      'Rooted in Japanese village festivals (Matsuri), agricultural prayers, and folk theater accompaniment, modern Kumidaiko ensembles arrange multiple barrel drums on stage as both musical and visual choreography.',
    culturalSignificance:
      'Unites physical discipline, breath synchronization, and communal festival energy.',
    instruments: ['Nagado-daiko', 'Shime-daiko', 'Odaiko', 'Shinobue Flute', 'Chappa Cymbals'],
    costumesAndProps: [
      'Happi festival coat & Obi sash',
      'Hachimaki headband & Tabi split-toe footwear',
      'Bachi wooden drumsticks (oak or magnolia)',
    ],
    rhythmAndTempo:
      'Grounded 4/4 festival grooves (Matsuri-bayashi) interspersed with call-and-response solo builds.',
    stageFormation:
      'Semi-circle of angled Nagado drums framing a raised center Odaiko; drummers rotate stations mid-piece.',
    rehearsalTips: [
      'Drill basic "Don-Ko" alternating strokes with full arm extension from the core.',
      'Tape drum stand positions clearly on stage to allow smooth station swaps.',
      'Rehearse vocal Kakegoe calls together so tempo stays locked across pauses.',
    ],
    estimatedPrepWeeks: 5,
    idealGroupSize: '4-10 performers',
    accentColor: '#991B1B',
    featured: false,
  },
  {
    title: 'Sevillanas',
    slug: 'sevillanas',
    region: 'Europe',
    originPlace: 'Andalusia, Spain',
    category: 'Folk Dance',
    difficulty: 'Intermediate',
    summary:
      'Four-copla social and stage folk dance marked by expressive wrist circles, crisp zapateado steps, and paired passing turns.',
    originHistory:
      'Evolving from Castilian Seguidillas in 19th-century Seville, Sevillanas became the quintessential Andalusian fairground folk dance performed at spring ferias and cultural showcases.',
    culturalSignificance:
      'Bridges everyday social celebration with refined Flamenco posture, palmas clapping, and musical phrasing.',
    instruments: ['Flamenco Guitar', 'Castanets (Palillos)', 'Cajon', 'Palmas (Handclaps)'],
    costumesAndProps: [
      'Ruffled Traje de Flamenca dress or tailored high-waist trousers',
      'Fringed Mantoncillo shawl & flower hairpiece',
      'Heeled character shoes and wooden castanets',
    ],
    rhythmAndTempo:
      'Lively 3/4 waltz-compas grouped in 6-beat phrases across four distinct musical verses (Coplas).',
    stageFormation:
      'Facing pairs in mirrored columns or a crescent line, executing cross-overs (Pasadas) on each Copla finale.',
    rehearsalTips: [
      'Master the basic Paso de Sevillanas footwork before adding Floreo finger rotations.',
      'Learn the vocal cadence of each Copla so the dramatic final pose ("Bien Parao") lands on the guitar cut.',
      'Maintain lifted chest posture and eye connection with your partner during cross-overs.',
    ],
    estimatedPrepWeeks: 4,
    idealGroupSize: '4-12 performers',
    accentColor: '#7C2D12',
    featured: false,
  },
  {
    title: 'Baul Folk Balladry',
    slug: 'baul-folk-balladry',
    region: 'South Asia',
    originPlace: 'Bengal, India & Bangladesh',
    category: 'Folk Music',
    difficulty: 'Beginner',
    summary:
      'Soulful wandering minstrel music combining poetic philosophy, rhythmic Ektara drone, and graceful swaying movement.',
    originHistory:
      'Practiced for centuries by mystic folk bards across rural Bengal, Baul music blends Sufi, Vaishnava, and Sahajiya humanist poetry into accessible melodies performed at village akharas.',
    culturalSignificance:
      'Preserves inclusive humanist oral literature and handmade gourd-resonator folk instruments.',
    instruments: ['Ektara', 'Dotara', 'Duggi (Waist Drum)', 'Khamak', 'Nupur Anklets'],
    costumesAndProps: [
      'Saffron or ochre flowing Alkhalla robe',
      'Patchwork shoulder bag (Jhola)',
      'Handcrafted bamboo-gourd Ektara & waist Duggi',
    ],
    rhythmAndTempo:
      'Lilting 6/8 Dadra and 8-beat Kaharwa grooves driven by Ektara plucking and ankle bells.',
    stageFormation:
      'Intimate acoustic semicircle or seated floor cluster with warm amber wash lighting.',
    rehearsalTips: [
      'Balance vocal projection with Ektara plucking volume before adding Duggi accompaniment.',
      'Translate key poetic couplets into a short spoken intro for unfamiliar audiences.',
      'Practice steady breath control while executing slow turning sways.',
    ],
    estimatedPrepWeeks: 3,
    idealGroupSize: '1-6 performers',
    accentColor: '#B45309',
    featured: false,
  },
];

export const stageGuidesSeed = [
  {
    title: 'Acoustic Miking for Folk Percussion & Vocals',
    category: 'Stagecraft',
    readTimeMinutes: 5,
    summary:
      'Practical placement guide for balancing resonant hand drums (Dhol, Chande, Duggi) against unamplified folk singers and reed instruments.',
    keyTakeaways: [
      'Keep bass-heavy drums slightly off-axis from vocal condenser mics to prevent mud.',
      'Use low-cut filters on flute and string mics during outdoor courtyard shows.',
      'Mark instrument floor mats before soundcheck so players never drift out of mic zones.',
    ],
    content:
      'Folk ensembles combine wide dynamic swings — from delicate flute intros to full-throttle percussion breaks. Position acoustic percussion 1.5 to 2 meters upstage of vocalists, angle directional mics toward the rim rather than the center drumhead for clarity, and always run a 60-second loud-section level check during rehearsal.',
  },
  {
    title: 'Managing Flared Skirts, Headgear & Handheld Props',
    category: 'Costume & Props',
    readTimeMinutes: 4,
    summary:
      'Safety and readiness checklist for traditional textiles, heavy crowns, bells, and sticks in group choreography.',
    keyTakeaways: [
      'Schedule at least two full-costume rehearsals before show week.',
      'Label every prop pair (Dandiya, Saap, Castanets) and store them in an offstage prop rack.',
      'Check ghungroo ties and hairpin anchors with vigorous jump tests backstage.',
    ],
    content:
      'Traditional attire transforms posture and stage silhouette, but unfamiliar weight or fabric volume can surprise new learners. Hem skirts 2 cm above ankle height for spin-heavy dances, pack a backstage quick-repair kit (safety pins, floral wire, spare shoelaces, rosin), and assign a dedicated prop captain per wing.',
  },
  {
    title: 'Counting Odd & Accelerating Folk Rhythm Cycles',
    category: 'Rhythm & Cueing',
    readTimeMinutes: 6,
    summary:
      'How learner ensembles stay synchronized when folk music speeds up or shifts between 6/8, 7/8, and 4/4.',
    keyTakeaways: [
      'Use spoken mnemonic syllables ("Ta-Ki-Ta", "Dha-Ge-Na-Ti") before adding instruments.',
      'Elect one visual cue leader in the front row for silent tempo transitions.',
      'Record slow (80%) and target-speed (100%) practice tracks for home study.',
    ],
    content:
      'Unlike rigidly quantized pop tracks, folk music breathes with live dancers and drummers. Teach learners to listen to the bass accent (Sam) rather than rushing individual steps, and rehearse transition bars separately so every performer lands cleanly on the tempo shift.',
  },
  {
    title: 'Knee, Ankle & Breath Warm-Up for Folk Dancers',
    category: 'Warm-up & Safety',
    readTimeMinutes: 4,
    summary:
      'A 12-minute pre-rehearsal mobility sequence tailored for deep stances, barefoot turns, and sustained vocal calls.',
    keyTakeaways: [
      'Warm ankle circles and calf stretches protect barefoot performers on hard stages.',
      'Include gentle thoracic twists before shoulder-bounce or veil movements.',
      'Hydrate and hum softly for 3 minutes before any shouted folk Boliyan or Kiai.',
    ],
    content:
      'Folk forms frequently demand grounded knee bends (Mandi or half-squat stances) and energetic jumps. Begin every rehearsal with 4 minutes of joint mobility, 4 minutes of footwork articulation at half tempo, and 4 minutes of breath-supported rhythmic clapping.',
  },
  {
    title: 'Essential Folk Performance Glossary for Learners',
    category: 'Glossary',
    readTimeMinutes: 5,
    summary:
      'Clear definitions for common cross-regional folk stage terms including Sam, Boliyan, Ghungroo, Mukhda, and Tere.',
    keyTakeaways: [
      'Sam: The first accented beat of a rhythmic cycle where melody and footwork resolve.',
      'Boliyan: Short rhythmic folk couplets sung to propel group dance energy.',
      'Tere: Handheld decorative entrance curtain used in Yakshagana and regional folk theatre.',
    ],
    content:
      'Understanding shared vocabulary helps learners bridge scattered regional sources. Key terms include: Sam (downbeat anchor), Tala (rhythmic cycle), Mukhda (opening melodic refrain), Ghungroo (brass ankle bells), Akhara (traditional rehearsal courtyard), and Compas (rhythmic groove in Andalusian folk).',
  },
];

export async function ensureSeedData({ force = false } = {}) {
  const existingForms = await FolkForm.countDocuments();
  const existingGuides = await StageGuide.countDocuments();
  const existingPlans = await PerformancePlan.countDocuments();

  if (force) {
    await Promise.all([
      FolkForm.deleteMany({}),
      StageGuide.deleteMany({}),
      PerformancePlan.deleteMany({}),
    ]);
  }

  let forms = await FolkForm.find({});
  if (force || existingForms === 0) {
    forms = await FolkForm.insertMany(folkFormsSeed);
  }

  if (indianFolkLibrarySeed.length > 0) {
    await FolkForm.bulkWrite(
      indianFolkLibrarySeed.map((item) => ({
        updateOne: {
          filter: { slug: item.slug },
          update: { $set: item },
          upsert: true,
        },
      }))
    );
    forms = await FolkForm.find({});
  }

  if (force || existingGuides === 0) {
    await StageGuide.insertMany(stageGuidesSeed);
  }

  const culturalArticles = [
    {
      title: 'Tamil Folk Percussion: From Sangam Parai to Temple Thavil',
      slug: 'tamil-folk-percussion-parai-thavil',
      category: 'Cultural Heritage',
      author: 'Dr. Kavitha Subramanian',
      source: 'Sangeet Natak Akademi Cultural Notes',
      sourceUrl: 'https://sangeetnatak.gov.in/',
      readTimeMinutes: 6,
      summary:
        'Explore how frame drums like the Parai and barrel drums like the Thavil anchor community storytelling, temple processions, and high-energy folk choreography.',
      keyTakeaways: [
        'The Parai is referenced across classical Sangam Tamil poetry as an instrument of public proclamation and celebration.',
        'Thavil and Nadaswaram form the auspicious Mangala Vadyam pair across South Indian temple and folk festivals.',
        'Balancing acoustic projection with rhythmic articulation keeps ensembles crisp outdoors and in auditoriums.',
      ],
      content:
        'Across Tamil Nadu, percussion is not merely accompaniment—it directs formation shifts, announces narrative entrances, and sustains communal stamina. In Parai Attam, drummers act simultaneously as musicians and dancers, weaving stick strokes with synchronized leaps. In Karagattam and Poikkal Kuthirai Attam, the Thavil responds dynamically to the dancer’s balance and tempo changes.',
    },
    {
      title: 'Costume Engineering & Mask Craft in Therukoothu and Theyyam',
      slug: 'costume-engineering-therukoothu-theyyam',
      category: 'Costume & Props',
      author: 'Raghavan Nair',
      source: 'South Indian Heritage Crafts Journal',
      sourceUrl: 'https://www.keralatourism.org/',
      readTimeMinutes: 5,
      summary:
        'Discover the materials, balance mechanics, and natural pigments behind towering Theyyam Mudi crowns and sculpted Therukoothu wooden Kireedams.',
      keyTakeaways: [
        'Lightweight wood, bamboo frames, and cloth keep towering crowns wearable during multi-hour rituals.',
        'Natural mineral pigments such as turmeric, rice paste, and charcoal create expressive high-contrast face art.',
        'Pre-show strap checks and ventilated storage prevent warping between festival seasons.',
      ],
      content:
        'Traditional Indian folk theatre elevates performers into Larger-than-Life mythic archetypes through intricate headgear and face painting. Therukoothu artisans carve lightweight Kireedam crowns and Bhujakeerthi shoulder ornaments decorated with colored mirrors, while Theyyam artists construct tall Mudi structures wrapped in red cloth and coconut fronds.',
    },
  ];

  await StageGuide.bulkWrite(
    culturalArticles.map((article) => ({
      updateOne: {
        filter: { slug: article.slug },
        update: { $set: article },
        upsert: true,
      },
    }))
  );

  const folkVideosSeed = [
    {
      title: 'Karagattam — Temple Festival Pot Balancing Showcase',
      slug: 'karagattam-temple-pot-balancing',
      category: 'Folk Dance',
      region: 'South India',
      folkFormSlug: 'karagattam',
      duration: '08:15',
      thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Karakattam.jpg/640px-Karakattam.jpg',
      videoUrl: 'https://www.youtube.com/results?search_query=Karagattam+Tamil+Nadu+folk+dance+performance',
      sourceLabel: 'YouTube Cultural Performance Search (External Playback)',
      description:
        'Study rhythmic pot-balancing posture, kneeling turns, and Nadaswaram-Thavil accompaniment in Tamil Nadu festival performances.',
    },
    {
      title: 'Oyilattam — Synchronized Graceful Row Formations',
      slug: 'oyilattam-synchronized-formations',
      category: 'Folk Dance',
      region: 'South India',
      folkFormSlug: 'oyilattam',
      duration: '06:40',
      thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Oyilattam.jpg/640px-Oyilattam.jpg',
      videoUrl: 'https://www.youtube.com/results?search_query=Oyilattam+Tamil+folk+dance',
      sourceLabel: 'YouTube Cultural Performance Search (External Playback)',
      description:
        'Observe crossing diagonal lines, ankle-bell articulation, and colored handkerchief cues during Oyilattam ensembles.',
    },
    {
      title: 'Therukoothu — Street Theatre Entry & Crown Stagecraft',
      slug: 'therukoothu-street-theatre-entry',
      category: 'Folk Theatre',
      region: 'South India',
      folkFormSlug: 'therukoothu',
      duration: '11:20',
      thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Therukoothu.jpg/640px-Therukoothu.jpg',
      videoUrl: 'https://www.youtube.com/results?search_query=Therukoothu+Tamil+Nadu+street+theatre',
      sourceLabel: 'YouTube Cultural Performance Search (External Playback)',
      description:
        'Explore half-curtain character reveals, virutham singing, and rapid kirukku spins with ornate wooden Kireedam crowns.',
    },
    {
      title: 'Parai Attam — Frame Drum Cadence & Ensemble Jumps',
      slug: 'parai-attam-frame-drum-cadence',
      category: 'Percussion Ensemble',
      region: 'South India',
      folkFormSlug: 'parai-attam',
      duration: '07:05',
      thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Parai_attam.jpg/640px-Parai_attam.jpg',
      videoUrl: 'https://www.youtube.com/results?search_query=Parai+Attam+folk+drum+dance',
      sourceLabel: 'YouTube Cultural Performance Search (External Playback)',
      description:
        'Break down stick-stroke coordination, V-wedge formations, and collective stamina drills in Parai Attam.',
    },
    {
      title: 'Theyyam — Chenda Melam & Sacred Kavu Procession',
      slug: 'theyyam-chenda-melam-kavu',
      category: 'Ritual & Narrative',
      region: 'South India',
      folkFormSlug: 'theyyam',
      duration: '12:50',
      thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/Theyyam_of_Kerala.jpg/640px-Theyyam_of_Kerala.jpg',
      videoUrl: 'https://www.youtube.com/results?search_query=Theyyam+Kerala+ritual+performance',
      sourceLabel: 'YouTube Cultural Performance Search (External Playback)',
      description:
        'Witness North Malabar Chenda percussion crescendos, Thottam vocal chanting, and towering Mudi headgear choreography.',
    },
    {
      title: 'Mayilattam & Poikkal Kuthirai — Stilt & Costume Mechanics',
      slug: 'mayilattam-poikkal-kuthirai-mechanics',
      category: 'Stagecraft Tutorial',
      region: 'South India',
      folkFormSlug: 'poikkal-kuthirai-attam',
      duration: '09:10',
      thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Poikkal_kuthirai_aattam.jpg/640px-Poikkal_kuthirai_aattam.jpg',
      videoUrl: 'https://www.youtube.com/results?search_query=Poikkal+Kuthirai+Attam+Mayilattam',
      sourceLabel: 'YouTube Cultural Performance Search (External Playback)',
      description:
        'Learn how performers balance on wooden stilts and operate articulated peacock-beak and dummy-horse costumes.',
    },
  ];

  await FolkVideo.bulkWrite(
    folkVideosSeed.map((video) => ({
      updateOne: {
        filter: { slug: video.slug },
        update: { $set: video },
        upsert: true,
      },
    }))
  );

  const galleryImagesSeed = [
    {
      title: 'Karagattam Festival Dancer',
      slug: 'karagattam-festival-dancer',
      category: 'Folk Dance',
      region: 'South India',
      state: 'Tamil Nadu',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Karakattam.jpg/800px-Karakattam.jpg',
      attribution: 'Wikimedia Commons contributors',
      license: 'CC BY-SA',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Karakattam.jpg',
      caption: 'Performer balancing an ornate karagam pot during a Tamil Nadu festival showcase.',
      folkFormSlug: 'karagattam',
    },
    {
      title: 'Oyilattam Line Ensemble',
      slug: 'oyilattam-line-ensemble',
      category: 'Folk Dance',
      region: 'South India',
      state: 'Tamil Nadu',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Oyilattam.jpg/800px-Oyilattam.jpg',
      attribution: 'Wikimedia Commons contributors',
      license: 'CC BY-SA',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Oyilattam.jpg',
      caption: 'Synchronized dancers waving colored handkerchiefs in Oyilattam formation.',
      folkFormSlug: 'oyilattam',
    },
    {
      title: 'Therukoothu Crown & Stage Costume',
      slug: 'therukoothu-crown-costume',
      category: 'Folk Theatre',
      region: 'South India',
      state: 'Tamil Nadu',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Therukoothu.jpg/800px-Therukoothu.jpg',
      attribution: 'Wikimedia Commons contributors',
      license: 'CC BY-SA',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Therukoothu.jpg',
      caption: 'Traditional carved Kireedam headpiece and mineral makeup in Therukoothu theatre.',
      folkFormSlug: 'therukoothu',
    },
    {
      title: 'Parai Attam Drummers',
      slug: 'parai-attam-drummers',
      category: 'Percussion Ensemble',
      region: 'South India',
      state: 'Tamil Nadu',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Parai_attam.jpg/800px-Parai_attam.jpg',
      attribution: 'Wikimedia Commons contributors',
      license: 'CC BY-SA',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Parai_attam.jpg',
      caption: 'High-energy circular frame-drum performance by a Tamil Nadu Parai Attam troupe.',
      folkFormSlug: 'parai-attam',
    },
    {
      title: 'Mayilattam Peacock Regalia',
      slug: 'mayilattam-peacock-regalia',
      category: 'Costume & Craft',
      region: 'South India',
      state: 'Tamil Nadu',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Mayilattam.jpg/800px-Mayilattam.jpg',
      attribution: 'Wikimedia Commons contributors',
      license: 'CC BY-SA',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mayilattam.jpg',
      caption: 'Feathered peacock costume and articulated beak headpiece used in temple festivals.',
      folkFormSlug: 'mayilattam',
    },
    {
      title: 'Poikkal Kuthirai Attam Rider',
      slug: 'poikkal-kuthirai-rider',
      category: 'Folk Theatre',
      region: 'South India',
      state: 'Tamil Nadu',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Poikkal_kuthirai_aattam.jpg/800px-Poikkal_kuthirai_aattam.jpg',
      attribution: 'Wikimedia Commons contributors',
      license: 'CC BY-SA',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Poikkal_kuthirai_aattam.jpg',
      caption: 'Dummy-horse frame and wooden stilt choreography from Thanjavur.',
      folkFormSlug: 'poikkal-kuthirai-attam',
    },
    {
      title: 'Theyyam Sacred Ritual Headgear',
      slug: 'theyyam-ritual-headgear',
      category: 'Ritual & Craft',
      region: 'South India',
      state: 'Kerala',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/Theyyam_of_Kerala.jpg/800px-Theyyam_of_Kerala.jpg',
      attribution: 'Wikimedia Commons contributors',
      license: 'CC BY-SA',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Theyyam_of_Kerala.jpg',
      caption: 'North Malabar Theyyam artist adorned with traditional Mudi crown and mineral face paint.',
      folkFormSlug: 'theyyam',
    },
    {
      title: 'Kummi Community Circle Dance',
      slug: 'kummi-community-circle',
      category: 'Folk Dance',
      region: 'South India',
      state: 'Tamil Nadu',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Kummi_dance.jpg/800px-Kummi_dance.jpg',
      attribution: 'Wikimedia Commons contributors',
      license: 'CC BY-SA',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kummi_dance.jpg',
      caption: 'Rhythmic clapping circle dance performed during South Indian harvest celebrations.',
      folkFormSlug: 'kummi',
    },
  ];

  // Ensure enum matches 'Ritual & Narrative'
  galleryImagesSeed[6].category = 'Ritual & Narrative';

  await GalleryImage.bulkWrite(
    galleryImagesSeed.map((img) => ({
      updateOne: {
        filter: { slug: img.slug },
        update: { $set: img },
        upsert: true,
      },
    }))
  );

  const quizSeed = [
    {
      slug: 'quiz-karagattam-prop',
      question: 'What primary object do performers balance on their heads during Karagattam?',
      options: [
        'A decorated brass or earthen pot (Karagam)',
        'A wooden horse frame',
        'A pair of bamboo sticks',
        'A hand-held cloth curtain',
      ],
      correctIndex: 0,
      explanation:
        'Karagattam takes its name from the Tamil word "karagam" (pot), balanced gracefully in praise of rain goddess Mariamman.',
      category: 'Folk Dance',
      difficulty: 'Beginner',
    },
    {
      slug: 'quiz-theyyam-region',
      question: 'Which region of Kerala is most renowned for the sacred ritual tradition of Theyyam?',
      options: [
        'North Malabar (Kannur and Kasaragod)',
        'Alappuzha backwaters',
        'Munnar high ranges',
        'Thiruvananthapuram coast',
      ],
      correctIndex: 0,
      explanation:
        'Theyyam flourishes across village shrines (kavus) in North Malabar, particularly in Kannur and Kasaragod districts.',
      category: 'Ritual & Narrative',
      difficulty: 'Beginner',
    },
    {
      slug: 'quiz-oyilattam-meaning',
      question: 'What does the Tamil folk dance name "Oyilattam" literally translate to?',
      options: [
        'Dance of grace',
        'Dance of fire',
        'Dance of shadows',
        'Dance of harvest',
      ],
      correctIndex: 0,
      explanation:
        '"Oyil" means grace or beauty in Tamil, reflecting the poised line formations and colored handkerchief movements.',
      category: 'Folk Dance',
      difficulty: 'Beginner',
    },
    {
      slug: 'quiz-parai-instrument',
      question: 'Which instrument gives Parai Attam its name and rhythmic pulse?',
      options: [
        'A flat circular frame drum played with two sticks',
        'A double-reed wind pipe',
        'A single-stringed gourd drone',
        'A pair of brass hand cymbals',
      ],
      correctIndex: 0,
      explanation:
        'The Parai is an ancient Tamil frame drum struck with two sticks (Sundu Kuchi and Adi Kuchi) while performers dance.',
      category: 'Percussion Ensemble',
      difficulty: 'Beginner',
    },
    {
      slug: 'quiz-therukoothu-meaning',
      question: 'How is Therukoothu traditionally staged in northern Tamil Nadu?',
      options: [
        'As an open-air street theatre with singing, crowns, and prose dialogue',
        'Inside silent indoor puppet booths',
        'On wooden stilts around a central earthen lamp',
        'As a solo instrumental recital',
      ],
      correctIndex: 0,
      explanation:
        'Therukoothu literally means "street play", staging epic episodes outdoors with Kireedam crowns and a handheld Thirai curtain.',
      category: 'Folk Theatre',
      difficulty: 'Intermediate',
    },
    {
      slug: 'quiz-poikkal-kuthirai',
      question: 'Which combination of props characterizes Poikkal Kuthirai Attam?',
      options: [
        'A dummy horse frame at the waist and wooden stilts (Kattai)',
        'Peacock tail feathers and hand cymbals',
        'An earthen lamp and Dandiya sticks',
        'A Chenda drum and palm-leaf crown',
      ],
      correctIndex: 0,
      explanation:
        'Performers strap an ornate hollow horse frame at the waist and step rhythmically on wooden stilts.',
      category: 'Folk Theatre',
      difficulty: 'Intermediate',
    },
    {
      slug: 'quiz-kummi-rhythm',
      question: 'In traditional Kummi folk dance, what primarily maintains the rhythmic beat?',
      options: [
        'Synchronized hand clapping by dancers in a circle',
        'Heavy kettledrums (Dhamsa)',
        'Amplified brass horns',
        'Wooden stilt tapping',
      ],
      correctIndex: 0,
      explanation:
        'Kummi is one of South India’s oldest communal dances where participants sing Kummi Pattu and keep tempo through hand claps.',
      category: 'Folk Dance',
      difficulty: 'Beginner',
    },
    {
      slug: 'quiz-mayilattam-deity',
      question: 'In Tamil Nadu temple traditions, Mayilattam celebrates the peacock as the mount of which deity?',
      options: [
        'Lord Murugan',
        'Lord Indra',
        'Goddess Saraswati',
        'Lord Varuna',
      ],
      correctIndex: 0,
      explanation:
        'Mayilattam performers wear feathered peacock regalia and articulated beak headpieces at Murugan temple festivals.',
      category: 'Folk Dance',
      difficulty: 'Intermediate',
    },
  ];

  await QuizQuestion.bulkWrite(
    quizSeed.map((q) => ({
      updateOne: {
        filter: { slug: q.slug },
        update: { $set: q },
        upsert: true,
      },
    }))
  );

  if (force || existingPlans === 0) {
    const garba = forms.find((f) => f.slug === 'garba');
    const bhangra = forms.find((f) => f.slug === 'bhangra');

    await PerformancePlan.insertMany([
      {
        title: 'Autumn Cultural Showcase — Garba Circle',
        folkForm: garba ? garba._id : null,
        folkFormName: 'Garba',
        performerGroup: 'Campus Folk Collective (12 Learners)',
        eventDate: '2026-10-18',
        venue: 'Open-Air Heritage Courtyard',
        stageType: 'Open-Air Courtyard',
        status: 'Rehearsing',
        costumeNotes:
          'Coordinated terracotta & indigo chaniya cholis with LED garbo pots for safe outdoor circulation.',
        musicAndCueNotes:
          '3-minute slow Tran Taali opening building into 2-minute fast Dandiya transition.',
        checklist: [
          {
            title: 'Teach basic 3-clap Garba step to new learners',
            category: 'Choreography',
            completed: true,
          },
          {
            title: 'Test central Garbo lamp stability in courtyard wind',
            category: 'Stage & Lighting',
            completed: true,
          },
          {
            title: 'Finalize Dholak + Harmonium intro audio mix',
            category: 'Music & Audio',
            completed: false,
          },
          {
            title: 'Distribute mirror-work waist sashes & safety pins',
            category: 'Costume & Props',
            completed: false,
          },
        ],
        rehearsals: [
          {
            sessionDate: '2026-10-04',
            focusArea: 'Concentric circle spacing & clap-turn timing',
            durationMinutes: 90,
            notes: 'Inner circle stays 2m from central lamp; outer ring reverses on cue.',
          },
          {
            sessionDate: '2026-10-11',
            focusArea: 'Full run-through with tempo acceleration',
            durationMinutes: 75,
            notes: 'Bring practice skirts and extra water bottles.',
          },
        ],
      },
      {
        title: 'Spring Harvest Fest — Bhangra Medley',
        folkForm: bhangra ? bhangra._id : null,
        folkFormName: 'Bhangra',
        performerGroup: '8-Member Youth Troupe',
        eventDate: '2026-11-08',
        venue: 'Main Auditorium',
        stageType: 'Proscenium',
        status: 'Draft',
        costumeNotes:
          'Saffron & emerald kurtas with matching Turla turbans and 8 wooden Saap props.',
        musicAndCueNotes:
          'Live Dhol intro (20s) followed by recorded Boliyan medley at 124 BPM.',
        checklist: [
          {
            title: 'Inspect all 8 Saap clappers for loose hinges',
            category: 'Costume & Props',
            completed: true,
          },
          {
            title: 'Choreograph diagonal V-formation entry',
            category: 'Choreography',
            completed: false,
          },
          {
            title: 'Confirm auditorium monitor placement with sound tech',
            category: 'Stage & Lighting',
            completed: false,
          },
        ],
        rehearsals: [
          {
            sessionDate: '2026-10-20',
            focusArea: 'Chaal footwork stamina & Saap snap synchronization',
            durationMinutes: 60,
            notes: 'Record front-angle video for posture review.',
          },
        ],
      },
    ]);
  }
}
