import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Linear AI Assistant
          </h1>
          <p className="text-gray-600">
            Connect Linear and chat with AI about your issues and projects
          </p>
        </div>

        <div className="space-y-3">
          <Link
            href="/login"
            className="block w-full text-center px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Sign In / Sign Up
          </Link>

          <p className="text-xs text-gray-500 text-center">
            Create an account or sign in to get started
          </p>
        </div>
      </div>
    </div>
  );
}
