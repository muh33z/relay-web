'use client'

import { usePathname, useRouter } from "next/navigation";
import { MdSpaceDashboard, MdHistory, MdSend } from "react-icons/md";
import './NavigationTabs.css';

const tabs = [
  {
    name: 'Dashboard',
    value: '/dashboard',
    icon: MdSpaceDashboard,
  },
  {
    name: 'History',
    value: '/history',
    icon: MdHistory,
  },
  {
    name: 'Send',
    value: '/send',
    icon: MdSend,
  },
];

const NavigationTabs = () => {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="nav-tabs-container">
      <div className="nav-tabs-list">
        {tabs.map(({ icon: Icon, name, value }) => {
          // Check if current pathname starts with the tab's value route
          const isActive = pathname.startsWith(value);
          
          return (
            <button
              key={value}
              className={`nav-tabs-trigger ${isActive ? 'active' : ''}`}
              onClick={() => router.push(value)}
            >
              <Icon size={20} />
              <span className="nav-text">{name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default NavigationTabs;
