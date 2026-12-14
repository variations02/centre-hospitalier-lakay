// Barre de pagination réutilisée par toutes les pages (Prev / Next + nombre de lignes par page)
function Pagination({ page, setPage, limit, setLimit, total }) {
  const nbPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="pagination">
      <button onClick={() => setPage(page - 1)} disabled={page === 1}>
        Prev
      </button>
      <span>
        Page {page} of {nbPages} — Affiche :{" "}
        <select
          value={limit}
          onChange={(e) => {
            setLimit(Number(e.target.value));
            setPage(1);
          }}
        >
          <option value="5">5</option>
          <option value="10">10</option>
          <option value="25">25</option>
        </select>
      </span>
      <button onClick={() => setPage(page + 1)} disabled={page >= nbPages}>
        Next
      </button>
    </div>
  );
}

export default Pagination;
