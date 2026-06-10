import { MessageCircle } from "lucide-react";

export function WhatsAppFab() {
  return (
    <a
      href="https://wa.me/910000000000"
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp support"
      className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-mint text-white shadow-lg flex items-center justify-center hover:brightness-110"
    >
      <MessageCircle className="w-7 h-7" />
    </a>
  );
}
