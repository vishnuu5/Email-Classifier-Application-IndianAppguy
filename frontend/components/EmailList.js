"use client";

import EmailCard from "./EmailCard";
import { Mail } from "lucide-react";

export default function EmailList({ emails }) {
  if (emails.length === 0) {
    return (
      <div className="text-center py-12">
        <Mail className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-1">
          No emails found
        </h3>
        <p className="text-gray-600">
          Click "Fetch & Classify Emails" to get started
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 mb-4">
        Showing {emails.length} email{emails.length !== 1 ? "s" : ""}
      </p>
      {emails.map((email, index) => (
        <EmailCard key={index} email={email} />
      ))}
    </div>
  );
}
