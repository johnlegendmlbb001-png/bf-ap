/**
 * Site, Support & Social Links Configuration
 * Single source of truth for all support channels, contacts, and branding URLs
 */

export const SUPPORT_CONFIG = {
  // Primary Support Contacts
  phone: "9178521537",
  formattedPhone: "+91 9178521537",
  telLink: "tel:+919178521537",
  email: "crew.bluebuffofficial@gmail.com",
  adminEmail: "tusharkantanayak713@gmail.com",

  // WhatsApp
  whatsappNumber: "9178521537",
  whatsappBaseUrl: "https://wa.me/919178521537",
  whatsappChannelUrl: "https://whatsapp.com/channel/0029Vb87jgR17En1n5PKy129",
  whatsappCommunityUrl: "https://whatsapp.com/channel/0029VbCdit23gvWQuqozDE0w",

  // Helper to generate custom WhatsApp message URLs
  getWhatsAppUrl: (message?: string) =>
    message
      ? `https://wa.me/919178521537?text=${encodeURIComponent(message)}`
      : "https://wa.me/919178521537",
} as const;

export const SOCIAL_LINKS = {
  instagram: "https://www.instagram.com/bluebuff.in",
  twitter: "https://x.com/tk_dev_",
  linkedin: "https://www.linkedin.com/company/bluebuffesports",
  whatsapp: SUPPORT_CONFIG.whatsappBaseUrl,
  whatsappChannel: SUPPORT_CONFIG.whatsappChannelUrl,
  whatsappCommunity: SUPPORT_CONFIG.whatsappCommunityUrl,
} as const;

export const SITE_CONFIG = {
  name: "BlueBuff",
  title: "BlueBuff | India's Trusted Gaming Topup & API Partner",
  domain: "https://bluebuff.in",
  apiDomain: "https://api.bluebuff.in",
  support: SUPPORT_CONFIG,
  social: SOCIAL_LINKS,
} as const;

// Individual named exports for quick direct import anywhere
export const {
  phone: SUPPORT_PHONE,
  formattedPhone: SUPPORT_PHONE_FORMATTED,
  telLink: SUPPORT_TEL_LINK,
  email: SUPPORT_EMAIL,
  whatsappBaseUrl: WHATSAPP_LINK,
  whatsappChannelUrl: WHATSAPP_CHANNEL_URL,
  whatsappCommunityUrl: WHATSAPP_COMMUNITY_URL,
  getWhatsAppUrl,
} = SUPPORT_CONFIG;

export default SITE_CONFIG;
