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
  brandGradient: string;
  brandIconColor: string;
}

export const BLOCK_META: Record<BlockKind, BlockMeta> = {
  review: {
    icon: Star,
    label: 'Отзыв',
    defaultColor: '#F59E0B',
    brandGradient: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    brandIconColor: '#09090D',
  },
  menu: {
    icon: UtensilsCrossed,
    label: 'Меню / Прайс',
    defaultColor: '#E5B869',
    brandGradient: 'linear-gradient(135deg, rgba(229,184,105,0.24) 0%, rgba(229,184,105,0.08) 100%)',
    brandIconColor: '#FDE68A',
  },
  wifi: {
    icon: Wifi,
    label: 'Wi-Fi',
    defaultColor: '#38BDF8',
    brandGradient: 'linear-gradient(135deg, #0EA5E9 0%, #2563EB 100%)',
    brandIconColor: '#FFFFFF',
  },
  tips: {
    icon: HeartHandshake,
    label: 'Чаевые',
    defaultColor: '#10B981',
    brandGradient: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    brandIconColor: '#FFFFFF',
  },
  booking: {
    icon: CalendarCheck,
    label: 'Онлайн-запись',
    defaultColor: '#818CF8',
    brandGradient: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)',
    brandIconColor: '#FFFFFF',
  },
  instagram: {
    icon: Instagram,
    label: 'Instagram',
    defaultColor: '#EC4899',
    brandGradient: 'linear-gradient(135deg, #F58529 0%, #DD2A7B 55%, #8134AF 100%)',
    brandIconColor: '#FFFFFF',
  },
  telegram: {
    icon: Send,
    label: 'Telegram',
    defaultColor: '#22D3EE',
    brandGradient: 'linear-gradient(135deg, #2AABEE 0%, #1E96C8 100%)',
    brandIconColor: '#FFFFFF',
  },
  whatsapp: {
    icon: MessageCircle,
    label: 'WhatsApp',
    defaultColor: '#22C55E',
    brandGradient: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
    brandIconColor: '#FFFFFF',
  },
  map: {
    icon: MapPin,
    label: 'На карте',
    defaultColor: '#FB923C',
    brandGradient: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
    brandIconColor: '#FFFFFF',
  },
  website: {
    icon: Globe,
    label: 'Сайт',
    defaultColor: '#A78BFA',
    brandGradient: 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)',
    brandIconColor: '#FFFFFF',
  },
};
