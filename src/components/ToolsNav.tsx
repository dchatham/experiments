import { useNavigate, useLocation } from 'react-router-dom';

export const ToolsNav = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const links = [
    { label: 'flows', path: '/flows' },
    { label: 'tracker', path: '/tracker' },
  ];

  return (
    <div className="flex items-center gap-0.5 bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
      {links.map(({ label, path }) => (
        <button
          key={path}
          onClick={() => navigate(path)}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
            pathname.startsWith(path)
              ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
};
