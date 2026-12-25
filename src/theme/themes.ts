import {
  Leaf,
  Sprout,
  PawPrint,
  Dog,
  Waves,
  Fish,
  Droplets,
  type LucideIcon,
} from 'lucide-react';
import { ColorTheme } from '../types';
import { IMAGES } from '../data/assets';

/**
 * Everything that changes between themes *besides colour* lives here.
 * Colours themselves are CSS variables in src/index.css ([data-theme="…"]).
 */
export interface ThemeConfig {
  id: ColorTheme;
  label: string;
  tagline: string;
  /** Icon shown on the theme button and in the switcher */
  icon: LucideIcon;
  /** Small icon used as separator in marquees, badges, etc. */
  motifIcon: LucideIcon;
  /** Icon on the hero floating stat card */
  statIcon: LucideIcon;
  /** Preview swatches for the switcher (deep, primary, light, accent) */
  swatches: [string, string, string, string];
  /** Kind of animated particles drawn over hero / background */
  particles: 'leaves' | 'paws' | 'bubbles';
  heroImage: string;
  heroImageAlt: string;
  heroCaption: { kicker: string; title: string };
  rotatingWords: string[];
  activities: string[];
  badgeText: string;
}

export const THEMES: Record<ColorTheme, ThemeConfig> = {
  nature: {
    id: 'nature',
    label: 'Nature',
    tagline: 'Greens & fresh leaves',
    icon: Leaf,
    motifIcon: Leaf,
    statIcon: Sprout,
    swatches: ['#183D32', '#347A5A', '#A7D8A9', '#B5E37A'],
    particles: 'leaves',
    heroImage: IMAGES.heroGathering,
    heroImageAlt: 'Community members sharing plants together at a sunlit park',
    heroCaption: { kicker: 'Last Sunday', title: 'Plant Swap · Lalbagh East Lawn' },
    rotatingWords: ['Plant trees', 'Grow gardens', 'Restore parks', 'Walk trails', 'Swap seeds'],
    activities: [
      'Tree Plantation',
      'Nature Walks',
      'Composting Circles',
      'Seed Swaps',
      'Urban Forests',
      'Bird Counts',
      'Kitchen Gardens',
      'Sunrise Cycling',
    ],
    badgeText: 'JOIN • ACT • BELONG • GROW • ',
  },
  animal: {
    id: 'animal',
    label: 'Animal',
    tagline: 'Warm tones & paw prints',
    icon: PawPrint,
    motifIcon: PawPrint,
    statIcon: Dog,
    swatches: ['#4A2C1D', '#B8632A', '#F0C9A0', '#F5C451'],
    particles: 'paws',
    heroImage: IMAGES.animalShelter,
    heroImageAlt: 'Volunteers feeding and playing with rescued dogs at a shelter',
    heroCaption: { kicker: 'Saturday morning', title: 'Indie Shelter Care Day' },
    rotatingWords: ['Feed strays', 'Foster pets', 'Walk dogs', 'Save wildlife', 'Adopt love'],
    activities: [
      'Shelter Mornings',
      'Adoption Drives',
      'Stray Feeding',
      'Pet First-Aid',
      'Wildlife Rescue',
      'Bird Feeders',
      'Vaccination Camps',
      'Foster Circles',
    ],
    badgeText: 'ADOPT • CARE • RESCUE • LOVE • ',
  },
  aqua: {
    id: 'aqua',
    label: 'Aqua',
    tagline: 'Ocean blues & bubbles',
    icon: Waves,
    motifIcon: Droplets,
    statIcon: Fish,
    swatches: ['#0B3C5D', '#1677B3', '#9AD4F2', '#4FD8CB'],
    particles: 'bubbles',
    heroImage: IMAGES.cleanupPark,
    heroImageAlt: 'Volunteers with cleanup bags standing beside a lake',
    heroCaption: { kicker: 'Last Sunday', title: 'Agara Lake Cleanup Crew' },
    rotatingWords: ['Clean lakes', 'Save oceans', 'Protect rivers', 'Conserve water', 'Save wetlands'],
    activities: [
      'Lake Cleanups',
      'Beach Drives',
      'River Walks',
      'Wetland Bird Counts',
      'Rainwater Harvesting',
      'Plastic-Free Swims',
      'Mangrove Planting',
      'Water Audits',
    ],
    badgeText: 'DIVE • CLEAN • PROTECT • FLOW • ',
  },
};

export const THEME_ORDER: ColorTheme[] = ['nature', 'animal', 'aqua'];
