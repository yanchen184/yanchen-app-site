import type { Plan } from '../../lib/tour/types';
import studio from './studio.json';
import threeBedroom from './three-bedroom.json';
import twoBedroom from './two-bedroom.json';

export interface TourCase {
  slug: string;
  plan: Plan;
  /** 坪數、房型 */
  spec: string;
  summary: string;
}

export const tourCases: readonly TourCase[] = [
  { slug: 'two-bedroom', plan: twoBedroom as unknown as Plan, spec: '20 坪｜2 房 2 廳 1 衛', summary: '進門就是餐桌。走一趟就知道桌邊留的路夠不夠寬，廚房端菜順不順。' },
  { slug: 'three-bedroom', plan: threeBedroom as unknown as Plan, spec: '31 坪｜3 房 2 廳 2 衛', summary: '客廳在中間、房間分兩側。從玄關走到最裡面的書房，看得出動線有多長。' },
  { slug: 'studio', plan: studio as unknown as Plan, spec: '9 坪｜開放式小套房', summary: '床、書桌、衣櫃擠在同一間。搬動家具就知道還放不放得下一張沙發。' },
];
