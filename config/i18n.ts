import type { Language } from "@/types/domain";

export const TRANSLATIONS = {
  en: {
    // Navigation
    nav_properties: "Properties",
    nav_projects: "Projects",
    nav_locations: "Locations",
    nav_sell: "Sell Property",
    nav_loans: "Home Loans",
    nav_guides: "Guides",
    nav_about: "About",
    nav_contact: "Contact",
    nav_compare: "Compare",
    nav_favorites: "Saved",
    nav_login: "Sign In",
    nav_admin: "Admin Portal",

    // Demo Notice
    demo_badge: "Demonstration Mode",
    demo_banner:
      "Showing illustrative sample listings stored locally for demonstration. Enquiries and site visit requests are saved to the local demo workspace and are not dispatched externally.",

    // Hero
    hero_eyebrow: "Visakhapatnam & Coastal Andhra",
    hero_bg_word: "BELONG",
    hero_scroll_hint: "Scroll to explore",
    hero_pause_video: "Pause motion",
    hero_play_video: "Play motion",

    // Search
    search_mode_buy: "Buy",
    search_mode_rent: "Rent",
    search_mode_new_project: "New Projects",
    search_mode_plot: "Plots",
    search_nl_placeholder: 'Try: "Show me 3 BHK flats under ₹60 lakh near Gajuwaka"',
    search_nl_button: "Interpret Query",
    search_location: "Location",
    search_all_locations: "All Visakhapatnam Areas",
    search_type: "Property Type",
    search_all_types: "All Property Types",
    search_min_budget: "Min Budget",
    search_max_budget: "Max Budget",
    search_bedrooms: "Bedrooms",
    search_status: "Status",
    search_submit: "Search Properties",
    search_interpreted_label: "Interpreted search filters (adjust below if needed):",

    // Sections
    categories_eyebrow: "Curated Categories",
    categories_heading: "Spaces Tailored to Every Chapter.",
    featured_eyebrow: "Selected Portfolio",
    featured_heading: "Exceptional Spaces. Endless Possibilities.",
    featured_view_all: "View All Properties",
    reveal_eyebrow: "Architectural Walkthrough",
    reveal_heading: "From Coastline to Courtyard.",
    locations_eyebrow: "Across Visakhapatnam",
    locations_heading: "Discover Corridors of Growth.",
    services_eyebrow: "Consultancy Services",
    services_heading: "Guided Support at Every Step.",
    emi_eyebrow: "Financial Planning",
    emi_heading: "Illustrative Home Loan EMI Estimator",
    why_eyebrow: "Our Ethos",
    why_heading: "Real Estate. With Real Understanding.",
    sell_eyebrow: "For Property Owners",
    sell_heading: "Your Property Deserves the Right Buyer.",
    blog_eyebrow: "Knowledge & Guides",
    blog_heading: "Practical Insights for Buyers & Owners.",
    final_cta_heading: "Your Next Chapter Starts Here.",

    // Property Card & Detail
    price_on_request: "Price on Request",
    demo_sample_tag: "Illustrative Sample",
    bedrooms_short: "Beds",
    bathrooms_short: "Baths",
    builtup_short: "Built-up",
    plot_short: "Plot Area",
    facing_label: "Facing",
    save_property: "Save",
    saved_property: "Saved",
    compare_property: "Compare",
    compared_property: "Added",
    view_details: "View Details",
    schedule_visit: "Schedule a Site Visit",
    request_details: "Request Details",
    call_us: "Call Us",
    whatsapp_us: "WhatsApp",
    share_property: "Share",

    // Forms
    submit_enquiry: "Submit Enquiry",
    request_site_visit: "Request Site Visit",
    consent_label:
      "I agree to be contacted by AK Groups & Finance regarding this property request via phone, WhatsApp, or email.",
    no_external_send_note:
      "Note: Site visit requests remain pending until confirmed by our advisory desk.",
  },
  te: {
    // Navigation
    nav_properties: "ఆస్తులు",
    nav_projects: "ప్రాజెక్టులు",
    nav_locations: "ప్రాంతాలు",
    nav_sell: "ఆస్తి అమ్మండి",
    nav_loans: "గృహ రుణాలు",
    nav_guides: "గైడ్‌లు",
    nav_about: "మా గురించి",
    nav_contact: "సంప్రదించండి",
    nav_compare: "పోల్చండి",
    nav_favorites: "సేవ్ చేసినవి",
    nav_login: "సైన్ ఇన్",
    nav_admin: "అడ్మిన్ పోర్టల్",

    // Demo Notice
    demo_badge: "డెమోన్‌స్ట్రేషన్ మోడ్",
    demo_banner:
      "ఇది డెమో కోసం చూపబడుతున్న నమూనా ఆస్తుల జాబితా. మీ విచారణలు మరియు సైట్ విజిట్ అభ్యర్థనలు స్థానిక డెమో డేటాబేస్‌లో మాత్రమే సేవ్ చేయబడతాయి.",

    // Hero
    hero_eyebrow: "విశాఖపట్నం & కోస్తా ఆంధ్ర",
    hero_bg_word: "BELONG",
    hero_scroll_hint: "క్రిందికి స్క్రోల్ చేయండి",
    hero_pause_video: "వీడియో ఆపండి",
    hero_play_video: "వీడియో ప్లే చేయండి",

    // Search
    search_mode_buy: "కొనుగోలు",
    search_mode_rent: "అద్దె",
    search_mode_new_project: "కొత్త ప్రాజెక్టులు",
    search_mode_plot: "ప్లాట్లు",
    search_nl_placeholder: 'ఉదా: "గాజువాక వద్ద ₹60 లక్షల లోపు 3 BHK ఫ్లాట్లు చూపించండి"',
    search_nl_button: "విశ్లేషించండి",
    search_location: "ప్రాంతం",
    search_all_locations: "విశాఖపట్నం అన్ని ప్రాంతాలు",
    search_type: "ఆస్తి రకం",
    search_all_types: "అన్ని ఆస్తి రకాలు",
    search_min_budget: "కనీస బడ్జెట్",
    search_max_budget: "గరిష్ట బడ్జెట్",
    search_bedrooms: "బెడ్‌రూమ్‌లు",
    search_status: "స్థితి",
    search_submit: "ఆస్తులు వెతకండి",
    search_interpreted_label: "గుర్తించిన శోధన ఫిల్టర్‌లు (అవసరమైతే మార్చుకోవచ్చు):",

    // Sections
    categories_eyebrow: "ఆస్తుల విభాగాలు",
    categories_heading: "మీ ప్రతి అవసరానికి తగిన నివాసాలు.",
    featured_eyebrow: "ఎంపిక చేసిన ఆస్తులు",
    featured_heading: "అత్యుత్తమ నివాసాలు. అంతులేని అవకాశాలు.",
    featured_view_all: "అన్ని ఆస్తులు చూడండి",
    reveal_eyebrow: "ఆర్కిటెక్చరల్ వాక్‌త్రూ",
    reveal_heading: "తీరం నుండి మీ లోగిలి వరకు.",
    locations_eyebrow: "విశాఖపట్నం అంతటా",
    locations_heading: "వేగంగా అభివృద్ధి చెందుతున్న ప్రాంతాలు.",
    services_eyebrow: "మా సేవలు",
    services_heading: "ప్రతి దశలో నమ్మకమైన సహాయం.",
    emi_eyebrow: "ఆర్థిక ప్రణాళిక",
    emi_heading: "గృహ రుణ EMI అంచనా కాలిక్యులేటర్",
    why_eyebrow: "మా విలువలు",
    why_heading: "రియల్ ఎస్టేట్ పై పూర్తి అవగాహనతో సేవలు.",
    sell_eyebrow: "ఆస్తి యజమానులకు",
    sell_heading: "మీ ఆస్తికి సరైన కొనుగోలుదారును పొందండి.",
    blog_eyebrow: "సమాచారం & గైడ్‌లు",
    blog_heading: "కొనుగోలుదారులకు మరియు యజమానులకు ఉపయోగపడే సూచనలు.",
    final_cta_heading: "మీ కొత్త అధ్యాయం ఇక్కడి నుండే ప్రారంభమవుతుంది.",

    // Property Card & Detail
    price_on_request: "వివరాల కోసం సంప్రదించండి",
    demo_sample_tag: "నమూనా జాబితా",
    bedrooms_short: "బెడ్‌లు",
    bathrooms_short: "బాత్‌లు",
    builtup_short: "నిర్మాణ విస్తీర్ణం",
    plot_short: "స్థలం విస్తీర్ణం",
    facing_label: "ముఖద్వారం",
    save_property: "సేవ్",
    saved_property: "సేవ్ అయింది",
    compare_property: "పోల్చండి",
    compared_property: "చేర్చబడింది",
    view_details: "పూర్తి వివరాలు",
    schedule_visit: "సైట్ విజిట్ బుక్ చేయండి",
    request_details: "వివరాలు అడగండి",
    call_us: "కాల్ చేయండి",
    whatsapp_us: "వాట్సాప్",
    share_property: "షేర్",

    // Forms
    submit_enquiry: "విచారణ పంపండి",
    request_site_visit: "సైట్ విజిట్ అభ్యర్థించండి",
    consent_label:
      "ఈ ఆస్తి గురించి AK Groups & Finance బృందం ఫోన్, వాట్సాప్ లేదా ఇమెయిల్ ద్వారా సంప్రదించడానికి నేను అంగీకరిస్తున్నాను.",
    no_external_send_note:
      "గమనిక: మా బృందం నిర్ధారించే వరకు సైట్ విజిట్ అభ్యర్థన పెండింగ్‌లో ఉంటుంది.",
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;

export function getTranslation(lang: Language, key: TranslationKey): string {
  return TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key];
}

export const CATEGORY_LABELS_TE: Record<string, string> = {
  Apartments: "అపార్ట్‌మెంట్లు",
  "Independent Houses": "స్వతంత్ర గృహాలు",
  Villas: "విల్లాలు",
  "Open Plots": "ఓపెన్ ప్లాట్లు",
  "Commercial Properties": "వాణిజ్య ఆస్తులు",
  "Residential Projects": "నివాస ప్రాజెక్టులు",
  "Resale Properties": "రీసేల్ ఆస్తులు",
  "Rental Properties": "అద్దె ఆస్తులు",
};

export const FACING_LABELS_TE: Record<string, string> = {
  East: "తూర్పు",
  West: "పడమర",
  North: "ఉత్తరం",
  South: "దక్షిణం",
  "North-East": "ఈశాన్యం",
  "North-West": "వాయువ్యం",
  "South-East": "ఆగ్నేయం",
  "South-West": "నైరుతి",
};
