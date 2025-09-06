export interface User {
  _id: string;
  username: string;
  name: string;
  email: string;
  role: 'EMPLOYEE' | 'ADMIN';
  status: 'ACTIVE' | 'INACTIVE';
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Asset {
  _id: string;
  name: string;
  type: 'Laptop' | 'Monitor' | 'RAM' | 'SSD' | 'HDD' | 'Keyboard' | 'Mouse' | 'Other';
  serialNumber?: string;
  quantity: number;
  status: 'AVAILABLE' | 'ASSIGNED' | 'MAINTENANCE' | 'RETIRED';
  assignedTo?: User;
  history: AssetHistory[];
  purchaseDate?: string;
  warrantyExpiry?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssetHistory {
  action: 'ASSIGNED' | 'UNASSIGNED' | 'MAINTENANCE' | 'RETIRED';
  user?: User;
  date: string;
  notes?: string;
}

export interface Ticket {
  _id: string;
  title: string;
  description: string;
  category: 'HARDWARE' | 'SOFTWARE' | 'NETWORK' | 'ACCESS' | 'OTHER';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  createdBy: User;
  assignedTo?: User;
  relatedAsset?: Asset;
  slaDeadline?: string;
  openedAt: string;
  firstResponseAt?: string;
  resolvedAt?: string;
  closedAt?: string;
  comments: Comment[];
  attachments: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  ticketId: string;
  author: User;
  body: string;
  internal: boolean;
  createdAt: string;
}

export interface ReplacementRequest {
  _id: string;
  requestedBy: User;
  itemType: string;
  assetRef?: Asset;
  quantity: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'FULFILLED';
  approvedBy?: User;
  approvedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  _id: string;
  userId: string;
  type: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  name: string;
  email: string;
  password: string;
}

export interface CreateAssetRequest {
  name: string;
  type: Asset['type'];
  serialNumber?: string;
  quantity: number;
  purchaseDate?: string;
  warrantyExpiry?: string;
}

export interface CreateTicketRequest {
  title: string;
  description: string;
  category: Ticket['category'];
  priority: Ticket['priority'];
  relatedAsset?: string;
}

export interface CreateReplacementRequestRequest {
  itemType: string;
  assetRef?: string;
  quantity: number;
  reason: string;
}