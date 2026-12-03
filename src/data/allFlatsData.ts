import { Flat, OccupantMember, DomesticStaff, RegisteredVehicle } from '../types';
import { normalizeFlatNumber, getRegisteredUsers, getActiveSessionUser } from './demoAccounts';

// Detailed data for well-known and featured flats
const PRESET_FLATS_MAP: Record<string, Partial<Flat>> = {
  'A-101': {
    id: 'flat-a-101',
    buildingId: 'bldg-a',
    flatNumber: 'A-101',
    floor: 1,
    unitType: '3BHK',
    carpetAreaSqFt: 1650,
    ownerName: 'Vikram Sharma',
    ownerPhone: '+91 98765 43210',
    ownerEmail: 'vikram.sharma@nexusalpha.in',
    residentName: 'Vikram Sharma',
    residentType: 'OWNER',
    occupantsCount: 4,
    contactNumber: '+91 98765 43210',
    intercomExtension: '1101',
    waterUsageToday: 185,
    powerUsageToday: 12.4,
    outstandingDues: 0,
    maintenanceStatus: 'PAID',
    possessionDate: '2021-04-15',
    smartLockStatus: 'LOCKED',
    emergencyContact: {
      name: 'Dr. Suresh Nair (A-201)',
      phone: '+91 99001 12233',
      relation: 'Family Physician & Neighbour',
    },
    occupants: [
      {
        id: 'occ-a101-1',
        name: 'Vikram Sharma',
        relation: 'PRIMARY',
        age: 42,
        gender: 'M',
        occupation: 'VP Software Architecture',
        phone: '+91 98765 43210',
        email: 'vikram.sharma@techcorp.in',
        bloodGroup: 'O+',
        kycStatus: 'VERIFIED',
        rfidCardNumber: 'RF-A101-01',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        staySince: '2021-04',
      },
      {
        id: 'occ-a101-2',
        name: 'Meera Sharma',
        relation: 'SPOUSE',
        age: 39,
        gender: 'F',
        occupation: 'Lead Product Designer',
        phone: '+91 98765 43211',
        email: 'meera.s@designstudio.io',
        bloodGroup: 'A+',
        kycStatus: 'VERIFIED',
        rfidCardNumber: 'RF-A101-02',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        staySince: '2021-04',
      },
      {
        id: 'occ-a101-3',
        name: 'Aarav Sharma',
        relation: 'CHILD',
        age: 14,
        gender: 'M',
        occupation: 'Student (Grade 9)',
        bloodGroup: 'O+',
        kycStatus: 'VERIFIED',
        rfidCardNumber: 'RF-A101-03',
        staySince: '2021-04',
      },
      {
        id: 'occ-a101-4',
        name: 'Ananya Sharma',
        relation: 'CHILD',
        age: 9,
        gender: 'F',
        occupation: 'Student (Grade 4)',
        bloodGroup: 'A+',
        kycStatus: 'VERIFIED',
        rfidCardNumber: 'RF-A101-04',
        staySince: '2021-04',
      },
    ],
    domesticStaff: [
      {
        id: 'staff-a101-1',
        name: 'Laxmi Bai',
        role: 'MAID',
        phone: '+91 98123 45678',
        passCode: 'NX-ST-8821',
        workingHours: '07:30 AM - 10:30 AM',
        verifiedKyc: true,
      },
      {
        id: 'staff-a101-2',
        name: 'Rameshwar',
        role: 'DRIVER',
        phone: '+91 98234 56789',
        passCode: 'NX-ST-8822',
        workingHours: '08:00 AM - 07:00 PM',
        verifiedKyc: true,
      },
    ],
    vehicles: [
      {
        id: 'veh-a101-1',
        type: 'EV_4W',
        makeModel: 'Tata Nexon EV Max',
        plateNumber: 'MH 12 PQ 4821',
        parkingSlotNumber: 'B1-A01',
        evChargingActive: true,
        fastTagId: 'FT-NX-8821-A',
      },
      {
        id: 'veh-a101-2',
        type: 'BIKE_2W',
        makeModel: 'Ather 450X',
        plateNumber: 'MH 12 BX 9012',
        parkingSlotNumber: 'B1-A01-2W',
        evChargingActive: false,
      },
    ],
    petInfo: {
      count: 1,
      description: 'Golden Retriever (Buddy, 3 yrs)',
      vaccinated: true,
    },
  },

  // Harsh Gosalia (Tower B - Flat B-201)
  'B-201': {
    id: 'flat-b-201',
    buildingId: 'bldg-b',
    flatNumber: 'B-201',
    floor: 2,
    unitType: '3BHK',
    carpetAreaSqFt: 1620,
    ownerName: 'Harsh Gosalia',
    ownerPhone: '+91 98201 45678',
    ownerEmail: 'harsh.gosalia@nexus.community',
    residentName: 'Harsh Gosalia',
    residentType: 'OWNER',
    occupantsCount: 3,
    contactNumber: '+91 98201 45678',
    intercomExtension: '2201',
    waterUsageToday: 170,
    powerUsageToday: 11.2,
    outstandingDues: 0,
    maintenanceStatus: 'PAID',
    possessionDate: '2021-06-10',
    smartLockStatus: 'LOCKED',
    emergencyContact: {
      name: 'Kirit Gosalia (Father)',
      phone: '+91 98200 12345',
      relation: 'Father',
    },
    occupants: [
      {
        id: 'occ-b201-1',
        name: 'Harsh Gosalia',
        relation: 'PRIMARY',
        age: 37,
        gender: 'M',
        occupation: 'Senior Technology Executive & Entrepreneur',
        phone: '+91 98201 45678',
        email: 'harsh.gosalia@nexus.community',
        bloodGroup: 'B+',
        kycStatus: 'VERIFIED',
        rfidCardNumber: 'RF-B201-01',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
        staySince: '2021-06',
      },
      {
        id: 'occ-b201-2',
        name: 'Pooja Gosalia',
        relation: 'SPOUSE',
        age: 35,
        gender: 'F',
        occupation: 'Brand Director & Architect',
        phone: '+91 98201 45679',
        email: 'pooja.gosalia@designhouse.in',
        bloodGroup: 'O+',
        kycStatus: 'VERIFIED',
        rfidCardNumber: 'RF-B201-02',
        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
        staySince: '2021-06',
      },
      {
        id: 'occ-b201-3',
        name: 'Reyansh Gosalia',
        relation: 'CHILD',
        age: 7,
        gender: 'M',
        occupation: 'Student (Grade 2)',
        bloodGroup: 'B+',
        kycStatus: 'VERIFIED',
        rfidCardNumber: 'RF-B201-03',
        staySince: '2021-06',
      },
    ],
    domesticStaff: [
      {
        id: 'staff-b201-1',
        name: 'Kamla Devi',
        role: 'MAID',
        phone: '+91 98223 99881',
        passCode: 'NX-ST-9912',
        workingHours: '08:00 AM - 11:00 AM',
        verifiedKyc: true,
      },
    ],
    vehicles: [
      {
        id: 'veh-b201-1',
        type: 'EV_4W',
        makeModel: 'BMW i4 eDrive40',
        plateNumber: 'MH 12 HG 2021',
        parkingSlotNumber: 'B1-B05',
        evChargingActive: true,
        fastTagId: 'FT-NX-B201-1',
      },
      {
        id: 'veh-b201-2',
        type: 'CAR_4W',
        makeModel: 'Hyundai Tucson AWD',
        plateNumber: 'MH 12 HG 2022',
        parkingSlotNumber: 'B1-B06',
        evChargingActive: false,
      },
    ],
  },

  'A-801': {
    id: 'flat-a-801',
    buildingId: 'bldg-a',
    flatNumber: 'A-801',
    floor: 8,
    unitType: 'PENTHOUSE',
    carpetAreaSqFt: 3400,
    ownerName: 'Harish Singhania',
    ownerPhone: '+91 98200 99999',
    ownerEmail: 'hsinghania@singhaniagroup.com',
    residentName: 'Harish Singhania',
    residentType: 'OWNER',
    occupantsCount: 4,
    contactNumber: '+91 98200 99999',
    intercomExtension: '1801',
    waterUsageToday: 310,
    powerUsageToday: 26.5,
    outstandingDues: 0,
    maintenanceStatus: 'PAID',
    possessionDate: '2021-01-20',
    smartLockStatus: 'LOCKED',
    occupants: [
      {
        id: 'occ-a801-1',
        name: 'Harish Singhania',
        relation: 'PRIMARY',
        age: 58,
        gender: 'M',
        occupation: 'Chairman & Managing Director',
        phone: '+91 98200 99999',
        bloodGroup: 'B+',
        kycStatus: 'VERIFIED',
        rfidCardNumber: 'RF-A801-01',
        staySince: '2021-01',
      },
      {
        id: 'occ-a801-2',
        name: 'Radhika Singhania',
        relation: 'SPOUSE',
        age: 54,
        gender: 'F',
        occupation: 'Trust Trustee & Philanthropist',
        phone: '+91 98200 88888',
        bloodGroup: 'O+',
        kycStatus: 'VERIFIED',
        rfidCardNumber: 'RF-A801-02',
        staySince: '2021-01',
      },
      {
        id: 'occ-a801-3',
        name: 'Rishabh Singhania',
        relation: 'CHILD',
        age: 26,
        gender: 'M',
        occupation: 'Vice President (Operations)',
        phone: '+91 98200 77777',
        bloodGroup: 'B+',
        kycStatus: 'VERIFIED',
        rfidCardNumber: 'RF-A801-03',
        staySince: '2021-01',
      },
      {
        id: 'occ-a801-4',
        name: 'Ananya Singhania',
        relation: 'CHILD',
        age: 24,
        gender: 'F',
        occupation: 'Fashion Entrepreneur',
        bloodGroup: 'O+',
        kycStatus: 'VERIFIED',
        rfidCardNumber: 'RF-A801-04',
        staySince: '2021-01',
      },
    ],
    domesticStaff: [
      {
        id: 'staff-a801-1',
        name: 'Bahadur Singh',
        role: 'CARETAKER',
        phone: '+91 98711 00112',
        passCode: 'NX-ST-8826',
        workingHours: '24x7 Penthouse Estate Manager',
        verifiedKyc: true,
      },
    ],
    vehicles: [
      {
        id: 'veh-a801-1',
        type: 'CAR_4W',
        makeModel: 'Porsche Taycan 4S EV',
        plateNumber: 'MH 12 RS 0001',
        parkingSlotNumber: 'B1-P01',
        evChargingActive: true,
      },
      {
        id: 'veh-a801-2',
        type: 'CAR_4W',
        makeModel: 'Range Rover Autobiography',
        plateNumber: 'MH 12 RS 0002',
        parkingSlotNumber: 'B1-P02',
      },
    ],
  },
};

// Seed Indian Resident First & Last Names for realistic directory generation
const INDIAN_NAMES: { first: string; last: string; gender: 'M' | 'F'; occupation: string; relation: 'PRIMARY' | 'SPOUSE' | 'CHILD' | 'PARENT' }[] = [
  { first: 'Vikram', last: 'Sharma', gender: 'M', occupation: 'VP Software Architecture', relation: 'PRIMARY' },
  { first: 'Rohan', last: 'Mehta', gender: 'M', occupation: 'Investment Analyst', relation: 'PRIMARY' },
  { first: 'Dr. Suresh', last: 'Nair', gender: 'M', occupation: 'Chief Cardiac Surgeon', relation: 'PRIMARY' },
  { first: 'Pooja', last: 'Verma', gender: 'F', occupation: 'Partner - Corporate Law', relation: 'PRIMARY' },
  { first: 'Sameer', last: 'Sen', gender: 'M', occupation: 'Cloud Infrastructure Architect', relation: 'PRIMARY' },
  { first: 'Kavita', last: 'Deshpande', gender: 'F', occupation: 'Director of Human Capital', relation: 'PRIMARY' },
  { first: 'Amitabh', last: 'Banerjee', gender: 'M', occupation: 'Senior Principal Consultant', relation: 'PRIMARY' },
  { first: 'Deepak', last: 'Iyer', gender: 'M', occupation: 'Cybersecurity Architect', relation: 'PRIMARY' },
  { first: 'Harsh', last: 'Gosalia', gender: 'M', occupation: 'Technology Executive & Investor', relation: 'PRIMARY' },
  { first: 'Rajesh', last: 'Kulkarni', gender: 'M', occupation: 'General Manager (Automotive)', relation: 'PRIMARY' },
  { first: 'Sunita', last: 'Saxena', gender: 'F', occupation: 'Chief General Manager (Banking)', relation: 'PRIMARY' },
  { first: 'Manish', last: 'Rawat', gender: 'M', occupation: 'Executive Director (Hospitality)', relation: 'PRIMARY' },
  { first: 'Nikhil', last: 'Chopra', gender: 'M', occupation: 'Fintech Product Lead', relation: 'PRIMARY' },
  { first: 'Priyanka', last: 'Joshi', gender: 'F', occupation: 'Data Science Lead', relation: 'PRIMARY' },
  { first: 'Alok', last: 'Mishra', gender: 'M', occupation: 'Senior Civil Engineer', relation: 'PRIMARY' },
  { first: 'Aditya', last: 'Singhal', gender: 'M', occupation: 'Principal AI Researcher', relation: 'PRIMARY' },
  { first: 'Gaurav', last: 'Kapur', gender: 'M', occupation: 'Digital Media Strategist', relation: 'PRIMARY' },
  { first: 'Ritu', last: 'Bhardwaj', gender: 'F', occupation: 'Chartered Accountant', relation: 'PRIMARY' },
  { first: 'Tarun', last: 'Sethi', gender: 'M', occupation: 'Supply Chain Director', relation: 'PRIMARY' },
  { first: 'Neha', last: 'Agarwal', gender: 'F', occupation: 'Senior UX Director', relation: 'PRIMARY' },
  { first: 'Kunal', last: 'Patel', gender: 'M', occupation: 'Venture Capital Associate', relation: 'PRIMARY' },
  { first: 'Anand', last: 'Shenoy', gender: 'M', occupation: 'Aerospace Systems Engineer', relation: 'PRIMARY' },
  { first: 'Siddharth', last: 'Bose', gender: 'M', occupation: 'Senior Quantitative Analyst', relation: 'PRIMARY' },
  { first: 'Meenakshi', last: 'Sundaram', gender: 'F', occupation: 'Professor of Economics', relation: 'PRIMARY' },
  { first: 'Varun', last: 'Mathur', gender: 'M', occupation: 'Chief Technology Officer', relation: 'PRIMARY' },
  { first: 'Shweta', last: 'Gokhale', gender: 'F', occupation: 'Biotech Research Scientist', relation: 'PRIMARY' },
  { first: 'Abhinav', last: 'Pillai', gender: 'M', occupation: 'Telecommunications Lead', relation: 'PRIMARY' },
  { first: 'Bhavna', last: 'Tripathi', gender: 'F', occupation: 'Creative Director', relation: 'PRIMARY' },
  { first: 'Chirag', last: 'Shah', gender: 'M', occupation: 'Senior Wealth Manager', relation: 'PRIMARY' },
  { first: 'Divya', last: 'Nambiar', gender: 'F', occupation: 'Clinical Psychologist', relation: 'PRIMARY' },
  { first: 'Eshaan', last: 'Reddy', gender: 'M', occupation: 'Hardware Firmware Engineer', relation: 'PRIMARY' },
  { first: 'Farhan', last: 'Qureshi', gender: 'M', occupation: 'Robotics Automation Lead', relation: 'PRIMARY' },
];

const SPOUSE_NAMES = ['Ananya', 'Sneha', 'Meera', 'Ritu', 'Pooja', 'Shikha', 'Radhika', 'Nandini', 'Divya', 'Swati', 'Preeti', 'Kavita', 'Sonia', 'Pallavi', 'Smita'];
const CHILD_NAMES = ['Aarav', 'Reyansh', 'Vivaan', 'Ananya', 'Diya', 'Rhea', 'Karan', 'Armaan', 'Kashvi', 'Ishaan', 'Advait', 'Myra', 'Tara', 'Kabir', 'Shaurya'];

/**
 * Generates all 128 flats across 4 towers:
 * Tower A (Alpha / Diamond): 32 flats (Floors 1-8, Units 01-04)
 * Tower B (Beta / Sapphire): 32 flats (Floors 1-8, Units 01-04)
 * Tower C (Gamma / Emerald): 32 flats (Floors 1-8, Units 01-04)
 * Tower D (Delta / Ruby): 32 flats (Floors 1-8, Units 01-04)
 */
function generateAll128Flats(): Flat[] {
  const towers = [
    { code: 'A', id: 'bldg-a', name: 'Tower A' },
    { code: 'B', id: 'bldg-b', name: 'Tower B' },
  ];

  const flats: Flat[] = [];
  let nameIndex = 0;

  for (const tower of towers) {
    const floor = tower.code === 'A' ? 1 : 2;
    for (let unit = 1; unit <= 2; unit++) {
      const flatNumber = `${tower.code}-${floor}${unit.toString().padStart(2, '0')}`;
      const flatId = tower.code === 'A' 
        ? (unit === 1 ? 'flat_001' : 'flat_002')
        : (unit === 1 ? 'flat_003' : 'flat_004');

      // Check if preset custom configuration exists
        if (PRESET_FLATS_MAP[flatNumber]) {
          const preset = PRESET_FLATS_MAP[flatNumber];
          flats.push({
            id: flatId,
            buildingId: tower.id,
            flatNumber,
            floor,
            unitType: unit % 2 === 0 ? '2BHK' : '3BHK',
            carpetAreaSqFt: unit % 2 === 0 ? 1200 : 1650,
            ownerName: preset.ownerName || 'Resident Owner',
            ownerPhone: preset.ownerPhone || '+91 98000 00000',
            ownerEmail: preset.ownerEmail || `${flatNumber.toLowerCase()}@nexus.community`,
            residentName: preset.residentName || preset.ownerName || 'Resident',
            residentType: preset.residentType || 'OWNER',
            occupantsCount: preset.occupantsCount || 3,
            contactNumber: preset.contactNumber || '+91 98000 00000',
            intercomExtension: `${tower.code.charCodeAt(0) - 64}${floor}${unit.toString().padStart(2, '0')}`,
            waterUsageToday: preset.waterUsageToday || 160,
            powerUsageToday: preset.powerUsageToday || 11.5,
            outstandingDues: preset.outstandingDues ?? 0,
            maintenanceStatus: preset.maintenanceStatus || 'PAID',
            possessionDate: preset.possessionDate || '2021-04-15',
            smartLockStatus: preset.smartLockStatus || 'LOCKED',
            occupants: preset.occupants || [],
            domesticStaff: preset.domesticStaff || [],
            vehicles: preset.vehicles || [],
            emergencyContact: preset.emergencyContact,
            petInfo: preset.petInfo,
          });
          continue;
        }

        // Procedurally generate realistic Indian family & flat data
        const person = INDIAN_NAMES[nameIndex % INDIAN_NAMES.length];
        nameIndex++;

        const isTenant = (floor + unit + tower.code.charCodeAt(0)) % 5 === 0;
        const ownerLastName = isTenant ? 'Kulkarni' : person.last;
        const ownerName = isTenant ? `Dr. Arvind ${ownerLastName}` : `${person.first} ${person.last}`;
        const residentName = `${person.first} ${person.last}`;
        const unitType = unit % 2 === 0 ? '2BHK' : '3BHK';
        const carpetArea = unit % 2 === 0 ? 1180 : 1620;
        const phone = `+91 ${98000 + (floor * 100) + (unit * 10) + tower.code.charCodeAt(0)} ${10000 + nameIndex * 137}`;
        const hasDues = (floor * unit) % 7 === 0;
        const dues = hasDues ? 3500 : 0;
        const intercom = `${tower.code.charCodeAt(0) - 64}${floor}${unit.toString().padStart(2, '0')}`;

        const spouseName = SPOUSE_NAMES[(nameIndex + floor) % SPOUSE_NAMES.length];
        const childName = CHILD_NAMES[(nameIndex + unit) % CHILD_NAMES.length];

        const occupants: OccupantMember[] = [
          {
            id: `occ-${flatId}-1`,
            name: residentName,
            relation: 'PRIMARY',
            age: 32 + (floor * 2),
            gender: person.gender,
            occupation: person.occupation,
            phone,
            email: `${person.first.toLowerCase()}.${person.last.toLowerCase()}@nexus.community`,
            bloodGroup: (['O+', 'A+', 'B+', 'AB+'] as const)[(floor + unit) % 4],
            kycStatus: 'VERIFIED',
            rfidCardNumber: `RF-${flatNumber}-01`,
            staySince: '2021-08',
          },
          {
            id: `occ-${flatId}-2`,
            name: `${spouseName} ${person.last}`,
            relation: 'SPOUSE',
            age: 30 + (floor * 2),
            gender: person.gender === 'M' ? 'F' : 'M',
            occupation: 'Professional Architect / Educator',
            phone: `+91 98112 ${20000 + nameIndex}`,
            email: `${spouseName.toLowerCase()}.${person.last.toLowerCase()}@workmail.in`,
            bloodGroup: 'B+',
            kycStatus: 'VERIFIED',
            rfidCardNumber: `RF-${flatNumber}-02`,
            staySince: '2021-08',
          },
        ];

        if (unitType !== '2BHK' || floor % 2 === 0) {
          occupants.push({
            id: `occ-${flatId}-3`,
            name: `${childName} ${person.last}`,
            relation: 'CHILD',
            age: 8 + (unit * 2),
            gender: unit % 2 === 0 ? 'M' : 'F',
            occupation: `Student (Grade ${unit + 2})`,
            bloodGroup: 'O+',
            kycStatus: 'VERIFIED',
            rfidCardNumber: `RF-${flatNumber}-03`,
            staySince: '2021-08',
          });
        }

        const domesticStaff: DomesticStaff[] = [];
        if ((floor + unit) % 2 === 0) {
          domesticStaff.push({
            id: `staff-${flatId}-1`,
            name: ['Laxmi Devi', 'Sunita', 'Kamla', 'Raju', 'Santosh'][(floor + unit) % 5],
            role: (floor + unit) % 4 === 0 ? 'COOK' : 'MAID',
            phone: `+91 98765 ${40000 + nameIndex}`,
            passCode: `NX-ST-${8000 + (floor * 10) + unit}`,
            workingHours: '07:30 AM - 10:30 AM',
            verifiedKyc: true,
          });
        }

        const vehicles: RegisteredVehicle[] = [
          {
            id: `veh-${flatId}-1`,
            type: floor >= 6 ? 'EV_4W' : 'CAR_4W',
            makeModel: floor >= 6 ? 'Tata Nexon EV / MG ZS EV' : 'Hyundai Creta / Honda City',
            plateNumber: `MH 12 ${tower.code}${floor} ${1000 + unit * 111}`,
            parkingSlotNumber: `B1-${tower.code}${floor.toString().padStart(2, '0')}`,
            evChargingActive: floor >= 6,
            fastTagId: `FT-NX-${flatNumber}-1`,
          },
        ];

        flats.push({
          id: flatId,
          buildingId: tower.id,
          flatNumber,
          floor,
          unitType,
          carpetAreaSqFt: carpetArea,
          ownerName,
          ownerPhone: phone,
          ownerEmail: `${ownerName.toLowerCase().replace(/\s+/g, '.')}@nexus.community`,
          residentName,
          residentType: isTenant ? 'TENANT' : 'OWNER',
          occupantsCount: occupants.length,
          contactNumber: phone,
          intercomExtension: intercom,
          waterUsageToday: 130 + (floor * 8) + (unit * 5),
          powerUsageToday: 8.5 + (floor * 0.6) + (unit * 0.4),
          outstandingDues: dues,
          maintenanceStatus: hasDues ? 'DUE' : 'PAID',
          possessionDate: '2021-05-12',
          smartLockStatus: 'LOCKED',
          occupants,
          domesticStaff,
          vehicles,
        });
      }
    }

  return flats;
}

export const COMPREHENSIVE_FLATS: Flat[] = generateAll128Flats();

/**
 * Synchronizes the base flat directory with all real-time registered users,
 * active logged-in sessions, and newly signed up residents/tenants from localStorage.
 * Ensures that users like Harsh Gosalia or any new sign-in instantly reflect in their flat!
 */
export function syncFlatsWithRegisteredUsers(baseFlats: Flat[]): Flat[] {
  try {
    const registeredUsers = getRegisteredUsers();
    const activeSession = getActiveSessionUser();

    // Combine all registered accounts, giving priority to active session
    const allUsersMap = new Map<string, any>();
    registeredUsers.forEach((u) => {
      if (u.email) allUsersMap.set(u.email.toLowerCase(), u);
    });
    if (activeSession && activeSession.email) {
      allUsersMap.set(activeSession.email.toLowerCase(), activeSession);
    }

    const allUsers = Array.from(allUsersMap.values());

    // Create a mutable copy of flats
    const updatedFlats = baseFlats.map((flat) => {
      const normFlat = normalizeFlatNumber(flat.flatNumber);

      // Find any registered user assigned to this flat
      const matchingUser = allUsers.find(
        (u) =>
          u.role === 'RESIDENT' &&
          u.flatNumber &&
          normalizeFlatNumber(u.flatNumber) === normFlat
      );

      if (!matchingUser) {
        return flat;
      }

      const isTenant =
        (matchingUser.designation && matchingUser.designation.toLowerCase().includes('tenant')) ||
        flat.residentType === 'TENANT';

      const existingOccupants = flat.occupants ? [...flat.occupants] : [];
      const userOccupantIndex = existingOccupants.findIndex(
        (occ) =>
          occ.name.toLowerCase() === matchingUser.name.toLowerCase() ||
          (occ.email && occ.email.toLowerCase() === matchingUser.email.toLowerCase())
      );

      if (userOccupantIndex >= 0) {
        existingOccupants[userOccupantIndex] = {
          ...existingOccupants[userOccupantIndex],
          name: matchingUser.name,
          phone: matchingUser.phone || existingOccupants[userOccupantIndex].phone,
          email: matchingUser.email || existingOccupants[userOccupantIndex].email,
          avatarUrl: matchingUser.avatarUrl || existingOccupants[userOccupantIndex].avatarUrl,
          kycStatus: 'VERIFIED',
          relation: 'PRIMARY',
        };
      } else {
        existingOccupants.unshift({
          id: `occ-${flat.id}-reg-${matchingUser.id || Date.now()}`,
          name: matchingUser.name,
          relation: 'PRIMARY',
          age: 36,
          gender: 'M',
          occupation: matchingUser.designation || 'Registered Member',
          phone: matchingUser.phone || flat.contactNumber,
          email: matchingUser.email,
          bloodGroup: 'B+',
          kycStatus: 'VERIFIED',
          rfidCardNumber: `RF-${flat.flatNumber}-01`,
          avatarUrl:
            matchingUser.avatarUrl ||
            `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(matchingUser.name)}`,
          staySince: '2023-01',
        });
      }

      return {
        ...flat,
        residentName: matchingUser.name,
        contactNumber: matchingUser.phone || flat.contactNumber,
        ownerEmail: matchingUser.email || flat.ownerEmail,
        residentType: (isTenant ? 'TENANT' : 'OWNER') as 'OWNER' | 'TENANT',
        occupants: existingOccupants,
        occupantsCount: existingOccupants.length,
      };
    });

    return updatedFlats;
  } catch (e) {
    console.error('Failed to synchronize flats with registered users:', e);
    return baseFlats;
  }
}
