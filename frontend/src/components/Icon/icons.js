// Every icon of the app, named by what it means here. To change an icon, change
// it once in this file. All come from the Lucide set, except the brand logos.
import { FaInstagram, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6';
import {
  LuChevronDown,
  LuChevronLeft,
  LuChevronRight,
  LuCircleAlert,
  LuCircleCheck,
  LuCircleX,
  LuCreditCard,
  LuEye,
  LuEyeOff,
  LuHourglass,
  LuInbox,
  LuLocateFixed,
  LuLock,
  LuMail,
  LuMapPin,
  LuMenu,
  LuPackage,
  LuRotateCcw,
  LuSearch,
  LuSearchX,
  LuShoppingCart,
  LuTrash2,
  LuTruck,
  LuUser,
  LuUsers,
  LuUtensils,
  LuX,
} from 'react-icons/lu';

export const ICONS = {
  // Pages
  food: LuUtensils,
  cart: LuShoppingCart,
  orders: LuPackage,
  requests: LuInbox,
  users: LuUsers,

  // Actions
  menu: LuMenu,
  close: LuX,
  search: LuSearch,
  delete: LuTrash2,
  retry: LuRotateCcw,
  open: LuChevronDown,
  next: LuChevronRight,
  previous: LuChevronLeft,
  locate: LuLocateFixed,
  show: LuEye,
  hide: LuEyeOff,

  // Details
  user: LuUser,
  password: LuLock,
  email: LuMail,
  address: LuMapPin,
  payment: LuCreditCard,

  // States
  success: LuCircleCheck,
  warning: LuCircleAlert,
  waiting: LuHourglass,
  shipped: LuTruck,
  canceled: LuCircleX,
  notFound: LuSearchX,

  // Brands
  x: FaXTwitter,
  instagram: FaInstagram,
  linkedin: FaLinkedinIn,
};
