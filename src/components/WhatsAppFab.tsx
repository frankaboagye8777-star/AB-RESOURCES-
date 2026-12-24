import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../lib/constants';
import { EASE_ARCHITECTURAL } from './MotionPrimitives';

interface WhatsAppFabProps {
  whatsappNumber: string;
}

export function WhatsAppFab({ whatsappNumber }: WhatsAppFabProps) {
  const url = buildWhatsAppUrl(whatsappNumber, DEFAULT_WHATSAPP_MESSAGE);

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with AB RESOURCES on WhatsApp"
      initial={{ opacity: 0, scale: 0.85, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.5, ease: EASE_ARCHITECTURAL }}
      whileHover={{ y: -3, scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm h-12 px-4 sm:px-5 shadow-lg rounded-full"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp Us</span>
    </motion.a>
  );
}
