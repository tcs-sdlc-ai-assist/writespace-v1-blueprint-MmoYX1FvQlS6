import PropTypes from 'prop-types';

export function StatCard({ icon = null, label, value }) {
  return (
    <article
      aria-label={`${label}: ${value}`}
      className="flex min-w-0 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      {icon ? (
        <span
          aria-hidden="true"
          className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700"
        >
          {icon}
        </span>
      ) : null}

      <dl className="min-w-0">
        <div>
          <dt className="truncate text-sm font-medium text-slate-600">
            {label}
          </dt>
          <dd className="mt-1 text-2xl font-bold text-slate-900">
            {value}
          </dd>
        </div>
      </dl>
    </article>
  );
}

StatCard.propTypes = {
  icon: PropTypes.node,
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([
    PropTypes.number,
    PropTypes.string,
  ]).isRequired,
};