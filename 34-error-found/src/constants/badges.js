import { User, BookOpen, Star, Medal, Crown } from 'lucide-react';

export const BADGES = [
  { id: 'rookie', name: { en: "Wanderer", ar: "رحالة" }, minXp: 0, icon: User },
  { id: 'scholar', name: { en: "Scholar", ar: "عالم" }, minXp: 200, icon: BookOpen },
  { id: 'merchant', name: { en: "Merchant", ar: "تاجر" }, minXp: 500, icon: Star },
  { id: 'vizier', name: { en: "Vizier", ar: "وزير" }, minXp: 1000, icon: Medal },
  { id: 'sultan', name: { en: "Sultan", ar: "سلطان" }, minXp: 2000, icon: Crown },
];
