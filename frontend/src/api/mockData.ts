import type {
  Citizen,
  Complaint,
  ComplaintHistory,
  Department,
  Officer,
} from '../types/ccms';

export interface DemoDatabase {
  citizens: Citizen[];
  departments: Department[];
  officers: Officer[];
  complaints: Complaint[];
  history: ComplaintHistory[];
}

export const INITIAL_DEMO_DB: DemoDatabase = {
  departments: [
    {
      departmentId: '6a2ee2f1002da6b42b742efb',
      departmentName: 'Waste Management',
    },
    {
      departmentId: '6a2ee2f8002da6b42b742efc',
      departmentName: 'Electricity Department',
    },
    {
      departmentId: '6a2ee302002da6b42b742efd',
      departmentName: 'Water Supply Board',
    },
    {
      departmentId: '6a2ee310002da6b42b742efe',
      departmentName: 'Roads and Transport',
    },
    {
      departmentId: '6a2ee325002da6b42b742eff',
      departmentName: 'Public Parks and Sanitation',
    },
  ],
  officers: [
    {
      officerId: '6a2ee512002da6b42b742f01',
      officerName: 'Inspector Ravi',
      departmentId: '6a2ee2f1002da6b42b742efb',
    },
    {
      officerId: '6a2ee541002da6b42b742f02',
      officerName: 'Sub-Inspector Anjali',
      departmentId: '6a2ee2f8002da6b42b742efc',
    },
    {
      officerId: '6a2ee55d002da6b42b742f03',
      officerName: 'Chief Officer Patel',
      departmentId: '6a2ee310002da6b42b742efe',
    },
    {
      officerId: '6a2ee5b6002da6b42b742f04',
      officerName: 'Inspector Santosh Jadhav',
      departmentId: '6a2ee325002da6b42b742eff',
    },
    {
      officerId: '6a2ee5cd002da6b42b742f05',
      officerName: 'Sub-Inspector Vaishali Kadam',
      departmentId: '6a2ee302002da6b42b742efd',
    },
  ],
  citizens: [
    {
      citizenId: '6a2e336ccbaad8f7486e33ee',
      name: 'Rahul Sharma',
      email: 'rahul.sharma@example.com',
      mobile: '9876543210',
    },
    {
      citizenId: '6a2e361748991395f13224fa',
      name: 'Amit Patel',
      email: 'amit.patel@example.com',
      mobile: '9876543211',
    },
    {
      citizenId: '6a2e363148991395f13224fb',
      name: 'Priya Sharma',
      email: 'priya.sh@example.com',
      mobile: '9876543212',
    },
    {
      citizenId: '6a2e365048991395f13224fc',
      name: 'Rohan Desai',
      email: 'rohan.d@example.com',
      mobile: '9999999999',
    },
    {
      citizenId: '6a2e366a48991395f13224fd',
      name: 'Sneha Reddy',
      email: 'sneha.r@example.com',
      mobile: '9876543214',
    },
    {
      citizenId: '6a2e367f48991395f13224ff',
      name: 'Ananya Gupta',
      email: 'ananya.g@example.com',
      mobile: '9876543216',
    },
    {
      citizenId: '6a2ee727002da6b42b742f06',
      name: 'Pooja Desai',
      email: 'pooja.desai@example.com',
      mobile: '9999888888',
    },
  ],
  complaints: [
    {
      complaintId: '6a2e33d8cbaad8f7486e33ef',
      title: 'No Water Supply',
      description: 'We have not received water supply for the last two days in Sector 4.',
      status: 'RESOLVED',
      citizenId: '6a2e336ccbaad8f7486e33ee',
      departmentId: '6a2ee302002da6b42b742efd',
      officerId: '6a2ee5cd002da6b42b742f05',
    },
    {
      complaintId: '6a2ee9da002da6b42b742f09',
      title: 'Major Drinking Water Pipeline Leak',
      description:
        'There is a massive leak in the main drinking water pipeline near the central market. Thousands of liters are being wasted.',
      status: 'ASSIGNED',
      citizenId: '6a2e361748991395f13224fa',
      departmentId: '6a2ee302002da6b42b742efd',
      officerId: '6a2ee5cd002da6b42b742f05',
    },
    {
      complaintId: '6a2eea09002da6b42b742f0b',
      title: 'Continuous Power Fluctuations',
      description:
        'We are experiencing severe voltage fluctuations for the past 48 hours, which has damaged several household appliances.',
      status: 'PENDING',
      citizenId: '6a2e363148991395f13224fb',
      departmentId: '6a2ee2f8002da6b42b742efc',
      officerId: null,
    },
    {
      complaintId: '6a2eea3d002da6b42b742f0d',
      title: 'Dangerous Potholes on Highway Link',
      description:
        'Multiple deep potholes have developed on the highway link road after the recent rain, causing two minor accidents already.',
      status: 'PENDING',
      citizenId: '6a2e365048991395f13224fc',
      departmentId: '6a2ee310002da6b42b742efe',
      officerId: null,
    },
    {
      complaintId: '6a2eea69002da6b42b742f0f',
      title: 'Broken Playground Equipment',
      description:
        "The children's swings and slides in Shivaji Park are broken and rusted, posing a serious safety risk to kids.",
      status: 'RESOLVED',
      citizenId: '6a2e366a48991395f13224fd',
      departmentId: '6a2ee325002da6b42b742eff',
      officerId: '6a2ee5b6002da6b42b742f04',
    },
    {
      complaintId: '6a3149781bd1d2a231fe4699',
      title: 'Low Water Pressure',
      description:
        'We are getting water for only 10 minutes a day with incredibly low pressure.',
      status: 'ASSIGNED',
      citizenId: '6a2e367f48991395f13224ff',
      departmentId: '6a2ee302002da6b42b742efd',
      officerId: '6a2ee5cd002da6b42b742f05',
    },
  ],
  history: [
    {
      historyId: '6a2e33d8cbaad8f7486e33f0',
      complaintId: '6a2e33d8cbaad8f7486e33ef',
      status: 'PENDING',
      updatedDate: '2026-06-14T08:53:44.326',
    },
    {
      historyId: '6a2ff9d8586d4cd21a390101',
      complaintId: '6a2e33d8cbaad8f7486e33ef',
      status: 'ASSIGNED',
      updatedDate: '2026-06-15T13:10:40.589',
    },
    {
      historyId: '6a3000061653c8153230f2a1',
      complaintId: '6a2e33d8cbaad8f7486e33ef',
      status: 'RESOLVED',
      updatedDate: '2026-06-15T13:37:10.466',
    },
    {
      historyId: '6a2ee9da002da6b42b742f11',
      complaintId: '6a2ee9da002da6b42b742f09',
      status: 'PENDING',
      updatedDate: '2026-06-14T17:50:18.067',
    },
    {
      historyId: '6a2ffa39586d4cd21a390102',
      complaintId: '6a2ee9da002da6b42b742f09',
      status: 'ASSIGNED',
      updatedDate: '2026-06-15T13:12:25.158',
    },
    {
      historyId: '6a2eea09002da6b42b742f12',
      complaintId: '6a2eea09002da6b42b742f0b',
      status: 'PENDING',
      updatedDate: '2026-06-14T17:51:05.210',
    },
    {
      historyId: '6a2eea3d002da6b42b742f13',
      complaintId: '6a2eea3d002da6b42b742f0d',
      status: 'PENDING',
      updatedDate: '2026-06-14T17:51:57.559',
    },
    {
      historyId: '6a2eea69002da6b42b742f10',
      complaintId: '6a2eea69002da6b42b742f0f',
      status: 'PENDING',
      updatedDate: '2026-06-14T23:22:41.203',
    },
    {
      historyId: '6a2ffb54e70c275efad762a1',
      complaintId: '6a2eea69002da6b42b742f0f',
      status: 'ASSIGNED',
      updatedDate: '2026-06-15T18:47:08.976',
    },
    {
      historyId: '6a314c531bd1d2a231fe469d',
      complaintId: '6a2eea69002da6b42b742f0f',
      status: 'RESOLVED',
      updatedDate: '2026-06-16T18:44:59.032',
    },
    {
      historyId: '6a3149781bd1d2a231fe469a',
      complaintId: '6a3149781bd1d2a231fe4699',
      status: 'PENDING',
      updatedDate: '2026-06-16T13:02:48.710',
    },
    {
      historyId: '6a314a5b1bd1d2a231fe469b',
      complaintId: '6a3149781bd1d2a231fe4699',
      status: 'ASSIGNED',
      updatedDate: '2026-06-16T13:08:10.644',
    },
  ],
};
