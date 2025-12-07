// Mind Map Types
export interface MindNode {
  id: string;
  label: string;
  group: number;
}

export interface MindLink {
  source: string; // ID of source node
  target: string; // ID of target node
}

export interface GraphData {
  nodes: MindNode[];
  links: MindLink[];
}

// Chat Types
export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

// Map Types
export interface Incident {
  id: string;
  lat: number;
  lng: number;
  timestamp: number;
  type: 'fatal' | 'severe';
}

export interface Stats {
  totalDeaths: number;
  dailyDeaths: number;
  yearToDate: number;
}