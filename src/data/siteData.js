/**
 * ============================================================================
 * CENTRALIZED SITE DATA — KAMRUN NAHAR (SME · SSPL)
 * ============================================================================
 * এই একটি ফাইলেই ওয়েবসাইটের সমস্ত টেক্সট, ফ্ল্যাটের তথ্য, ছবি স্লট,
 * WhatsApp নম্বর, Messenger লিংক, বায়ো, কাস্টমাইজেশন এবং সেকশন কনটেন্ট রাখা হয়েছে।
 * Admin Panel (/admin) থেকে করা পরিবর্তনসমূহ localStorage-এ সংরক্ষিত হয়ে
 * এই ডিফল্ট ডাটাকে ওভাররাইড করে।
 * ============================================================================
 */

export function buildWhatsAppUrl(number, message) {
  const cleanNumber = String(number || "").replace(/\D/g, "");
  const encodedText = encodeURIComponent(message || "");
  return `https://wa.me/${cleanNumber}?text=${encodedText}`;
}

const siteData = {
  // --------------------------------------------------------------------------
  // 1. CONTACT CONFIGURATION (WhatsApp & Facebook Messenger + Optional Extra Links)
  // --------------------------------------------------------------------------
  contactConfig: {
    whatsappNumber: "8801726850915",
    defaultWhatsAppMessage:
      "আসসালামু আলাইকুম কামরুন নাহার, আমি SSPL-এর ৭৫০ স্কয়ার ফিট স্টুডিও অ্যাপার্টমেন্ট সম্পর্কে বিস্তারিত জানতে আগ্রহী।",
    messengerUrl: "https://www.facebook.com/share/1JSvzEwF1Q/",
    /** @type {{ id: string; label: string; url: string; }[]} */
    extraSocialLinks: [],
    whatsappButtonLabel: "WhatsApp-এ কথা বলুন",
    messengerButtonLabel: "Messenger-এ মেসেজ দিন",
    floatingWhatsAppAria: "WhatsApp-এ যোগাযোগ করুন",
    floatingMessengerAria: "Facebook Messenger-এ যোগাযোগ করুন",
  },

  // --------------------------------------------------------------------------
  // 2. TOP NAVIGATION BAR
  // --------------------------------------------------------------------------
  navigation: {
    brandName: "Kamrun Nahar",
    brandAria: "Kamrun Nahar — Sales & Marketing Executive (SME) · SSPL",
    menuOpenLabel: "মেনু খুলুন",
    menuCloseLabel: "মেনু বন্ধ করুন",
    links: [
      { id: "studio-apartment", label: "৭৫০ স্কয়ার ফিট অ্যাপার্টমেন্ট" },
      { id: "how-it-works", label: "কীভাবে কাজ করে" },
      { id: "about", label: "পরিচিতি" },
      { id: "contact", label: "যোগাযোগ" },
    ],
    primaryCtaLabel: "LET'S TALK",
    tempAdminLabel: "Admin", // TEMP: remove before going live
  },

  // --------------------------------------------------------------------------
  // 3. HERO SECTION (Pure Typographic Dark Persona Layout — No Photos)
  // --------------------------------------------------------------------------
  hero: {
    eyebrow: "HELLO, MY NAME IS",
    name: "Kamrun Nahar",
    role: "SALES & MARKETING EXECUTIVE (SME) · SSPL",
    headline: "ভাড়ার টাকায় নিজের ফ্ল্যাটের স্বপ্ন",
    subline: "আপনার নিজের ঠিকানার পথে আমি আছি আপনার পাশে।",
    featureSummaryLine:
      "আয়তন ৭৫০ স্কয়ার ফিট · বেডরুম ২টি · বাথরুম ২টি · কিচেন ১টি · ড্রয়িং এরিয়া · ডাইনিং এরিয়া · ব্যালকনি ১টি",
    primaryCta: "স্টুডিও অ্যাপার্টমেন্ট দেখুন",
    secondaryCta: "Booking Inquiry",
  },

  // --------------------------------------------------------------------------
  // 4. REAL FACTS STATS BAR (Animated Counters — Real Facts Only)
  // --------------------------------------------------------------------------
  statsBar: [
    {
      value: 750,
      prefix: "",
      suffix: " sq ft",
      label: "আয়তন ৭৫০ স্কয়ার ফিট",
    },
    {
      value: 2,
      prefix: "",
      suffix: " Bedrooms",
      label: "বেডরুম ২টি (১টি মাস্টার, ১টি চাইল্ড)",
    },
    {
      value: 2,
      prefix: "",
      suffix: " Bathrooms",
      label: "বাথরুম ২টি",
    },
    {
      value: 1,
      prefix: "",
      suffix: " Kitchen",
      label: "কিচেন ১টি · ড্রয়িং ও ডাইনিং এরিয়া",
    },
    {
      value: 1,
      prefix: "",
      suffix: " Balcony",
      label: "ব্যালকনি ১টি",
    },
  ],

  // --------------------------------------------------------------------------
  // 5. SECTION 01 — 750 SQ FT STUDIO APARTMENT (Supports multiple apartments, starts with 1)
  // --------------------------------------------------------------------------
  flatSection: {
    sectionId: "studio-apartment",
    number: "01.",
    ghostTitle: "STUDIO APARTMENT",
    heading: "৭৫০ স্কয়ার ফিট স্টুডিও অ্যাপার্টমেন্ট",
    englishSubtitle: "750 sq ft Studio Apartment",
    subtitle:
      "পরিবারের স্বাচ্ছন্দ্য ও আধুনিক জীবনযাত্রার উপযোগী ৭৫০ স্কয়ার ফিট স্টুডিও অ্যাপার্টমেন্ট।",
    imagePlaceholderText: "ছবি শীঘ্রই যুক্ত হবে",
    prevPhotoLabel: "আগের ছবি",
    nextPhotoLabel: "পরের ছবি",
    apartments: [
      {
        id: "studio-apartment-750",
        name: "৭৫০ স্কয়ার ফিট স্টুডিও অ্যাপার্টমেন্ট",
        englishName: "750 sq ft Studio Apartment",
        size: "৭৫০ স্কয়ার ফিট (750 sq ft)",
        tag: "Shopno Shohor Properties Limited (SSPL)",
        bedrooms: "বেডরুম ২টি (১টি মাস্টার, ১টি চাইল্ড)",
        bathrooms: "বাথরুম ২টি",
        kitchen: "কিচেন ১টি",
        drawingArea: "ড্রয়িং এরিয়া",
        diningArea: "ডাইনিং এরিয়া",
        balcony: "ব্যালকনি ১টি",
        summary:
          "আয়তন ৭৫০ স্কয়ার ফিট · বেডরুম ২টি · বাথরুম ২টি · কিচেন ১টি · ড্রয়িং এরিয়া · ডাইনিং এরিয়া · ব্যালকনি ১টি — প্রতিটি পরিবারের স্বাচ্ছন্দ্যের জন্য সুপরিকল্পিত বিন্যাস।",
        images: ["", ""],
        features: [
          "আয়তন ৭৫০ স্কয়ার ফিট",
          "বেডরুম ২টি (১টি মাস্টার, ১টি চাইল্ড)",
          "বাথরুম ২টি",
          "কিচেন ১টি",
          "ড্রয়িং এরিয়া",
          "ডাইনিং এরিয়া",
          "ব্যালকনি ১টি",
        ],
        ctaLabel: "Booking Inquiry",
      },
    ],
  },

  // --------------------------------------------------------------------------
  // 6. SECTION 02 — HOW IT WORKS ("কীভাবে কাজ করে" — ৫টি সহজ ধাপে)
  // --------------------------------------------------------------------------
  howItWorks: {
    sectionId: "how-it-works",
    number: "02.",
    ghostTitle: "PROCESS",
    eyebrow: "কীভাবে কাজ করে",
    heading: "৫টি সহজ ধাপে",
    subtitle:
      "ফ্ল্যাট পছন্দ করা থেকে শুরু করে বুকিং পর্যন্ত পুরো প্রক্রিয়াটি সহজ ও সরাসরি।",
    steps: [
      {
        stepNumber: "01",
        title: "ফ্ল্যাট পছন্দ",
        description:
          "৭৫০ স্কয়ার ফিট স্টুডিও অ্যাপার্টমেন্টের আয়তন ও রুমের বিন্যাস দেখে নিন।",
        highlighted: false,
      },
      {
        stepNumber: "02",
        title: "Inquiry পাঠান",
        description:
          "আপনার নাম, মোবাইল নম্বর ও ঠিকানা দিয়ে Inquiry ফর্মটি পূরণ করে পাঠান।",
        highlighted: false,
      },
      {
        stepNumber: "03",
        title: "WhatsApp-এ কথা",
        description:
          "সরাসরি WhatsApp-এ অ্যাপার্টমেন্ট সংক্রান্ত যেকোনো তথ্য ও প্রশ্ন নিয়ে কথা বলুন।",
        highlighted: false,
      },
      {
        stepNumber: "04",
        title: "প্রজেক্ট/সাইট ভিজিট",
        description:
          "সময় নির্ধারণ করে সরাসরি প্রজেক্ট ও সাইটের পরিবেশ সরেজমিনে দেখে আসুন।",
        highlighted: false,
      },
      {
        stepNumber: "05",
        title: "বুকিং",
        description:
          "সবকিছু দেখে ও বুঝে সন্তুষ্ট হলে নির্ধারিত নিয়মে আপনার ফ্ল্যাট বুকিং সম্পন্ন করুন।",
        highlighted: true,
      },
    ],
  },

  // --------------------------------------------------------------------------
  // 7. SECTION 03 — ABOUT KAMRUN NAHAR + ABOUT SSPL
  // --------------------------------------------------------------------------
  aboutSection: {
    sectionId: "about",
    number: "03.",
    ghostTitle: "ABOUT",
    heading: "পরিচিতি ও SSPL",
    kamrun: {
      avatarInitials: "KN",
      avatarImage: "",
      showAvatar: true,
      name: "Kamrun Nahar",
      role: "Sales & Marketing Executive (SME) · Shopno Shohor Properties Limited (SSPL)",
      shortBio:
        "আমি কামরুন নাহার, Shopno Shohor Properties Limited (SSPL)-এর একজন Sales & Marketing Executive (SME)। আমাদের লক্ষ্য হলো বাংলাদেশের নিম্ন ও নিম্ন-মধ্যবিত্ত পরিবারগুলোর জন্য নিজের একটি স্থায়ী ফ্ল্যাটের স্বপ্ন বাস্তবে রূপ দেওয়া।",
      longBio:
        "৭৫০ স্কয়ার ফিট স্টুডিও অ্যাপার্টমেন্ট (750 sq ft Studio Apartment) সম্পর্কে সঠিক তথ্য জানানো, সাইট ভিজিটের ব্যবস্থা করা এবং বুকিং প্রক্রিয়া সহজভাবে সম্পন্ন করতে আমি সরাসরি আপনার সাথে কাজ করি।",
    },
    sspl: {
      title: "Shopno Shohor Properties Limited (SSPL)",
      subtitle: "টেকসই, আধুনিক ও কমিউনিটি-কেন্দ্রিক আবাসন",
      description:
        "Shopno Shohor Properties Limited (SSPL) বাংলাদেশের নিম্ন ও নিম্ন-মধ্যবিত্ত পরিবারের জন্য টেকসই, আধুনিক ও কমিউনিটি-কেন্দ্রিক আবাসন গড়ে তুলতে কাজ করছে। ৭৫০ স্কয়ার ফিট স্টুডিও অ্যাপার্টমেন্টের পাশাপাশি প্রতিটি কমিউনিটিতে নাগরিক জীবনের প্রয়োজনীয় সুবিধাগুলো গুরুত্বের সাথে যুক্ত করা হয়।",
      communityFeatures: [
        {
          code: "01",
          title: "৭৫০ স্কয়ার ফিট স্টুডিও অ্যাপার্টমেন্ট",
          detail:
            "বেডরুম ২টি, বাথরুম ২টি, কিচেন ১টি, ড্রয়িং এরিয়া, ডাইনিং এরিয়া ও ব্যালকনি ১টি সমৃদ্ধ আবাসন।",
        },
        {
          code: "02",
          title: "পরিকল্পিত স্কুল ও মসজিদ",
          detail: "কমিউনিটির ভেতরেই শিক্ষা প্রতিষ্ঠান ও নামাজের জন্য মসজিদ ব্যবস্থা।",
        },
        {
          code: "03",
          title: "কমিউনিটি ক্লিনিক",
          detail: "পরিবারের প্রাথমিক স্বাস্থ্যসেবার জন্য নিকটবর্তী কমিউনিটি ক্লিনিক।",
        },
        {
          code: "04",
          title: "ফায়ার সেফটি ব্যবস্থা",
          detail: "নিরাপদ বসবাসের জন্য পরিকল্পিত অগ্নি-নিরাপত্তা ও জরুরি নির্গমন ব্যবস্থা।",
        },
      ],
    },
  },

  // --------------------------------------------------------------------------
  // 8. SECTION 04 — CONTACT & INQUIRY FORM
  // --------------------------------------------------------------------------
  contactSection: {
    sectionId: "contact",
    number: "04.",
    ghostTitle: "CONTACT",
    heading: "যোগাযোগ ও Inquiry",
    description:
      "৭৫০ স্কয়ার ফিট স্টুডিও অ্যাপার্টমেন্ট সম্পর্কে জানতে নিচের ফর্মটি পূরণ করুন অথবা সরাসরি WhatsApp ও Messenger-এ যোগাযোগ করুন।",
    directHeading: "সরাসরি যোগাযোগ",
  },

  inquiryForm: {
    sectionId: "inquiry",
    heading: "Booking Inquiry ফর্ম",
    subtitle:
      "৭৫০ স্কয়ার ফিট স্টুডিও অ্যাপার্টমেন্ট সম্পর্কে জানতে নিচের ফর্মটি পূরণ করুন।",
    fields: {
      nameLabel: "আপনার নাম",
      namePlaceholder: "আপনার পূর্ণ নাম লিখুন",
      mobileLabel: "মোবাইল নম্বর",
      mobilePlaceholder: "017XXXXXXXX",
      addressLabel: "বর্তমান ঠিকানা",
      addressPlaceholder: "আপনার বর্তমান ঠিকানা লিখুন",
      flatLabel: "নির্বাচিত অ্যাপার্টমেন্ট",
      messageLabel: "বার্তা (ঐচ্ছিক)",
      messagePlaceholder: "আপনার কোনো প্রশ্ন বা সাইট ভিজিটের সময় উল্লেখ করুন...",
    },
    validation: {
      nameRequired: "অনুগ্রহ করে আপনার নাম লিখুন।",
      mobileRequired: "অনুগ্রহ করে মোবাইল নম্বর দিন।",
      mobileInvalid: "সঠিক ১১ ডিজিটের বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।",
      addressRequired: "অনুগ্রহ করে আপনার ঠিকানা লিখুন।",
    },
    submitLabel: "Inquiry পাঠান ও WhatsApp-এ যান",
    resetLabel: "নতুন Inquiry পাঠান",
    successTitle: "আপনার Inquiry প্রস্তুত হয়েছে!",
    successDescription:
      "নিচের বাটনে ক্লিক করে সরাসরি WhatsApp-এ মেসেজটি পাঠিয়ে দিন।",
    openWhatsAppCta: "WhatsApp-এ মেসেজ পাঠান",
    modalCloseLabel: "বন্ধ করুন",
    messageTemplate: ({ name, mobile, address, flatName, message }) =>
      `আসসালামু আলাইকুম কামরুন নাহার,\n\nআমি বুকিং Inquiry পাঠাচ্ছি:\n• নাম: ${name}\n• মোবাইল: ${mobile}\n• ঠিকানা: ${address}\n• নির্বাচিত ফ্ল্যাট: ${flatName}\n${message ? `• বার্তা: ${message}\n` : ""}\nঅনুগ্রহ করে বিস্তারিত জানালে কৃতজ্ঞ থাকব।`,
  },

  // --------------------------------------------------------------------------
  // 9. CUSTOMIZATION & SECTION ORDER
  // --------------------------------------------------------------------------
  customization: {
    accentColor: "#E8591A",
    animationsEnabled: true,
    sectionOrder: ["studio-apartment", "how-it-works", "about", "contact"],
    visibleSections: {
      "studio-apartment": true,
      "how-it-works": true,
      about: true,
      contact: true,
    },
  },

  // --------------------------------------------------------------------------
  // 10. FOOTER & ADMIN PORTAL
  // --------------------------------------------------------------------------
  footer: {
    copyright: "© Kamrun Nahar | SSPL",
    noteText: "",
    adminLinkLabel: "Admin",
  },

  adminPage: {
    loginKicker: "ADMIN PORTAL",
    loginHeading: "Admin Login",
    loginSubtitle: "পোর্টফোলিও কনটেন্ট এবং ইনকোয়ারি পরিচালনা করতে সাইন ইন করুন।",
    usernameLabel: "Username",
    usernamePlaceholder: "Username লিখুন",
    passwordLabel: "Password",
    passwordPlaceholder: "Password লিখুন",
    loginButtonLabel: "Login",
    invalidCredentialsError: "ভুল Username অথবা Password দেওয়া হয়েছে।",
    backHomeLabel: "মূল সাইটে ফিরে যান",
    dashboardTitle: "Admin Dashboard",
    saveSuccessMessage: "সংরক্ষিত হয়েছে",
    viewSiteLabel: "View Website",
    logoutLabel: "Logout",
  },
};

export default siteData;
