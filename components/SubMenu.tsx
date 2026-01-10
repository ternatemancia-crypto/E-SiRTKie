
import React from 'react';

interface SubMenuProps {
  items: string[];
  activeItem: string;
  setActiveItem: (item: string) => void;
}

const SubMenu: React.FC<SubMenuProps> = ({ items, activeItem, setActiveItem }) => {
  return (
    <div className="border-b border-gray-200 mb-6 -mx-3 px-3 md:mx-0 md:px-0">
      <nav className="-mb-px flex space-x-4 md:space-x-8 overflow-x-auto scrollbar-hide no-scrollbar" aria-label="Tabs" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        {items.map((item) => (
          <button
            key={item}
            onClick={() => setActiveItem(item)}
            className={`${
              activeItem === item
                ? 'border-orange-600 text-orange-600 font-bold'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-3 px-1 border-b-2 text-xs md:text-sm transition-all flex-shrink-0`}
          >
            {item}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default SubMenu;
