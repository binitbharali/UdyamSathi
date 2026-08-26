import { UserProfile } from '../types';

export interface DemoProfileItem {
  id: string;
  name: string;
  badge: string;
  avatarText: string;
  location: string;
  summary: string;
  profile: UserProfile;
}

export const DEMO_PROFILES: DemoProfileItem[] = [
  {
    id: 'demo-rupali-assam',
    name: 'Rupali Das',
    badge: 'Woman Artisan Entrepreneur',
    avatarText: 'RD',
    location: 'Kamrup Metropolitan (Guwahati), Assam',
    summary: '29-year-old woman artisan running an eri-silk handloom & bamboo craft micro-unit. Seeking working capital and market access to scale.',
    profile: {
      age: 29,
      gender: 'Female',
      state: 'Assam',
      district: 'Kamrup Metropolitan (Guwahati)',
      socialCategory: 'OBC',
      disabilityStatus: false,
      education: 'Higher Secondary (12th)',
      currentStatus: 'Existing entrepreneur',
      businessStage: 'Existing',
      businessSector: 'Handicrafts',
      businessState: 'Assam',
      businessDistrict: 'Kamrup Metropolitan (Guwahati)',
      enterpriseType: 'Micro',
      businessAgeYears: 3,
      annualTurnover: '< ₹5 Lakhs',
      supportNeeds: ['FUNDING', 'MARKET_ACCESS', 'DIGITALISATION', 'LOANS_CREDIT'],
      challenges: ['Lack of capital', 'Finding customers', 'Marketing', 'Market access']
    }
  },
  {
    id: 'demo-kavita-up',
    name: 'Kavita Devi',
    badge: 'SC Micro-Entrepreneur',
    avatarText: 'KD',
    location: 'Varanasi, Uttar Pradesh',
    summary: '34-year-old SC entrepreneur launching an organic spice & food processing unit with local women self-help workers.',
    profile: {
      age: 34,
      gender: 'Female',
      state: 'Uttar Pradesh',
      district: 'Varanasi',
      socialCategory: 'SC',
      disabilityStatus: false,
      education: 'Graduate',
      currentStatus: 'New entrepreneur',
      businessStage: 'Starting',
      businessSector: 'Food processing',
      businessState: 'Uttar Pradesh',
      businessDistrict: 'Varanasi',
      enterpriseType: 'Micro',
      businessAgeYears: 1,
      annualTurnover: '₹5L - ₹25 Lakhs',
      supportNeeds: ['FUNDING', 'LOANS_CREDIT', 'SUBSIDIES', 'EQUIPMENT_INFRASTRUCTURE'],
      challenges: ['Difficulty getting credit', 'Lack of equipment', 'Lack of capital']
    }
  },
  {
    id: 'demo-manoj-jharkhand',
    name: 'Manoj Soren',
    badge: 'ST Traditional Artisan',
    avatarText: 'MS',
    location: 'Ranchi, Jharkhand',
    summary: '26-year-old tribal youth continuing traditional metalcraft and carpentry. Looking for modern toolkits, skill stipend, and initial loans.',
    profile: {
      age: 26,
      gender: 'Male',
      state: 'Jharkhand',
      district: 'Ranchi',
      socialCategory: 'ST',
      disabilityStatus: false,
      education: 'Secondary (10th)',
      currentStatus: 'Aspiring entrepreneur',
      businessStage: 'Planning',
      businessSector: 'Manufacturing',
      businessState: 'Jharkhand',
      businessDistrict: 'Ranchi',
      enterpriseType: 'Informal / unregistered',
      businessAgeYears: 0,
      annualTurnover: '< ₹5 Lakhs',
      supportNeeds: ['TRAINING_SKILLS', 'EQUIPMENT_INFRASTRUCTURE', 'FUNDING', 'LOANS_CREDIT', 'BUSINESS_FORMALISATION'],
      challenges: ['Lack of equipment', 'Lack of skills', 'Lack of capital', 'Business registration']
    }
  },
  {
    id: 'demo-sunil-rajasthan',
    name: 'Sunil Kumar',
    badge: 'Divyangjan (PwD) Entrepreneur',
    avatarText: 'SK',
    location: 'Jaipur, Rajasthan',
    summary: '41-year-old entrepreneur with locomotive disability (60% UDID) expanding a rural tech and customer service CSC kiosk.',
    profile: {
      age: 41,
      gender: 'Male',
      state: 'Rajasthan',
      district: 'Jaipur',
      socialCategory: 'General',
      disabilityStatus: true,
      education: 'Graduate / Diploma',
      currentStatus: 'Expanding entrepreneur',
      businessStage: 'Expanding',
      businessSector: 'Services',
      businessState: 'Rajasthan',
      businessDistrict: 'Jaipur',
      enterpriseType: 'Micro',
      businessAgeYears: 5,
      annualTurnover: '₹5L - ₹25 Lakhs',
      supportNeeds: ['BUSINESS_EXPANSION', 'LOANS_CREDIT', 'EQUIPMENT_INFRASTRUCTURE', 'DIGITALISATION'],
      challenges: ['Expansion', 'Lack of capital', 'Difficulty getting credit']
    }
  }
];
