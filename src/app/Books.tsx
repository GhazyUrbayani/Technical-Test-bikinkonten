"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";

const fetchBooks = async () => {
  const res = await fetch(
    "https://openlibrary.org/search.json?q=atomic+habits+james+clear"
  );
  if (!res.ok) {
    throw new Error("Gagal mengambil data buku");
  }
  return res.json();
};

export default function Books() {
  const { data, error, isLoading } = useQuery({
    queryKey: ["atomic-habits"],
    queryFn: fetchBooks,
  });

  const [filterText, setFilterText] = useState("");

  const [filteredBooks, setFilteredBooks] = useState<any[]>([]);

  React.useEffect(() => {
    if (data) {
      const filtered = data.docs.filter((book: any) => {
        const matchesSubject = book.subject?.some((s: string) =>
          s.toLowerCase().includes(filterText.toLowerCase())
        );
        return matchesSubject;
      });
      setFilteredBooks(filtered);
    }
  }, [data, filterText]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Terjadi kesalahan: {error.message}</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6 text-center">
        Daftar Buku Mentalitas Terbaik
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {data.docs.length > 0 ? (
          data.docs.map((book: any, index: number) => {
            const coverId = book.cover_i;
            const coverUrl = coverId
              ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
              : "https://via.placeholder.com/150";

            return (
              <div
                key={index}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden p-4"
              >
                <img
                  src={coverUrl}
                  alt={`Sampul buku ${book.title}`}
                  className="w-full h-auto object-cover rounded mb-4"
                />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                  {book.title}
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Oleh: {book.author_name ? book.author_name.join(", ") : "Tidak diketahui"}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-500">
                  Tahun: {book.first_publish_year}
                </p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {book.subject && book.subject.map((s: string) => (
                    <span
                      key={s}
                      className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100 px-2 py-1 rounded-full"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            );
          })
        ) : (
          <p className="col-span-full text-center text-gray-500 dark:text-gray-400">
            Tidak ada buku yang ditemukan.
          </p>
        )}
      </div>
    </div>
  );
}