"use client";

import React, { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";

const fetchAllBooks = async () => {
  const res = await fetch("https://openlibrary.org/subjects/psychology.json?limit=100");
  if (!res.ok) {
    throw new Error("Gagal mengambil data buku");
  }
  return res.json();
};

export default function Books() {
  const { data, error, isLoading } = useQuery({
    queryKey: ["psychology-books"],
    queryFn: fetchAllBooks,
  });

  const [filterText, setFilterText] = useState("");
  const [sortOption, setSortOption] = useState("default");
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);

  const [filteredAndSortedBooks, setFilteredAndSortedBooks] = useState<any[]>([]);

  const filterRef = useRef<HTMLDivElement>(null);

  const toggleFilterMenu = () => {
    setIsFilterMenuOpen(!isFilterMenuOpen);
  };
  
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsFilterMenuOpen(false);
      }
    }
    
    if (isFilterMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isFilterMenuOpen]);


  useEffect(() => {
    if (data && data.works) {
      const filtered = data.works.filter((book: any) => {
        const titleMatches = book.title?.toLowerCase().includes(filterText.toLowerCase());
        const authorMatches = book.authors?.some((author: any) => 
          author.name.toLowerCase().includes(filterText.toLowerCase())
        );
        return titleMatches || authorMatches;
      });

      let sorted = [...filtered];
      if (sortOption === "year_asc") {
        sorted.sort((a, b) => a.first_publish_year - b.first_publish_year);
      } else if (sortOption === "year_desc") {
        sorted.sort((a, b) => b.first_publish_year - a.first_publish_year);
      } else if (sortOption === "author_asc") {
        sorted.sort((a, b) => (a.authors?.[0]?.name || "").localeCompare(b.authors?.[0]?.name || ""));
      } else if (sortOption === "title_asc") {
        sorted.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
      }

      setFilteredAndSortedBooks(sorted);
    }
  }, [data, filterText, sortOption]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen text-white">
        <span className="text-xl font-semibold">Memuat Data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen text-white">
        <span className="text-xl text-red-500">
          Terjadi kesalahan: {error.message}
        </span>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 pt-10">
      <h1 className="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-pink-400 to-purple-400 mb-4 text-center">
        Daftar Buku Psikologi
      </h1>

      <div className="flex justify-center items-center gap-2 mb-8 relative">
        <input
          type="text"
          placeholder="Cari judul atau penulis..."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          className="w-full sm:w-2/3 md:w-1/2 p-3 border-2 border-transparent rounded-full shadow-xl focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all duration-300 bg-white/10 text-white placeholder-gray-300"
        />
        <button
          onClick={toggleFilterMenu}
          className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-3 px-6 rounded-full shadow-lg transition-all duration-300"
        >
          Sort
        </button>

        {isFilterMenuOpen && (
          <div ref={filterRef} className="absolute top-full mt-2 w-full sm:w-2/3 md:w-1/2 bg-white/10 backdrop-blur-sm rounded-lg shadow-xl p-4 z-10">
            <h3 className="text-white text-lg font-bold mb-2">Urutkan!</h3>
            <select
              onChange={(e) => setSortOption(e.target.value)}
              value={sortOption}
              className="w-full p-2 bg-gray-800 text-white rounded-lg mb-4"
            >
              <option value="default">Default</option>
              <option value="year_desc">Tahun Terbit (Terbaru)</option>
              <option value="year_asc">Tahun Terbit (Terlama)</option>
              <option value="author_asc">Nama Penulis (A-Z)</option>
              <option value="title_asc">Judul (A-Z)</option>
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {filteredAndSortedBooks.length > 0 ? (
          filteredAndSortedBooks.map((book: any, index: number) => {
            const coverId = book.cover_id;
            const coverUrl = coverId
              ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
              : "https://via.placeholder.com/150";

            return (
              <div
                key={index}
                className="bg-white/10 backdrop-blur-sm rounded-xl shadow-2xl overflow-hidden p-4 transform transition-transform duration-300 hover:scale-105 hover:shadow-purple-500/50"
              >
                <img
                  src={coverUrl}
                  alt={`Sampul buku ${book.title}`}
                  className="w-full h-48 object-cover rounded-lg mb-4 shadow-md"
                />
                <h2 className="text-sm font-bold text-white mb-1 truncate text-center">
                  {book.title}
                </h2>
                <p className="text-xs text-gray-300 text-center">
                  Oleh: {book.authors?.map((a: any) => a.name).join(", ") || "Tidak diketahui"}
                </p>
                <p className="text-xs text-gray-400 text-center mt-1">
                  Tahun: {book.first_publish_year || "Tidak diketahui"}
                </p>
              </div>
            );
          })
        ) : (
          <p className="col-span-full text-center text-white/70 text-lg">
            Tidak ada buku yang ditemukan.
          </p>
        )}
      </div>
    </div>
  );
}