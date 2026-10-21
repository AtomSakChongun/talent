export function ProfileSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading profile">
      <section className="card employee-hero">
        <div className="employee-identity">
          <div className="profile-avatar skeleton" />
          <div className="skeleton-lines">
            <span className="skeleton" style={{ width: 220, height: 26 }} />
            <span className="skeleton" style={{ width: 170 }} />
            <span className="skeleton" style={{ width: 300 }} />
          </div>
        </div>
      </section>
      <div className="employee-profile-grid">
        <div className="card skeleton-panel" />
        <div className="card skeleton-panel" />
      </div>
    </div>
  );
}
