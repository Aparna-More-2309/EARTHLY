import { Post } from '../types';
import { IMAGES } from './assets';

export const INITIAL_POSTS: Post[] = [
  {
    id: 'p1',
    userId: 'u2',
    communityId: 'c1',
    category: 'Environment',
    location: 'Shivajinagar, Pune',
    timestamp: '2 hours ago',
    content:
      'Forty-two students, two retired botany professors, and one very determined neighbourhood aunty helped us plant 85 native jamun and tamarind saplings along the campus hillside this morning. Every sapling now has a hand-painted bamboo tag and a watering buddy for the winter.',
    image: IMAGES.treePlantation,
    likedBy: ['u1', 'u3', 'u4', 'u5', 'u6', 'u9'],
    sharesCount: 14,
    isNearby: true,
    comments: [
      {
        id: 'cm1',
        userId: 'u1',
        text: 'Seeing Mrs. Kulkarni show everyone how to pack the soil ring properly was the highlight of my week. Count me in for next Saturday’s watering shift!',
        timestamp: '1 hour ago',
      },
      {
        id: 'cm2',
        userId: 'u5',
        text: 'Love the native species mix. Reach out if you want our mulching checklist from Bengaluru.',
        timestamp: '42 mins ago',
      },
    ],
  },
  {
    id: 'p2',
    userId: 'u5',
    communityId: 'c5',
    category: 'Volunteering',
    location: 'HSR Layout, Bengaluru',
    timestamp: '4 hours ago',
    content:
      'Before vs. after doesn’t even capture how peaceful the eastern walking trail felt by 9 AM today. Six first-time volunteers showed up solo and left trading recipes over filter coffee. We cleared 38 kg of segregated plastic and glass from the reed banks.',
    image: IMAGES.cleanupPark,
    likedBy: ['u1', 'u2', 'u4', 'u7', 'u8'],
    sharesCount: 19,
    isNearby: false,
    comments: [
      {
        id: 'cm3',
        userId: 'u7',
        text: 'The post-cleanup breakfast circle is genuinely the best way to make friends in a new city.',
        timestamp: '3 hours ago',
      },
    ],
  },
  {
    id: 'p3',
    userId: 'u4',
    communityId: 'c2',
    category: 'Education',
    location: 'Kothrud, Pune',
    timestamp: '6 hours ago',
    content:
      'Big milestone for our Sunday Courtyard Library: we just crossed 400 bilingual picture books in circulation! Today twelve kids ran their own storytelling round while volunteers repaired tattered book spines with cloth tape. Next Saturday we are hosting a book donation & read-aloud morning—bring a favourite childhood book.',
    image: IMAGES.bookLiteracy,
    likedBy: ['u1', 'u3', 'u6', 'u8', 'u9'],
    sharesCount: 23,
    isNearby: true,
    comments: [
      {
        id: 'cm4',
        userId: 'u3',
        text: 'Setting aside two boxes of illustrated history books from my studio for Saturday!',
        timestamp: '5 hours ago',
      },
      {
        id: 'cm5',
        userId: 'u6',
        text: 'This courtyard setup looks so warm and inviting. Can I bring my cousin who teaches Marathi literature?',
        timestamp: '3 hours ago',
      },
    ],
  },
  {
    id: 'p4',
    userId: 'u3',
    communityId: 'c3',
    category: 'Art & Culture',
    location: 'Kasba Peth, Pune',
    timestamp: 'Yesterday',
    content:
      'Walked past this sandstone arcade a hundred times in traffic and never noticed the carved lotus brackets until our 6:45 AM heritage walk. Nothing beats exploring old neighbourhoods on foot with sketchbooks, cameras, and curious strangers.',
    image: IMAGES.heritageWalk,
    likedBy: ['u1', 'u2', 'u4', 'u8'],
    sharesCount: 11,
    isNearby: true,
    comments: [
      {
        id: 'cm6',
        userId: 'u8',
        text: 'The morning light on those arches is unreal. Bringing my watercolour travel tin for the next walk.',
        timestamp: '20 hours ago',
      },
    ],
  },
  {
    id: 'p5',
    userId: 'u6',
    communityId: 'c4',
    category: 'Animal Welfare',
    location: 'Baner Hills, Pune',
    timestamp: 'Yesterday',
    content:
      'Meet Biscuit and Pepper—both came into the sanctuary shy two months ago and spent today demanding belly rubs from every single volunteer on the steps. Three adoption enquiries came in just from today’s open morning!',
    image: IMAGES.animalShelter,
    likedBy: ['u1', 'u2', 'u3', 'u5', 'u7', 'u8'],
    sharesCount: 27,
    isNearby: true,
    comments: [
      {
        id: 'cm7',
        userId: 'u1',
        text: 'Biscuit’s ears!! Sharing this with my roommate who has been wanting to foster.',
        timestamp: '18 hours ago',
      },
    ],
  },
  {
    id: 'p6',
    userId: 'u7',
    communityId: 'c6',
    category: 'Sports',
    location: 'Necklace Road, Hyderabad',
    timestamp: '2 days ago',
    content:
      'Ran our first no-drop beginner cycling clinic this morning—nine people learned how to change a flat inner tube in under six minutes and rode their first 15 km loop together. The best part? Four of them decided to cycle-pool to college starting Monday.',
    artworkVariant: 'cycling',
    likedBy: ['u2', 'u4', 'u5', 'u9'],
    sharesCount: 9,
    isNearby: false,
    comments: [
      {
        id: 'cm8',
        userId: 'u9',
        text: 'We desperately need a puncture-repair workshop like this in Ahmedabad too!',
        timestamp: '1 day ago',
      },
    ],
  },
  {
    id: 'p7',
    userId: 'u8',
    communityId: 'c8',
    category: 'Social Welfare',
    location: 'Bandra West, Mumbai',
    timestamp: '2 days ago',
    content:
      'Hosted a screen-free Sunday afternoon on the terrace: twelve neighbours, three kilos of terracotta clay, homemade ginger chai, and zero phones on the table for three hours. Several people exchanged numbers to start a weekly balcony-garden swap.',
    artworkVariant: 'pottery',
    likedBy: ['u1', 'u3', 'u6'],
    sharesCount: 8,
    isNearby: false,
    comments: [],
  },
  {
    id: 'p8',
    userId: 'u9',
    communityId: 'c7',
    category: 'Technology & Innovation',
    location: 'Navrangpura, Ahmedabad',
    timestamp: '3 days ago',
    content:
      'Mapped 64 shaded bus stops, 19 working public drinking-water fountains, and 11 wheelchair ramps around campus with students from three colleges. Publishing the open GeoJSON layer tonight so local civic groups can build on it.',
    artworkVariant: 'civic',
    likedBy: ['u1', 'u4', 'u5', 'u7'],
    sharesCount: 16,
    isNearby: false,
    comments: [
      {
        id: 'cm9',
        userId: 'u4',
        text: 'This is awesome, Dev. Would love to replicate the exact survey template for Kothrud next month.',
        timestamp: '2 days ago',
      },
    ],
  },
  {
    id: 'p9',
    userId: 'u1',
    communityId: 'c1',
    category: 'Environment',
    location: 'Aundh, Pune',
    timestamp: '4 days ago',
    content:
      'Put together our first neighbourhood plant-cutting & seed swap table under the banyan tree at the park. Twenty strangers showed up with tulsi cuttings, aloe pups, and handwritten care notes—and stayed talking for nearly two hours.',
    image: IMAGES.heroGathering,
    likedBy: ['u2', 'u3', 'u4', 'u5', 'u6', 'u8'],
    sharesCount: 15,
    isNearby: true,
    comments: [
      {
        id: 'cm10',
        userId: 'u2',
        text: 'The handwritten care notes were such a thoughtful touch. Let’s make this a monthly ritual!',
        timestamp: '3 days ago',
      },
    ],
  },
];
