export interface VaccineSchedule {
  name: string;
  ageDescription: string;
  date: Date;
  description: string;
  category: 'birth' | 'infant' | 'child';
}

export function generateKEPISchedule(birthDate: Date): VaccineSchedule[] {
  const schedule: VaccineSchedule[] = [];
  
  // Helper function to add days to a date
  const addDays = (date: Date, days: number): Date => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  };

  // Helper function to add weeks to a date
  const addWeeks = (date: Date, weeks: number): Date => {
    return addDays(date, weeks * 7);
  };

  // Helper function to add months to a date
  const addMonths = (date: Date, months: number): Date => {
    const result = new Date(date);
    result.setMonth(result.getMonth() + months);
    return result;
  };

  // Birth vaccines (0-2 weeks)
  schedule.push({
    name: "BCG",
    ageDescription: "At birth",
    date: birthDate,
    description: "Bacillus Calmette-Guérin vaccine protects against tuberculosis. Given as a single dose at birth.",
    category: 'birth'
  });

  schedule.push({
    name: "OPV 0",
    ageDescription: "At birth",
    date: birthDate,
    description: "Oral Polio Vaccine birth dose. Protects against poliomyelitis.",
    category: 'birth'
  });

  schedule.push({
    name: "Hepatitis B",
    ageDescription: "At birth",
    date: birthDate,
    description: "Hepatitis B vaccine protects against hepatitis B virus infection.",
    category: 'birth'
  });

  // 6 weeks vaccines
  const sixWeeks = addWeeks(birthDate, 6);
  schedule.push({
    name: "OPV 1",
    ageDescription: "6 weeks",
    date: sixWeeks,
    description: "First dose of Oral Polio Vaccine in the series.",
    category: 'infant'
  });

  schedule.push({
    name: "Pentavalent 1",
    ageDescription: "6 weeks",
    date: sixWeeks,
    description: "Protects against diphtheria, tetanus, pertussis, hepatitis B, and Haemophilus influenzae type b.",
    category: 'infant'
  });

  schedule.push({
    name: "PCV 1",
    ageDescription: "6 weeks",
    date: sixWeeks,
    description: "Pneumococcal Conjugate Vaccine protects against pneumococcal disease.",
    category: 'infant'
  });

  schedule.push({
    name: "Rotavirus 1",
    ageDescription: "6 weeks",
    date: sixWeeks,
    description: "Protects against rotavirus, a leading cause of severe diarrhea in infants.",
    category: 'infant'
  });

  // 10 weeks vaccines
  const tenWeeks = addWeeks(birthDate, 10);
  schedule.push({
    name: "OPV 2",
    ageDescription: "10 weeks",
    date: tenWeeks,
    description: "Second dose of Oral Polio Vaccine.",
    category: 'infant'
  });

  schedule.push({
    name: "Pentavalent 2",
    ageDescription: "10 weeks",
    date: tenWeeks,
    description: "Second dose of Pentavalent vaccine.",
    category: 'infant'
  });

  schedule.push({
    name: "PCV 2",
    ageDescription: "10 weeks",
    date: tenWeeks,
    description: "Second dose of Pneumococcal Conjugate Vaccine.",
    category: 'infant'
  });

  schedule.push({
    name: "Rotavirus 2",
    ageDescription: "10 weeks",
    date: tenWeeks,
    description: "Second dose of Rotavirus vaccine.",
    category: 'infant'
  });

  // 14 weeks vaccines
  const fourteenWeeks = addWeeks(birthDate, 14);
  schedule.push({
    name: "OPV 3",
    ageDescription: "14 weeks",
    date: fourteenWeeks,
    description: "Third dose of Oral Polio Vaccine.",
    category: 'infant'
  });

  schedule.push({
    name: "Pentavalent 3",
    ageDescription: "14 weeks",
    date: fourteenWeeks,
    description: "Third and final dose of Pentavalent vaccine.",
    category: 'infant'
  });

  schedule.push({
    name: "PCV 3",
    ageDescription: "14 weeks",
    date: fourteenWeeks,
    description: "Third dose of Pneumococcal Conjugate Vaccine.",
    category: 'infant'
  });

  schedule.push({
    name: "IPV",
    ageDescription: "14 weeks",
    date: fourteenWeeks,
    description: "Inactivated Polio Vaccine given by injection.",
    category: 'infant'
  });

  // 6 months vaccines
  const sixMonths = addMonths(birthDate, 6);
  schedule.push({
    name: "Vitamin A 1",
    ageDescription: "6 months",
    date: sixMonths,
    description: "First dose of Vitamin A supplementation for healthy growth and development.",
    category: 'infant'
  });

  // 9 months vaccines
  const nineMonths = addMonths(birthDate, 9);
  schedule.push({
    name: "Measles 1",
    ageDescription: "9 months",
    date: nineMonths,
    description: "First dose of Measles vaccine protects against measles infection.",
    category: 'infant'
  });

  schedule.push({
    name: "Yellow Fever",
    ageDescription: "9 months",
    date: nineMonths,
    description: "Yellow Fever vaccine provides lifelong protection against yellow fever.",
    category: 'infant'
  });

  // 12 months vaccines
  const twelveMonths = addMonths(birthDate, 12);
  schedule.push({
    name: "Vitamin A 2",
    ageDescription: "12 months",
    date: twelveMonths,
    description: "Second dose of Vitamin A supplementation.",
    category: 'child'
  });

  // 15 months vaccines
  const fifteenMonths = addMonths(birthDate, 15);
  schedule.push({
    name: "Measles 2",
    ageDescription: "15 months",
    date: fifteenMonths,
    description: "Second dose of Measles vaccine for complete protection.",
    category: 'child'
  });

  // 18 months vaccines
  const eighteenMonths = addMonths(birthDate, 18);
  schedule.push({
    name: "Vitamin A 3",
    ageDescription: "18 months",
    date: eighteenMonths,
    description: "Third dose of Vitamin A supplementation.",
    category: 'child'
  });

  // Sort by date
  return schedule.sort((a, b) => a.date.getTime() - b.date.getTime());
}

export function getNextVaccination(birthDate: Date, completedVaccinations: string[]): VaccineSchedule | null {
  const schedule = generateKEPISchedule(birthDate);
  const now = new Date();
  
  return schedule.find(vaccine => 
    !completedVaccinations.includes(vaccine.name) && vaccine.date <= now
  ) || null;
}

export function getUpcomingVaccinations(birthDate: Date, completedVaccinations: string[], limit: number = 3): VaccineSchedule[] {
  const schedule = generateKEPISchedule(birthDate);
  const now = new Date();
  
  return schedule
    .filter(vaccine => !completedVaccinations.includes(vaccine.name) && vaccine.date > now)
    .slice(0, limit);
}

export function getOverdueVaccinations(birthDate: Date, completedVaccinations: string[]): VaccineSchedule[] {
  const schedule = generateKEPISchedule(birthDate);
  const now = new Date();
  
  return schedule.filter(vaccine => 
    !completedVaccinations.includes(vaccine.name) && vaccine.date < now
  );
}
