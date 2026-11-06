import { Request, Response } from 'express';
import {
  AdministrationOffice,
  AdministrationDocument,
} from '../../models/infrastructure/Administration.js';

const DEFAULT_OFFICES = [
  {
    id: 'vc',
    type: 'leadership' as const,
    department: 'Vice Chancellor',
    name: 'Prof. Dr. Md. Jahangir Alam',
    designation: 'Vice Chancellor',
    room: 'Room 601, 6th Floor',
    phones: ['0175555 9300', '02-58155101'],
    email: 'vc@bu.edu.bd',
    order: 1,
    status: 'ACTIVE' as const,
  },
  {
    id: 'registrar',
    type: 'leadership' as const,
    department: 'Registrar',
    name: 'Dr. Md. Tariqul Islam',
    designation: 'Registrar',
    room: 'Room 501, 5th Floor',
    phones: ['0175555 9310', '02-58155102'],
    email: 'registrar@bu.edu.bd',
    order: 2,
    status: 'ACTIVE' as const,
  },
  {
    id: 'sub_registrar',
    type: 'leadership' as const,
    department: 'Registrar',
    name: 'Md. Aminul Islam',
    designation: 'Deputy / Sub-Registrar',
    room: 'Room 503, 5th Floor',
    phones: ['0175555 9315'],
    email: 'subregistrar@bu.edu.bd',
    order: 3,
    status: 'ACTIVE' as const,
  },
  {
    id: 'proctor',
    type: 'leadership' as const,
    department: 'Proctor Office',
    name: 'Dr. Md. Shahidul Islam',
    designation: 'Proctor & Head of Student Affairs',
    room: 'Room 304, 3rd Floor',
    phones: ['0175555 9340'],
    email: 'proctor@bu.edu.bd',
    order: 4,
    status: 'ACTIVE' as const,
  },
  {
    id: 'admission',
    type: 'service' as const,
    department: 'Admission',
    title: 'Admission Section',
    location: 'Ground Floor, Admission Lounge',
    phones: ['0175555 9301', '0175555 9320'],
    email: 'admission@bu.edu.bd',
    order: 5,
    status: 'ACTIVE' as const,
  },
  {
    id: 'exam_controller',
    type: 'service' as const,
    department: 'Exam Controller',
    title: 'Exam Controller Office',
    location: '2nd Floor, Room 202–205',
    phones: ['0174024 3896', '017555 11975'],
    email: 'controller@bu.edu.bd',
    order: 6,
    status: 'ACTIVE' as const,
  },
  {
    id: 'accounts',
    type: 'service' as const,
    department: 'Accounts',
    title: 'Accounts & Finance',
    location: '1st Floor, Room 103 (Counters 1–4)',
    phones: ['0175555 9327'],
    email: 'director.af@bu.edu.bd',
    order: 7,
    status: 'ACTIVE' as const,
  },
];

const DEFAULT_DOCUMENTS = [
  {
    id: 'provisional',
    dept: 'Exam Controller',
    title: 'Provisional Certificate',
    bnTitle: 'সাময়িক সনদপত্র',
    collectionDesk: 'Exam Controller Office (Room 204, Counter 2)',
    contactPerson: 'Md. Shariful Islam',
    contactPhone: '0174024 3896',
    contactEmail: 'controller@bu.edu.bd',
    timeline: '৭-১০ কর্মদিবস',
    fee: '৳ 500',
    steps: [
      'সব সেমিস্টারের সমস্ত ক্রেডিট ও কোর্স সম্পন্ন থাকতে হবে।',
      'ক্লিয়ারেন্স ফরম পূরণ করে বিভাগীয় প্রধান ও লাইব্রেরি সিল নিন।',
      'সনদ ফি প্রদান করে ব্যাংক রশিদসহ আবেদনপত্র জমা দিন।',
      'টোকেন স্লিপ দেখিয়ে সনদপত্র সংগ্রহ করুন।',
    ],
    requiredDocs: [
      'স্টুডেন্ট আইডি কার্ড (মূল ও ফটোকপি)',
      'এসএসসি ও এইচএসসি সনদের ফটোকপি',
      'সর্বশেষ কমপ্লিশন গ্রেডশিট প্রিন্ট',
      'অ্যাকাউন্টস সেকশন ক্লিয়ারেন্স ও ব্যাংক ফি রশিদ',
    ],
    order: 1,
    status: 'ACTIVE' as const,
  },
  {
    id: 'transcript',
    dept: 'Exam Controller',
    title: 'Official Academic Transcript',
    bnTitle: 'অফিসিয়াল ট্রান্সক্রিপ্ট ও গ্রেডশিট',
    collectionDesk: 'Exam Controller Office (Room 202, Counter 1)',
    contactPerson: 'Kazi Kamrul Hasan',
    contactPhone: '017555 11975',
    contactEmail: 'controller@bu.edu.bd',
    timeline: '৫-৭ কর্মদিবস',
    fee: '৳ 300 / Copy',
    steps: [
      'এক্সাম কন্ট্রোলার অফিস থেকে Transcript Form সংগ্রহ করুন।',
      'কপির সংখ্যা অনুযায়ী ফি জমা দিন।',
      'ফর্ম ও জমা রশিদ রুম ২০২-এ জমা দিন।',
      'প্রয়োজনে সিলযুক্ত খামে (Sealed Envelope) ট্রান্সক্রিপ্ট সংগ্রহ করুন।',
    ],
    requiredDocs: [
      'স্টুডেন্ট আইডি কার্ডের ফটোকপি',
      'অনলাইন রেজাল্টের কপি / গ্রেডশিট প্রিন্ট',
      'ট্রান্সক্রিপ্ট ফি প্রদানের ব্যাংক রশিদ',
    ],
    order: 2,
    status: 'ACTIVE' as const,
  },
  {
    id: 'main-certificate',
    dept: 'Registrar',
    title: 'Main Certificate',
    bnTitle: 'মূল সনদপত্র (কনভোকেশন পরবর্তী)',
    collectionDesk: 'Registrar Desk (Room 502)',
    contactPerson: 'Dr. Md. Tariqul Islam',
    contactPhone: '0175555 9310',
    contactEmail: 'registrar@bu.edu.bd',
    timeline: 'কনভোকেশন পরবর্তী সময়ে',
    fee: 'Convocation Fee Covered',
    steps: [
      'কেন্দ্রীয় সমাবর্তন সম্পন্ন হওয়ার পর নোটিশ অনুযায়ী আবেদন করুন।',
      'পূর্বে গৃহীত প্রভিশনাল সার্টিফিকেটটি জমা দিন।',
      'আইডি প্রদর্শন করে মূল সনদপত্র গ্রহণ করুন।',
    ],
    requiredDocs: [
      'মূল প্রভিশনাল সার্টিফিকেট',
      'সমাবর্তন রেজিস্ট্রেশন স্লিপ',
      'জাতীয় পরিচয়পত্র অথবা স্টুডেন্ট আইডি কার্ড',
    ],
    order: 3,
    status: 'ACTIVE' as const,
  },
  {
    id: 'testimonial',
    dept: 'Department',
    title: 'Testimonial',
    bnTitle: 'প্রশংসাপত্র / চারিত্রিক সনদ',
    collectionDesk: 'Respective Department Office',
    contactPerson: 'Department Coordinator / Head',
    contactPhone: '0175555 9301',
    contactEmail: 'admission@bu.edu.bd',
    timeline: '২-৩ কর্মদিবস',
    fee: 'Free',
    steps: [
      'নিজ ডিপার্টমেন্ট অফিসে আবেদন ফরম জমা দিন।',
      'বিভাগীয় প্রধানের স্বাক্ষর নিয়ে প্রশংসাপত্র সংগ্রহ করুন।',
    ],
    requiredDocs: [
      'স্টুডেন্ট আইডি কার্ডের ফটোকপি',
      'পূর্ববর্তী সেমিস্টার রেজাল্ট স্লিপ',
    ],
    order: 4,
    status: 'ACTIVE' as const,
  },
];

export const AdministrationController = {
  // ── OFFICES ─────────────────────────────────────────────────────────────
  getOffices: async (_req: Request, res: Response) => {
    try {
      let offices = await AdministrationOffice.find().sort({ order: 1, createdAt: 1 });
      if (offices.length === 0) {
        // Auto-seed if empty
        await AdministrationOffice.insertMany(DEFAULT_OFFICES);
        offices = await AdministrationOffice.find().sort({ order: 1, createdAt: 1 });
      }
      return res.status(200).json({ success: true, count: offices.length, offices });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  },

  createOffice: async (req: Request, res: Response) => {
    try {
      const payload = req.body;
      if (!payload.id) {
        payload.id = (payload.name || payload.title || `office_${Date.now()}`)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_');
      }
      const office = await AdministrationOffice.create(payload);
      return res.status(201).json({ success: true, office });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  },

  updateOffice: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const office = await AdministrationOffice.findOneAndUpdate(
        { $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { id }] },
        req.body,
        { new: true, runValidators: true }
      );
      if (!office) {
        return res.status(404).json({ success: false, message: 'Office not found' });
      }
      return res.status(200).json({ success: true, office });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  },

  deleteOffice: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const office = await AdministrationOffice.findOneAndDelete({
        $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { id }],
      });
      if (!office) {
        return res.status(404).json({ success: false, message: 'Office not found' });
      }
      return res.status(200).json({ success: true, message: 'Office deleted successfully' });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  },

  // ── DOCUMENTS ───────────────────────────────────────────────────────────
  getDocuments: async (_req: Request, res: Response) => {
    try {
      let documents = await AdministrationDocument.find().sort({ order: 1, createdAt: 1 });
      if (documents.length === 0) {
        // Auto-seed if empty
        await AdministrationDocument.insertMany(DEFAULT_DOCUMENTS);
        documents = await AdministrationDocument.find().sort({ order: 1, createdAt: 1 });
      }
      return res.status(200).json({ success: true, count: documents.length, documents });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  },

  createDocument: async (req: Request, res: Response) => {
    try {
      const payload = req.body;
      if (!payload.id) {
        payload.id = (payload.title || `doc_${Date.now()}`)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_');
      }
      const document = await AdministrationDocument.create(payload);
      return res.status(201).json({ success: true, document });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  },

  updateDocument: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const document = await AdministrationDocument.findOneAndUpdate(
        { $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { id }] },
        req.body,
        { new: true, runValidators: true }
      );
      if (!document) {
        return res.status(404).json({ success: false, message: 'Document guide not found' });
      }
      return res.status(200).json({ success: true, document });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  },

  deleteDocument: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const document = await AdministrationDocument.findOneAndDelete({
        $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { id }],
      });
      if (!document) {
        return res.status(404).json({ success: false, message: 'Document guide not found' });
      }
      return res.status(200).json({ success: true, message: 'Document guide deleted successfully' });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  },
};

