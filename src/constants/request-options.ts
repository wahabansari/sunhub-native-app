/** Choice lists of the request forms, matching the website's so the team receives the same answers. */
export const AD_CATEGORIES = [
  'Ad Placement on Sunhub',
  'Email Newsletter Campaigns',
  'Social Media Platform Posts',
  'External Paid Ads Campaigns',
  'Content and Design Services',
  'Agency Offering',
  'General Overview',
];

export const RV_QUESTIONS = {
  year: 'What year is your RV?',
  model: 'What is your RV Model? ',
  type: 'What type of RV do you have?',
  batteries: 'What type of batteries do you have?',
  bank: 'How large is your Battery Bank?',
  amp: 'AMP Hours',
  want: 'What do you want?',
  preWired: 'Is your RV pre-wired for solar? Do you have a panel location preference?',
  expand:
    'Do you want to expand your system or buy all new? (Do you have solar on your RV already?)',
  season: 'What time of year do you use the RV or trailer the most?',
  travel: 'How long do you typically travel for?',
  equipment: 'Any extra equipment you might need?',
  dcLoads: 'DC Loads?',
  acLoads: 'AC Loads?',
} as const;

export const RV_TYPES = [
  'Class A',
  'Class B',
  'Class C',
  'Fifth Wheel / Toy Hawker',
  'Travel Trailer',
  'Pop or Truck Camper',
];
export const RV_BATTERIES = ['Lead Acid', 'AGM', 'Lithium'];
export const RV_BANK_SIZES = ['1', '2', '3', '4', '5', '6', '7+', "I don't know"];
export const RV_WANTS = ['Solar', 'Batteries', 'Solar + Batteries'];
export const RV_PREWIRED = [
  'Roof Port Installed / Roof Installation Prefered',
  'Side Port installed / Portable kit Prefered',
];
export const RV_YES_NO = ['Yes', 'No'];
export const RV_SEASONS = ['Spring', 'Summer', 'Fall', 'Winter', 'Full Time'];
export const RV_TRIPS = ['1-Night', '2-3 Night', '4+ Night'];
export const RV_EQUIPMENT = [
  'DC - DC chargers to the alternator',
  'DC load converter for DC appliances',
];
export const RV_DC_LOADS = [
  '3 Way Fridge',
  'Lights',
  'Water Pump',
  '12-Volt TV',
  'SC Fan',
  'Furnace Fan',
  'Radio',
  'Propane Alarm',
];
export const RV_AC_LOADS = [
  'Blendar',
  'Coffee Maker (4 Cup)',
  'Coffee Maker',
  'Electric Grill',
  'Electric Pressure Cooker',
  'AC Refrigerator',
  'Induction Cooktop',
  'Kettle',
  'Microwave',
  'Sandwich Maker',
  'Slow Cooker',
  'Toaster',
  'Water Cooler',
  'Wine Cooler',
  'Cell Phone Charger',
  'Heater',
  'Desktop Computer',
  'DVD Player',
  'Gaming Console',
  'Laptop',
  'Satellite Dish',
  'Stereo',
  'Tablet',
  'TV (Flat-screen)',
  'Drill Machine',
  'Iron',
  'Hair Dryer',
  'Light String',
  'Table Fan',
  'Pedastal Fan',
  'Vaccum',
];
