export default function LocalStorageErrorPage(props) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="eyebrow">Weather dashboard</p>
        <h1>Find the forecast</h1>
      </header>
      <main>
        <div className="error-message">
          <p>There was an error loading saved locations:</p>
          <pre>{props.lsStorageError.message}</pre>
          <button
            onClick={() => {
              /* set lsStorageError to null and retry reading from localStorage */
              props.retry();
            }}
          >
            Retry
          </button>
        </div>
      </main>
    </div>
  );
}
