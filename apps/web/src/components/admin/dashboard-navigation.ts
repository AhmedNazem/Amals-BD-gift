import { LayoutGrid, SlidersHorizontal, Mail, PenTool } from 'lucide-react';
import type { Tab } from './dashboard-types';

export const dashboardSections = [
  { id:'collection', icon:LayoutGrid, en:'Your collection', ar:'أعمالكِ' },
  { id:'inbox', icon:Mail, en:'Enquiries', ar:'الاستفسارات' },
  { id:'settings', icon:SlidersHorizontal, en:'Gallery details', ar:'تفاصيل المعرض' },
  { id:'studio', icon:PenTool, en:'Room Studio', ar:'تصميم المرسم' },
  { id:'letter', icon:Mail, en:'A note for you', ar:'رسالة لكِ' },
] as const satisfies readonly {id:Tab;icon:typeof Mail;en:string;ar:string}[];
