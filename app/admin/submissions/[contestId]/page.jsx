"use client";

import { use, useState, useEffect } from "react";
import { FaUser, FaClock, FaMemory } from "react-icons/fa";
import { GoFileCode, GoHash } from "react-icons/go";
import {
  MdOutlineDone,
  MdClose,
  MdLoop,
  MdAccessTime,
  MdMemory,
  MdError,
} from "react-icons/md";
import Link from "next/link";
import submissionModule from "@/api/submission/submission";

import PageLoading from "@/components/LoadingSpinner/PageLoading";
import { getRelativeTime } from "@/utils/dateFormatter";
import EmptyState from "@/components/EmptyState/EmptyState";
import {
  getVerdictName,
  getVerdictColor,
  getVerdictIcon,
} from "@/utils/verdictFormatter";
import Pagination from "@/components/Pagination/Pagination";

export default function AdminSubmissions({ params }) {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [limit, setLimit] = useState(20);
  const [verdict, setVerdict] = useState("");
  const { contestId } = use(params);

  useEffect(() => {
    if (!contestId) return;

    const fetchSubmissions = async () => {
      setLoading(true);
      // Scroll to top when page changes
      window.scrollTo({ top: 0, behavior: "smooth" });

      const { data, error } = await submissionModule.getSubmissionsByContest(
        contestId,
        currentPage,
        limit,
        verdict || undefined,
      );

      if (error) {
        setError(error);
      } else {
        setSubmissions(Array.isArray(data.submissions) ? data.submissions : []);
        setTotalPages(data.totalPages || 1);
        setTotalItems(data.totalItem || 0);
      }
      setLoading(false);
    };

    fetchSubmissions();
  }, [contestId, currentPage, limit, verdict]);

  if (!contestId || loading) {
    return (
      <PageLoading
        text="Loading submissions..."
        height="h-[calc(100vh-200px)]"
      />
    );
  }

  if (error) {
    return (
      <div className="px-6 md:px-16 py-6">
        <div className="mb-6">
          <Link
            href={`/admin`}
            className="inline-flex items-center text-orange-500 hover:text-orange-600 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mr-1"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back to Admin
          </Link>
        </div>
        <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4 text-red-400">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  const getLanguageDisplay = (language) => {
    switch (language?.toLowerCase()) {
      case "cpp":
      case "c++":
        return "C++";
      case "c":
        return "C";
      case "python":
      case "py":
        return "Python";
      case "java":
        return "Java";
      default:
        return language;
    }
  };

  return (
    <div className="px-6 md:px-16 py-6">
      <div className="mb-6">
        <Link
          href={`/admin`}
          className="inline-flex items-center text-orange-500 hover:text-orange-600 transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mr-1"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back to Admin
        </Link>
      </div>

      <h2 className="text-2xl font-bold mb-6">
        Contest Submissions - Contest #{contestId}
      </h2>

      {/* Filter Controls */}
      <div className="mb-6 bg-zinc-900 rounded-lg border-2 border-zinc-800 p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Verdict Filter */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Filter by Verdict
            </label>
            <select
              value={verdict}
              onChange={(e) => {
                setVerdict(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            >
              <option value="">All Verdicts</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="WRONG_ANSWER">Wrong Answer</option>
              <option value="PRESENTATION_ERROR">Presentation Error</option>
              <option value="TIME_LIMIT_EXCEEDED">Time Limit Exceeded</option>
              <option value="MEMORY_LIMIT_EXCEEDED">
                Memory Limit Exceeded
              </option>
              <option value="RUNTIME_ERROR">Runtime Error</option>
              <option value="COMPILATION_ERROR">Compilation Error</option>
              <option value="INTERNAL_ERROR">Internal Error</option>
              <option value="Pending">Pending</option>
            </select>
          </div>

          {/* Limit Filter */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Results Per Page
            </label>
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            >
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>
        </div>
      </div>

      {submissions.length === 0 ? (
        <EmptyState
          title="No Submissions Yet"
          description="No submissions found for this contest"
          icon={
            <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"
                clipRule="evenodd"
              />
            </svg>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border-2 border-zinc-800">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-zinc-900 text-zinc-300 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">
                  <div className="flex items-center gap-1">
                    <FaUser />
                    User
                  </div>
                </th>
                <th className="py-3 px-4">Room/PC</th>
                <th className="py-3 px-4">
                  <div className="flex items-center gap-1">
                    <GoHash />
                    Language
                  </div>
                </th>
                <th className="py-3 px-4">
                  <div className="flex items-center gap-1">
                    <GoFileCode />
                    Problem
                  </div>
                </th>
                <th className="py-3 px-4">
                  <div className="flex items-center gap-1">
                    <MdLoop />
                    Verdict
                  </div>
                </th>
                <th className="py-3 px-4">
                  <div className="flex items-center gap-1">
                    <FaClock />
                    Time
                  </div>
                </th>
                <th className="py-3 px-4">
                  <div className="flex items-center gap-1">
                    <FaMemory />
                    Memory
                  </div>
                </th>
                <th className="py-3 px-4">Submitted</th>
              </tr>
            </thead>
            <tbody className="text-zinc-200">
              {submissions.map((item) => (
                <tr
                  key={item.id}
                  className="border-t border-zinc-700 hover:bg-zinc-800 transition-colors duration-150"
                >
                  <td className="py-3 px-4 font-mono text-orange-500 hover:underline">
                    <Link
                      href={`/contests/${contestId}/submissions/${item.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      #{item.id}
                    </Link>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {item.name || item.username}
                      </span>
                      {item.additionalInfo && (
                        <span className="text-xs text-zinc-400 mt-0.5">
                          {item.additionalInfo}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-col text-xs">
                      {item.roomNo && (
                        <span className="text-zinc-400">
                          Room: {item.roomNo}
                        </span>
                      )}
                      {item.pcNo && (
                        <span className="text-zinc-400">PC: {item.pcNo}</span>
                      )}
                      {!item.roomNo && !item.pcNo && (
                        <span className="text-zinc-500">—</span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {getLanguageDisplay(item.language)}
                  </td>
                  <td className="py-3 px-4 text-blue-400 hover:underline">
                    <Link href={`/contests/${contestId}/${item.problemId}`}>
                      {String.fromCharCode(
                        "A".charCodeAt(0) + item.problemIndex - 1,
                      )}
                    </Link>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="text-base">
                        {getVerdictIcon(item.status, {
                          MdOutlineDone,
                          MdClose,
                          MdAccessTime,
                          MdMemory,
                          MdLoop,
                        })}
                      </span>
                      <span
                        className={`font-medium text-sm ${getVerdictColor(
                          item.status,
                        )}`}
                      >
                        {getVerdictName(item.status)}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {item.execTime
                      ? `${(item.execTime * 1000).toFixed(2)} ms`
                      : "—"}
                  </td>
                  <td className="py-3 px-4">
                    {item.execMemory
                      ? `${item.execMemory.toFixed(2)} KB`
                      : "—"}
                  </td>
                  <td className="py-3 px-4 text-zinc-400">
                    {getRelativeTime(item.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {submissions.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          limit={limit}
          onPageChange={setCurrentPage}
          itemName="submissions"
        />
      )}
    </div>
  );
}
