import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../lib/constants';

interface WhatsAppFabProps {
  whatsappNumber: string;
}

export function WhatsAppFab({ whatsappNumber }: WhatsAppFabProps) {
  const url = buildWhatsAppUrl(whatsappNumber, DEFAULT_WHATSAPP_MESSAGE);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with AB RESOURCES on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm h-12 px-4 sm:px-5 shadow-lg transition-transform hover:-translate-y-0.5 rounded-full"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp Us</span>
    </a>
  );
}
