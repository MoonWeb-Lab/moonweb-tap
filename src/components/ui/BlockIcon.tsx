import {
  CalendarCheck,
  Globe,
  HeartHandshake,
  Instagram,
  MapPin,
  MessageCircle,
  Send,
  Star,
  UtensilsCrossed,
  Wifi,
  type LucideIcon,
} from 'lucide-react';
import { BlockKind } from '../../types/card';

export interface BlockMeta {
  icon: LucideIcon;
  label: string;
  defaultColor: string;
}

export const BLOCK_META: Record<BlockKind, BlockMeta> = {
  review: { icon: Star, label: 'Отзыв', defaultColor: '#F59E0B' },
  menu: { icon: UtensilsCrossed, label: 'Меню / Прайс', defaultColor: '#E5B869' },
  wifi: { icon: Wifi, label: 'Wi-Fi', defaultColor: '#38BDF8' },
  tips: { icon: HeartHandshake, label: 'Чаевые', defaultColor: '#10B981' },
  booking: { icon: CalendarCheck, label: 'Онлайн-запись', defaultColor: '#818CF8' },
  instagram: { icon: Instagram, label: 'Instagram', defaultColor: '#EC4899' },
  telegram: { icon: Send, label: 'Telegram', defaultColor: '#22D3EE' },
  whatsapp: { icon: MessageCircle, label: 'WhatsApp', defaultColor: '#22C55E' },
  map: { icon: MapPin, label: 'На карте', defaultColor: '#FB923C' },
  website: { icon: Globe, label: 'Сайт', defaultColor: '#A78BFA' },
};
