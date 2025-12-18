
export type ReportType = 'GINECOLOGICO' | 'OBSTETRICO_2DO_TRIMESTRE';

export interface ClinicSettings {
  name: string;
  logoUrl: string;
  doctorName: string;
  specialty: string;
  address: string;
}

export interface Dimensions {
  length: string;
  height: string;
  width: string;
  volume: string;
}

export interface Biometry {
  dbp: string; 
  cc: string;  
  ca: string;  
  lf: string;  
  fhr: string; 
  efw: string; 
}

export interface AnatomyChecklist {
  skull: string;
  brain: string;
  face: string;
  heart: string;
  stomach: string;
  kidneys: string;
  bladder: string;
  spine: string;
  limbs: string;
}

export interface ReportData {
  id: string; 
  reportType: ReportType;
  clinic: ClinicSettings;
  patientName: string;
  patientId: string;
  patientAge: string;
  birthDate: string;
  phone: string;
  address: string;
  email: string;
  date: string;
  lastPeriod: string;
  ethnicity: string;
  historyAnomalies: string;
  parity: string;
  weight: string;
  height: string;
  bmi: string;
  conceptionMethod: string;
  biometry: Biometry;
  anatomy: AnatomyChecklist;
  placenta: {
    location: string;
    grade: string;
  };
  amnioticFluid: string;
  presentation: string;
  gaByUS: string;
  uterus: {
    position: string;
    dimensions: Dimensions;
    myometrium: string;
    endometrium: string;
  };
  images: string[];
  conclusion: string;
}

export const getInitialData = (): ReportData => ({
  id: crypto.randomUUID(),
  reportType: 'OBSTETRICO_2DO_TRIMESTRE',
  clinic: {
    name: 'EcoReport Clinic',
    logoUrl: '',
    doctorName: 'Dr. Nombre Apellido',
    specialty: 'Ginecología y Obstetricia',
    address: 'Ciudad, País'
  },
  patientName: '',
  patientId: '',
  patientAge: '',
  birthDate: '',
  phone: '',
  address: '',
  email: '',
  date: new Date().toISOString().split('T')[0],
  lastPeriod: '',
  ethnicity: 'Blanco',
  historyAnomalies: 'Negativo',
  parity: '',
  weight: '',
  height: '',
  bmi: '0.0',
  conceptionMethod: 'Espontáneo',
  biometry: { dbp: '', cc: '', ca: '', lf: '', fhr: '', efw: '0' },
  anatomy: {
    skull: 'Normal',
    brain: 'Normal',
    face: 'Normal',
    heart: 'Normal',
    stomach: 'Normal',
    kidneys: 'Normal',
    bladder: 'Normal',
    spine: 'Normal',
    limbs: 'Normal'
  },
  placenta: { location: 'Fúndica', grade: '0' },
  amnioticFluid: 'Normal',
  presentation: 'Cefálica',
  gaByUS: '',
  uterus: {
    position: 'AVF',
    dimensions: { length: '', height: '', width: '', volume: '0' },
    myometrium: 'Homogéneo',
    endometrium: ''
  },
  images: [],
  conclusion: '',
});
