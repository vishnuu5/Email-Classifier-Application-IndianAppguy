"use client";

const categoryColors = {
  Important: "badge-important",
  Promotions: "badge-promotions",
  Social: "badge-social",
  Marketing: "badge-marketing",
  Spam: "badge-spam",
  General: "badge-general",
};

export default function EmailCard({ email }) {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year:
        date.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
    });
  };

  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-3 mb-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 truncate">
                {email.from}
              </h3>
              <p className="text-sm text-gray-600 truncate">{email.subject}</p>
            </div>
          </div>

          <p className="text-sm text-gray-700 line-clamp-2 mb-3">
            {email.snippet || "No preview available"}
          </p>

          <div className="flex flex-wrap gap-2 items-center">
            <span
              className={`badge ${
                categoryColors[email.category] || "badge-general"
              }`}
            >
              {email.category}
            </span>
            <span className="text-xs text-gray-500">
              {formatDate(email.date)}
            </span>
          </div>
        </div>

        <div className="flex-shrink-0 text-right">
          {email.id && email.id.startsWith("sample") ? (
            <span className="text-gray-500 text-sm font-medium">
              Sample Email
            </span>
          ) : (
            <a
              href={`https://mail.google.com/mail/u/0/#inbox/${email.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:text-blue-700 text-sm font-medium"
            >
              View →
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
