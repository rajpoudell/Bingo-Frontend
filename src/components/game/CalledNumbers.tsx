import Ball from "./Ball";

/** Latest called number as a large ball, with recent calls trailing beside it. */
const CalledNumbers = ({ called }: { called: number[] }) => {
  const latest = called[called.length - 1];
  const history = called.slice(-7, -1).reverse();

  return (
    <div className="flex items-center gap-4">
      {latest !== undefined ? (
        <Ball key={latest} label={latest} size={72} className="animate-stamp" />
      ) : (
        <span className="ball-muted flex h-[72px] w-[72px] items-center justify-center rounded-full text-xl">
          –
        </span>
      )}

      <div className="min-w-0">
        <div className="eyebrow">{latest !== undefined ? "Last call" : "No calls yet"}</div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {history.length === 0 ? (
            <span className="text-sm text-subtle">Previous calls show here</span>
          ) : (
            history.map((n) => (
              <span
                key={n}
                className="ball-muted flex h-8 w-8 items-center justify-center rounded-full text-xs"
              >
                {n}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CalledNumbers;
