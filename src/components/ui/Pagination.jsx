import React from "react";

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  totalRecords = 0,
  pageSize = 25,
  showPageNumbers = true,
  maxPageNumbers = 5,
}) => {
  // Show pagination if there are records, even if only one page
  if (totalRecords === 0) {
    return null;
  }

  console.log("Pagination Component Debug:", {
    currentPage,
    totalPages,
    totalRecords,
    pageSize,
  });

  const handlePrev = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  const renderPageNumbers = () => {
    if (!showPageNumbers) return null;

    const pages = [];
    const startPage = Math.max(
      1,
      Math.min(
        totalPages - maxPageNumbers + 1,
        currentPage - Math.floor(maxPageNumbers / 2)
      )
    );
    const endPage = Math.min(totalPages, startPage + maxPageNumbers - 1);

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <li
          key={i}
          className={`page-item${currentPage === i ? " active" : ""}`}
        >
          <button className="page-link" onClick={() => onPageChange(i)}>
            {i}
          </button>
        </li>
      );
    }

    return pages;
  };

  return (
    <nav
      aria-label="Table pagination"
      style={{
        marginTop: 24,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <ul className="pagination">
        {/* Previous Button */}
        <li className={`page-item${currentPage === 1 ? " disabled" : ""}`}>
          <button
            className="page-link"
            onClick={handlePrev}
            disabled={currentPage === 1}
          >
            قبلی
          </button>
        </li>

        {/* Page Numbers */}
        {showPageNumbers && renderPageNumbers()}

        {/* Next Button */}
        <li
          className={`page-item${
            currentPage === totalPages ? " disabled" : ""
          }`}
        >
          <button
            className="page-link"
            onClick={handleNext}
            disabled={currentPage === totalPages}
          >
            بعدی
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default Pagination;
