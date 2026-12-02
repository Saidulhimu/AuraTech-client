import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center space-y-4">
      <p className="text-sm font-mono text-indigo-400">404</p>
      <h1 className="text-3xl font-bold text-zinc-100">Page not found</h1>
      <p className="text-sm text-zinc-400 max-w-md">
        The page you requested does not exist or may have been moved.
      </p>
      <Link
        to="/"
        className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg"
      >
        Back to Home
      </Link>
    </div>
  );
};

export default NotFound;
